"""Security middleware, rate limiting, and input validation helpers."""

from __future__ import annotations

import html
import json
import re
import time
from collections import defaultdict, deque
from typing import Any, Deque, Dict

from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

# Strict allowlists to prevent path traversal or injection
SAFE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,80}$")
ALLOWED_COLLECTIONS = {
    "profiles",
    "products",
    "campaigns",
    "saved_content",
    "analytics",
    "checklist",
}


def sanitize_text(value: str, max_len: int = 1000) -> str:
    """Strip control characters and trim text safely."""
    if not isinstance(value, str):
        return ""
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", value).strip()
    return cleaned[:max_len]


def escape_html_text(value: str) -> str:
    """Escape HTML special chars for safe storage/echoing."""
    return html.escape(sanitize_text(value), quote=True)


def validate_safe_id(value: str, label: str = "ID") -> str:
    """Ensure user_id / item_id contains only safe characters."""
    if not SAFE_ID_RE.match(value or ""):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid {label}. Please use only letters, numbers, hyphens, or underscores.",
        )
    return value


def validate_collection(collection: str) -> str:
    """Ensure collection name is in the strict allowlist."""
    if collection not in ALLOWED_COLLECTIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported data collection requested.",
        )
    return collection


def sanitize_dict(
    data: Dict[str, Any],
    max_keys: int = 50,
    max_bytes: int = 65_536,
    max_depth: int = 4,
    _depth: int = 0,
) -> Dict[str, Any]:
    """Validate payload size, nesting depth, and sanitize string values."""
    if not isinstance(data, dict):
        raise ValueError("Data payload must be a JSON object.")
    if _depth == 0:
        if len(json.dumps(data, ensure_ascii=False).encode("utf-8")) > max_bytes:
            raise ValueError("Data payload exceeds the 64 KB limit.")
    if _depth > max_depth:
        raise ValueError("Data payload is nested too deeply.")
    if len(data) > max_keys:
        raise ValueError(f"Data payload cannot exceed {max_keys} fields.")

    cleaned: Dict[str, Any] = {}
    for k, v in data.items():
        safe_key = sanitize_text(str(k), 80)
        if not safe_key:
            continue
        if isinstance(v, str):
            cleaned[safe_key] = sanitize_text(v, 2000)
        elif isinstance(v, dict):
            cleaned[safe_key] = sanitize_dict(v, max_keys, max_bytes, max_depth, _depth + 1)
        elif isinstance(v, list):
            cleaned[safe_key] = [
                sanitize_text(item, 500) if isinstance(item, str) else item
                for item in v[:50]
            ]
        else:
            cleaned[safe_key] = v
    return cleaned


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach hardened HTTP security headers to every response."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "0"
        response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Cache-Control"] = "no-store"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; frame-ancestors 'none'; base-uri 'self';"
        )
        return response


class MaxBodySizeMiddleware(BaseHTTPMiddleware):
    """Reject oversized HTTP request bodies before JSON parsing."""

    def __init__(self, app, max_bytes: int = 262_144):
        super().__init__(app)
        self.max_bytes = max_bytes

    async def dispatch(self, request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > self.max_bytes:
                    return JSONResponse(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        content={"detail": "Your request is too large. Please keep inputs concise."},
                    )
            except ValueError:
                pass
        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding-window IP rate limiter with bounded memory eviction."""

    def __init__(self, app, max_requests_per_minute: int = 60, max_tracked_ips: int = 5000):
        super().__init__(app)
        self.max_requests = max_requests_per_minute
        self.max_tracked_ips = max_tracked_ips
        self.window_seconds = 60.0
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def _evict_stale(self, now: float) -> None:
        if len(self._hits) <= self.max_tracked_ips:
            return
        stale_keys = [
            ip for ip, dq in self._hits.items()
            if not dq or (now - dq[-1]) > self.window_seconds
        ]
        for ip in stale_keys:
            del self._hits[ip]

    async def dispatch(self, request: Request, call_next):
        # Skip rate limit for health checks and CORS preflight
        if request.method == "OPTIONS" or request.url.path == "/health":
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        self._evict_stale(now)
        bucket = self._hits[client_ip]

        while bucket and (now - bucket[0]) > self.window_seconds:
            bucket.popleft()

        if len(bucket) >= self.max_requests:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "detail": "You're sending requests a bit too fast. Please wait a few seconds and try again."
                },
            )

        bucket.append(now)
        return await call_next(request)
