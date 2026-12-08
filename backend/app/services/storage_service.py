"""Firestore persistence service with automatic local JSON fallback."""

from __future__ import annotations

import json
import logging
import os
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from ..config import get_settings

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_firebase_app = None
_firestore_client = None


def _init_firebase() -> None:
    global _firebase_app, _firestore_client
    if _firestore_client is not None:
        return

    settings = get_settings()
    cred_path = settings.FIREBASE_CREDENTIALS_PATH
    if not cred_path or not Path(cred_path).is_file():
        return

    try:
        import firebase_admin
        from firebase_admin import credentials, firestore

        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_path)
            _firebase_app = firebase_admin.initialize_app(cred)
        _firestore_client = firestore.client()
    except Exception as exc:
        # Gracefully fall back to local JSON storage
        logger.warning("Firebase Admin init skipped; using local fallback: %s", type(exc).__name__)
        _firestore_client = None


def is_firestore_active() -> bool:
    _init_firebase()
    return _firestore_client is not None


def verify_firebase_token(auth_header: Optional[str]) -> Optional[str]:
    """Verify Firebase ID token if provided and Firebase Admin is initialized.

    Returns the authenticated uid if valid, or None if not configured/absent.
    Raises ValueError if a token is present but invalid.
    """
    _init_firebase()
    if not auth_header or not auth_header.startswith("Bearer "):
        return None
    if _firestore_client is None:
        return None

    token = auth_header.split(" ", 1)[1].strip()
    if not token:
        return None

    from firebase_admin import auth as fb_auth

    decoded = fb_auth.verify_id_token(token)
    return decoded.get("uid")


class StorageService:
    """Unified data persistence over Firestore or local JSON file."""

    def __init__(self) -> None:
        _init_firebase()
        self.store_path = get_settings().local_store_path

    def _read_local(self) -> Dict[str, Any]:
        if not self.store_path.exists():
            return {}
        try:
            with self.store_path.open("r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as exc:
            logger.warning("Could not parse local store; starting fresh: %s", type(exc).__name__)
            return {}

    def _write_local(self, payload: Dict[str, Any]) -> None:
        tmp_path = self.store_path.with_suffix(".tmp")
        with tmp_path.open("w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2, ensure_ascii=False)
        os.replace(tmp_path, self.store_path)

    def save_item(
        self, user_id: str, collection: str, data: Dict[str, Any], item_id: Optional[str] = None
    ) -> Dict[str, Any]:
        doc_id = item_id or str(data.get("id") or uuid.uuid4().hex[:12])
        now_iso = datetime.now(timezone.utc).isoformat()
        record = {
            **data,
            "id": doc_id,
            "updated_at": now_iso,
        }

        if _firestore_client is not None:
            doc_ref = (
                _firestore_client.collection("users")
                .document(user_id)
                .collection(collection)
                .document(doc_id)
            )
            doc_ref.set(record, merge=True)
            return record

        with _lock:
            store = self._read_local()
            user_bucket = store.setdefault(user_id, {})
            col_bucket = user_bucket.setdefault(collection, {})
            col_bucket[doc_id] = record
            self._write_local(store)
        return record

    def list_items(self, user_id: str, collection: str) -> List[Dict[str, Any]]:
        if _firestore_client is not None:
            docs = (
                _firestore_client.collection("users")
                .document(user_id)
                .collection(collection)
                .stream()
            )
            return [doc.to_dict() for doc in docs if doc.exists]

        with _lock:
            store = self._read_local()
            col_bucket = store.get(user_id, {}).get(collection, {})
            return list(col_bucket.values())

    def delete_item(self, user_id: str, collection: str, item_id: str) -> bool:
        if _firestore_client is not None:
            doc_ref = (
                _firestore_client.collection("users")
                .document(user_id)
                .collection(collection)
                .document(item_id)
            )
            doc = doc_ref.get()
            if not doc.exists:
                return False
            doc_ref.delete()
            return True

        with _lock:
            store = self._read_local()
            col_bucket = store.get(user_id, {}).get(collection, {})
            if item_id not in col_bucket:
                return False
            del col_bucket[item_id]
            self._write_local(store)
        return True
