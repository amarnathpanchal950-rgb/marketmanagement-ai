"""FastAPI entrypoint for MarketMate AI."""

from __future__ import annotations

import logging
from fastapi import FastAPI, Header, HTTPException, Query, Request, status

logger = logging.getLogger(__name__)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import get_settings
from .schemas import (
    GenerateContentRequest,
    GenerateContentResponse,
    MarketingDoctorRequest,
    MarketingDoctorResponse,
    RecommendOffersRequest,
    RecommendOffersResponse,
    SaveDataRequest,
    SegmentCustomersRequest,
    SegmentCustomersResponse,
    SuggestCampaignsRequest,
    SuggestCampaignsResponse,
)
from .security import (
    MaxBodySizeMiddleware,
    RateLimitMiddleware,
    SecurityHeadersMiddleware,
    validate_collection,
    validate_safe_id,
)
from .services import gemini_service
from .services.storage_service import (
    StorageService,
    is_firestore_active,
    verify_firebase_token,
)

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url=None,
)

# Security & Rate Limiting
app.add_middleware(MaxBodySizeMiddleware, max_bytes=262_144)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RateLimitMiddleware, max_requests_per_minute=settings.RATE_LIMIT_PER_MINUTE)

# CORS configured for frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

storage = StorageService()


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Return friendly error messages without leaking internal stack traces."""
    logger.error("Unhandled exception on %s %s: %s", request.method, request.url.path, type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Something went wrong on our side. Please try again in a moment."
        },
    )


def _authorize_user(user_id: str, authorization: str | None) -> None:
    """Enforce Firebase token check when REQUIRE_AUTH_FOR_DATA=true and Firestore is active."""
    if not settings.REQUIRE_AUTH_FOR_DATA or not is_firestore_active():
        return
    try:
        uid = verify_firebase_token(authorization)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session expired. Please sign in again.",
        )
    if not uid or uid != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this business data.",
        )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "gemini_configured": gemini_service.is_gemini_configured(),
        "firestore_active": is_firestore_active(),
        "storage_mode": "firestore" if is_firestore_active() else "local_json_fallback",
    }


@app.post("/api/generate-content", response_model=GenerateContentResponse)
def api_generate_content(payload: GenerateContentRequest):
    return gemini_service.generate_content(payload)


@app.post("/api/suggest-campaigns", response_model=SuggestCampaignsResponse)
def api_suggest_campaigns(payload: SuggestCampaignsRequest):
    return gemini_service.suggest_campaigns(payload)


@app.post("/api/segment-customers", response_model=SegmentCustomersResponse)
def api_segment_customers(payload: SegmentCustomersRequest):
    return gemini_service.segment_customers(payload)


@app.post("/api/recommend-offers", response_model=RecommendOffersResponse)
def api_recommend_offers(payload: RecommendOffersRequest):
    return gemini_service.recommend_offers(payload)


@app.post("/api/marketing-doctor", response_model=MarketingDoctorResponse)
def api_marketing_doctor(payload: MarketingDoctorRequest):
    return gemini_service.diagnose_marketing(payload)


@app.post("/api/data/save")
def api_data_save(
    payload: SaveDataRequest,
    authorization: str | None = Header(default=None),
):
    user_id = validate_safe_id(payload.user_id, "user_id")
    collection = validate_collection(payload.collection)
    item_id = validate_safe_id(payload.item_id, "item_id") if payload.item_id else None
    _authorize_user(user_id, authorization)

    saved = storage.save_item(user_id=user_id, collection=collection, data=payload.data, item_id=item_id)
    return {"status": "saved", "item": saved}


@app.get("/api/data/{user_id}/{collection}")
def api_data_list(
    user_id: str,
    collection: str,
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    authorization: str | None = Header(default=None),
):
    safe_user = validate_safe_id(user_id, "user_id")
    safe_col = validate_collection(collection)
    _authorize_user(safe_user, authorization)

    all_items = storage.list_items(user_id=safe_user, collection=safe_col)
    total = len(all_items)
    paginated = all_items[offset : offset + limit]
    return {"items": paginated, "total": total, "limit": limit, "offset": offset}


@app.delete("/api/data/{user_id}/{collection}/{item_id}")
def api_data_delete(
    user_id: str,
    collection: str,
    item_id: str,
    authorization: str | None = Header(default=None),
):
    safe_user = validate_safe_id(user_id, "user_id")
    safe_col = validate_collection(collection)
    safe_item = validate_safe_id(item_id, "item_id")
    _authorize_user(safe_user, authorization)

    deleted = storage.delete_item(user_id=safe_user, collection=safe_col, item_id=safe_item)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Item not found or already removed.",
        )
    return {"status": "deleted", "item_id": safe_item}
