"""Pydantic request and response schemas for MarketMate AI."""

from __future__ import annotations

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

from .security import sanitize_dict, sanitize_text


# ---------- Shared ----------

class BusinessContext(BaseModel):
    business_name: str = Field(default="Chai & Crumb Café", min_length=1, max_length=100)
    business_type: str = Field(default="Café & Bakery", min_length=1, max_length=80)
    location: str = Field(default="Indiranagar, Bengaluru", max_length=120)
    target_audience: str = Field(default="College students, remote workers, and neighborhood families", max_length=250)
    monthly_budget: int = Field(default=3000, ge=0, le=10_000_000)
    brand_tone: str = Field(default="Friendly & Warm", max_length=60)
    products: List[str] = Field(default_factory=list, max_length=30)

    @field_validator("business_name", "business_type", "location", "target_audience", "brand_tone", mode="before")
    @classmethod
    def clean_strings(cls, v: Any) -> str:
        return sanitize_text(str(v or ""), 250)


# ---------- 1. Content Writer ----------

class GenerateContentRequest(BaseModel):
    business: BusinessContext = Field(default_factory=BusinessContext)
    platform: Literal["Instagram", "Facebook", "WhatsApp"] = "Instagram"
    tone: Literal["Friendly", "Fun", "Premium"] = "Friendly"
    product_name: str = Field(..., min_length=1, max_length=120)
    product_price: Optional[float] = Field(default=None, ge=0, le=1_000_000)
    promo_notes: str = Field(default="", max_length=300)

    @field_validator("product_name", "promo_notes", mode="before")
    @classmethod
    def clean_fields(cls, v: Any) -> str:
        return sanitize_text(str(v or ""), 300)


class ContentVariant(BaseModel):
    title: str
    caption: str
    promo_line: str
    hashtags: List[str]
    best_posting_time: str
    photo_tip: str


class GenerateContentResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    platform: str
    tone: str
    variants: List[ContentVariant]


# ---------- 2. Campaign Planner ----------

class SuggestCampaignsRequest(BaseModel):
    business: BusinessContext = Field(default_factory=BusinessContext)
    goal: str = Field(default="Bring more weekend walk-in customers", min_length=2, max_length=200)
    budget: int = Field(default=2500, ge=0, le=10_000_000)
    focus_products: List[str] = Field(default_factory=list, max_length=15)

    @field_validator("goal", mode="before")
    @classmethod
    def clean_goal(cls, v: Any) -> str:
        return sanitize_text(str(v or ""), 200)


class CampaignItem(BaseModel):
    id: str
    title: str
    days_range: str
    day_start: int = Field(ge=1, le=14)
    day_end: int = Field(ge=1, le=14)
    channel: str
    budget_inr: int
    target_segment: str
    expected_outcome: str
    checklist: List[str]


class SuggestCampaignsResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    total_budget_inr: int
    campaigns: List[CampaignItem]


# ---------- 3. Customer Segmentation ----------

class SegmentCustomersRequest(BaseModel):
    business: BusinessContext = Field(default_factory=BusinessContext)


class CustomerSegment(BaseModel):
    name: str
    size_percent: int = Field(ge=1, le=100)
    age_group: str
    interests: List[str]
    best_channel: str
    peak_time: str
    avg_spend_inr: int
    messaging_tip: str


class SegmentCustomersResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    segments: List[CustomerSegment]


# ---------- 4. Offers & Discounts ----------

class RecommendOffersRequest(BaseModel):
    business: BusinessContext = Field(default_factory=BusinessContext)
    goal: str = Field(default="Increase average order value without hurting profit", max_length=200)

    @field_validator("goal", mode="before")
    @classmethod
    def clean_offer_goal(cls, v: Any) -> str:
        return sanitize_text(str(v or ""), 200)


class OfferSuggestion(BaseModel):
    id: str
    offer_type: Literal["Combo", "BOGO", "Loyalty", "Festival Deal"]
    title: str
    description: str
    promo_code: str
    expected_lift_percent: int = Field(ge=1, le=200)
    margin_safety_tip: str


class RecommendOffersResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    offers: List[OfferSuggestion]


# ---------- 5. Marketing Doctor ----------

class MarketingDoctorRequest(BaseModel):
    business: BusinessContext = Field(default_factory=BusinessContext)
    campaign_name: str = Field(default="Recent Instagram & WhatsApp Push", max_length=120)
    reach: int = Field(default=2400, ge=0, le=100_000_000)
    likes_comments: int = Field(default=96, ge=0, le=10_000_000)
    link_clicks: int = Field(default=54, ge=0, le=10_000_000)
    orders_or_visits: int = Field(default=18, ge=0, le=10_000_000)
    amount_spent_inr: int = Field(default=1500, ge=0, le=10_000_000)
    revenue_earned_inr: int = Field(default=5400, ge=0, le=100_000_000)

    @field_validator("campaign_name", mode="before")
    @classmethod
    def clean_campaign_name(cls, v: Any) -> str:
        return sanitize_text(str(v or ""), 120)


class DoctorProblem(BaseModel):
    priority: Literal["High", "Medium", "Low"]
    issue: str
    plain_explanation: str


class DoctorAction(BaseModel):
    step: str
    expected_result: str


class MarketingDoctorResponse(BaseModel):
    source: Literal["gemini", "fallback"]
    health_score: int = Field(ge=0, le=100)
    grade_label: str
    summary: str
    problems: List[DoctorProblem]
    action_plan: List[DoctorAction]


# ---------- 6. Data Persistence ----------

class SaveDataRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=80)
    collection: str = Field(..., min_length=1, max_length=40)
    item_id: Optional[str] = Field(default=None, max_length=80)
    data: Dict[str, Any] = Field(default_factory=dict)

    @field_validator("data")
    @classmethod
    def validate_data_payload(cls, v: Dict[str, Any]) -> Dict[str, Any]:
        return sanitize_dict(v)
