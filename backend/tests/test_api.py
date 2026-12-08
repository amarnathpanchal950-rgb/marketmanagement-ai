"""Comprehensive automated tests for MarketMate AI FastAPI endpoints and security controls."""

from fastapi.testclient import TestClient
from app.main import app
from app.security import RateLimitMiddleware

client = TestClient(app)


def test_health_endpoint_and_security_headers():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"
    assert "Content-Security-Policy" in res.headers
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"


def test_generate_content_fallback_and_validation():
    res = client.post(
        "/api/generate-content",
        json={
            "platform": "Instagram",
            "tone": "Friendly",
            "product_name": "Masala Chai & Bun Maska",
            "product_price": 120,
            "promo_notes": "Monsoon evening special",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["variants"]) == 3
    assert body["platform"] == "Instagram"

    # Invalid platform rejected
    bad = client.post(
        "/api/generate-content",
        json={"platform": "TikTok", "tone": "Friendly", "product_name": "Chai"},
    )
    assert bad.status_code == 422


def test_suggest_campaigns_and_negative_budget_rejected():
    res = client.post(
        "/api/suggest-campaigns",
        json={"goal": "Get more weekend customers", "budget": 3000},
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["campaigns"]) == 4
    assert body["total_budget_inr"] == 3000

    bad = client.post(
        "/api/suggest-campaigns",
        json={"goal": "Get more weekend customers", "budget": -500},
    )
    assert bad.status_code == 422


def test_segment_customers_sum_100():
    res = client.post("/api/segment-customers", json={})
    assert res.status_code == 200
    segments = res.json()["segments"]
    assert len(segments) == 4
    assert sum(s["size_percent"] for s in segments) == 100


def test_recommend_offers():
    res = client.post("/api/recommend-offers", json={"goal": "Increase bill size"})
    assert res.status_code == 200
    assert len(res.json()["offers"]) == 4


def test_marketing_doctor_high_and_low_scores():
    # High performance
    high = client.post(
        "/api/marketing-doctor",
        json={
            "campaign_name": "Weekend Chai Push",
            "reach": 2000,
            "likes_comments": 120,
            "link_clicks": 80,
            "orders_or_visits": 30,
            "amount_spent_inr": 1000,
            "revenue_earned_inr": 6000,
        },
    )
    assert high.status_code == 200
    assert high.json()["health_score"] >= 80

    # Low performance
    low = client.post(
        "/api/marketing-doctor",
        json={
            "campaign_name": "Cold Ad",
            "reach": 5000,
            "likes_comments": 20,
            "link_clicks": 10,
            "orders_or_visits": 1,
            "amount_spent_inr": 2000,
            "revenue_earned_inr": 300,
        },
    )
    assert low.status_code == 200
    assert low.json()["health_score"] < 60
    assert len(low.json()["problems"]) >= 2


def test_data_crud_pagination_and_security():
    # Invalid collection & path traversal blocked
    assert client.get("/api/data/demo_user/invalid_collection").status_code == 400
    assert client.get("/api/data/..bad/products").status_code == 400

    # Oversized payload (> 64 KB) rejected
    oversized = client.post(
        "/api/data/save",
        json={
            "user_id": "test_user_1",
            "collection": "products",
            "data": {"blob": "x" * 70_000},
        },
    )
    assert oversized.status_code == 422

    # Save multiple items and test pagination
    for i in range(3):
        save_res = client.post(
            "/api/data/save",
            json={
                "user_id": "test_user_pag",
                "collection": "products",
                "item_id": f"prod_{i}",
                "data": {"name": f"Item {i}", "price": 100 + i},
            },
        )
        assert save_res.status_code == 200

    page_res = client.get("/api/data/test_user_pag/products?limit=2&offset=0")
    assert page_res.status_code == 200
    body = page_res.json()
    assert len(body["items"]) == 2
    assert body["total"] >= 3

    for i in range(3):
        assert client.delete(f"/api/data/test_user_pag/products/prod_{i}").status_code == 200

    # Deleting non-existent returns 404
    assert client.delete("/api/data/test_user_pag/products/nonexistent").status_code == 404


def test_rate_limiter_enforces_429():
    from fastapi import FastAPI
    mini = FastAPI()
    mini.add_middleware(RateLimitMiddleware, max_requests_per_minute=2)

    @mini.get("/ping")
    def ping():
        return {"ok": True}

    c = TestClient(mini)
    assert c.get("/ping").status_code == 200
    assert c.get("/ping").status_code == 200
    assert c.get("/ping").status_code == 429
