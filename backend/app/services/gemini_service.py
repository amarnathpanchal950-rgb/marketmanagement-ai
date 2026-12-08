"""Google Gemini API integration with structured JSON outputs and business-aware fallbacks."""

from __future__ import annotations

import json
import logging
import re
from typing import List, Optional, Type, TypeVar

from pydantic import BaseModel

logger = logging.getLogger(__name__)

from ..config import get_settings
from ..schemas import (
    BusinessContext,
    CampaignItem,
    ContentVariant,
    CustomerSegment,
    DoctorAction,
    DoctorProblem,
    GenerateContentRequest,
    GenerateContentResponse,
    MarketingDoctorRequest,
    MarketingDoctorResponse,
    OfferSuggestion,
    RecommendOffersRequest,
    RecommendOffersResponse,
    SegmentCustomersRequest,
    SegmentCustomersResponse,
    SuggestCampaignsRequest,
    SuggestCampaignsResponse,
)

T = TypeVar("T", bound=BaseModel)


def is_gemini_configured() -> bool:
    """Return True when a Gemini API key is present in settings."""
    return bool(get_settings().GEMINI_API_KEY)


_cached_client = None
_cached_api_key = ""


def _get_gemini_client(api_key: str):
    global _cached_client, _cached_api_key
    if _cached_client is not None and _cached_api_key == api_key:
        return _cached_client
    from google import genai
    _cached_client = genai.Client(api_key=api_key)
    _cached_api_key = api_key
    return _cached_client


def _call_gemini_structured(prompt: str, response_schema: Type[T]) -> Optional[T]:
    """Call Gemini with structured JSON output; return None if unavailable or on error."""
    settings = get_settings()
    if not settings.GEMINI_API_KEY:
        return None

    try:
        from google.genai import types

        client = _get_gemini_client(settings.GEMINI_API_KEY)
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=response_schema,
                temperature=0.7,
            ),
        )
        raw_text = (response.text or "").strip()
        if not raw_text:
            return None
        data = json.loads(raw_text)
        return response_schema.model_validate(data)
    except Exception as exc:
        logger.warning("Gemini structured generation failed; using fallback: %s", type(exc).__name__)
        return None


def _business_tag(business: BusinessContext) -> str:
    clean = re.sub(r"[^A-Za-z0-9]", "", business.business_name or "LocalShop")
    return f"#{clean[:20]}" if clean else "#LocalFavorite"


def _city_tag(business: BusinessContext) -> str:
    part = (business.location or "Local").split(",")[0].strip()
    clean = re.sub(r"[^A-Za-z0-9]", "", part)
    return f"#{clean[:18]}" if clean else "#Neighborhood"


# =====================================================================
# 1. AI Content Writer
# =====================================================================

class _GeminiContentPayload(BaseModel):
    variants: List[ContentVariant]


def generate_content(req: GenerateContentRequest) -> GenerateContentResponse:
    b = req.business
    price_str = f"at ₹{int(req.product_price)}" if req.product_price else ""
    promo_str = f"Extra note: {req.promo_notes}" if req.promo_notes else ""

    prompt = (
        f"You are MarketMate AI, a warm, plain-English marketing helper for small local businesses in India. "
        f"Avoid marketing jargon completely.\n"
        f"Business: {b.business_name} ({b.business_type}) in {b.location}.\n"
        f"Target customers: {b.target_audience}.\n"
        f"Platform: {req.platform}. Tone: {req.tone}.\n"
        f"Product/Service to promote: {req.product_name} {price_str}. {promo_str}\n"
        f"Generate exactly 3 distinct post variants. Each must include a catchy short title, "
        f"ready-to-post caption, short promo line, 4-5 relevant hashtags, best posting time, "
        f"and a practical phone photo tip the owner can shoot in 30 seconds."
    )

    ai_result = _call_gemini_structured(prompt, _GeminiContentPayload)
    if ai_result and ai_result.variants:
        return GenerateContentResponse(
            source="gemini",
            platform=req.platform,
            tone=req.tone,
            variants=ai_result.variants[:3],
        )

    # Business-aware fallback
    b_tag = _business_tag(b)
    c_tag = _city_tag(b)
    p_name = req.product_name
    price_text = f" for just ₹{int(req.product_price)}" if req.product_price else ""
    promo_extra = f" Plus: {req.promo_notes}." if req.promo_notes else ""

    if req.tone == "Fun":
        v1_cap = f"Your afternoon just got an upgrade! Swing by {b.business_name} for our fresh {p_name}{price_text}.{promo_extra} Tag the friend who owes you a treat!"
        v2_cap = f"Why wait for the weekend? Treat yourself to {p_name} right here in {b.location}.{promo_extra} Drop in before today's batch sells out!"
        v3_cap = f"Warning: One bite/try of our {p_name} may cause instant happiness. Available now at {b.business_name}{price_text}!"
    elif req.tone == "Premium":
        v1_cap = f"Crafted with care for our neighborhood in {b.location} — discover {p_name} at {b.business_name}{price_text}.{promo_extra} Visit us today."
        v2_cap = f"Quality you can feel in every detail. Experience {p_name} at {b.business_name}.{promo_extra} Reserve or walk in anytime."
        v3_cap = f"Thoughtfully made for moments that matter. Our signature {p_name} is ready for you at {b.business_name}{price_text}."
    else:
        v1_cap = f"Good vibes and fresh {p_name} waiting for you at {b.business_name}!{price_text}{promo_extra} Come say hi in {b.location} today."
        v2_cap = f"Looking for something special today? Our customers can't stop talking about {p_name}.{promo_extra} Walk in or message us to order!"
        v3_cap = f"Made fresh with love at {b.business_name}! Grab {p_name}{price_text} and make your day a little brighter."

    if req.platform == "WhatsApp":
        best_times = ["11:00 AM (Mid-morning break)", "4:30 PM (Evening snack/shopping)", "7:30 PM (After-work browse)"]
    elif req.platform == "Facebook":
        best_times = ["1:00 PM (Lunch scroll)", "6:30 PM (Evening family time)", "9:00 AM Sunday (Weekend plans)"]
    else:
        best_times = ["12:30 PM (Lunch break)", "6:00 PM (Evening rush)", "8:30 PM (Dinner/chill scroll)"]

    variants = [
        ContentVariant(
            title="Warm Neighborhood Welcome",
            caption=v1_cap,
            promo_line=f"Ask for '{p_name} Special' when you visit today!",
            hashtags=[b_tag, c_tag, "#SupportLocal", "#NeighborhoodFavorite", "#FreshDaily"],
            best_posting_time=best_times[0],
            photo_tip=f"Place {p_name} near a bright window, tilt your phone slightly at 45°, and tap to focus.",
        ),
        ContentVariant(
            title="Quick Craving / Impulse Hook",
            caption=v2_cap,
            promo_line=f"Limited daily batch — message us on {req.platform} to hold yours.",
            hashtags=[b_tag, c_tag, "#LocalLove", "#MustTry", "#SmallBusinessIndia"],
            best_posting_time=best_times[1],
            photo_tip=f"Shoot a 5-second close-up video showing {p_name} in action or being handed to a smiling customer.",
        ),
        ContentVariant(
            title="Customer Favorite Spotlight",
            caption=v3_cap,
            promo_line="Bring a friend along and double the fun!",
            hashtags=[b_tag, c_tag, "#CustomerFavorite", "#MadeWithLove", "#ShopLocal"],
            best_posting_time=best_times[2],
            photo_tip="Clean your camera lens first, keep the background tidy, and include your shop sign softly behind.",
        ),
    ]
    return GenerateContentResponse(
        source="fallback",
        platform=req.platform,
        tone=req.tone,
        variants=variants,
    )


# =====================================================================
# 2. 14-Day Campaign Planner
# =====================================================================

class _GeminiCampaignPayload(BaseModel):
    campaigns: List[CampaignItem]


def suggest_campaigns(req: SuggestCampaignsRequest) -> SuggestCampaignsResponse:
    b = req.business
    budget = max(0, req.budget or b.monthly_budget or 2500)
    products_str = ", ".join(req.focus_products or b.products[:4]) or "signature items"

    prompt = (
        f"You are MarketMate AI helping {b.business_name} ({b.business_type}) in {b.location}. "
        f"Goal: {req.goal}. Total 14-day budget: ₹{budget}. Focus items: {products_str}. "
        f"Create a 4-part 14-day local marketing plan (covering Days 1-3, 4-7, 8-11, 12-14). "
        f"Keep every word simple, practical, and free of jargon. Return 4 CampaignItem objects."
    )

    ai_result = _call_gemini_structured(prompt, _GeminiCampaignPayload)
    if ai_result and ai_result.campaigns:
        return SuggestCampaignsResponse(
            source="gemini",
            total_budget_inr=budget,
            campaigns=ai_result.campaigns[:4],
        )

    b1 = round(budget * 0.20)
    b2 = round(budget * 0.30)
    b3 = round(budget * 0.25)
    b4 = max(0, budget - (b1 + b2 + b3))
    lead_item = (req.focus_products or b.products or ["your bestseller"])[0]

    campaigns = [
        CampaignItem(
            id="camp-1",
            title=f"Neighborhood Buzz: {lead_item} Showcase",
            days_range="Days 1–3",
            day_start=1,
            day_end=3,
            channel="Instagram Reels & Stories",
            budget_inr=b1,
            target_segment="Nearby Young Adults & Students",
            expected_outcome="400–700 local views and 15+ profile visits",
            checklist=[
                f"Take 2 bright phone photos of {lead_item}",
                "Post a 10-second behind-the-scenes Reel",
                f"Tag {b.location} in your location sticker",
            ],
        ),
        CampaignItem(
            id="camp-2",
            title="WhatsApp VIP & Regulars Broadcast",
            days_range="Days 4–7",
            day_start=4,
            day_end=7,
            channel="WhatsApp Business Status & Broadcast",
            budget_inr=b2,
            target_segment="Repeat Regulars & Past Buyers",
            expected_outcome="12–20 direct replies or walk-in redemptions",
            checklist=[
                "Send a friendly 3-line message to your saved customer list",
                "Offer a small weekday bonus for showing the message",
                "Post daily WhatsApp Status at 4:30 PM",
            ],
        ),
        CampaignItem(
            id="camp-3",
            title="Local Area Boosted Post",
            days_range="Days 8–11",
            day_start=8,
            day_end=11,
            channel="Instagram + Facebook Local Ad (3 km radius)",
            budget_inr=b3,
            target_segment=b.target_audience[:60] or "Neighborhood Families & Office Crowd",
            expected_outcome="1,200+ nearby people reached and 25+ clicks",
            checklist=[
                "Pick your best-performing photo from Week 1",
                f"Set ad radius to 3 km around {b.location}",
                "Add a 'Message Us' or 'Get Directions' button",
            ],
        ),
        CampaignItem(
            id="camp-4",
            title="Weekend Bring-a-Friend Finale",
            days_range="Days 12–14",
            day_start=12,
            day_end=14,
            channel="In-Store Poster + Instagram Countdown",
            budget_inr=b4,
            target_segment="All Local Segments",
            expected_outcome="20–35% jump in weekend footfall",
            checklist=[
                "Put a handwritten chalkboard or counter sign at the entrance",
                "Post an Instagram Story countdown on Friday evening",
                "Thank visitors and ask for a quick Google review",
            ],
        ),
    ]
    return SuggestCampaignsResponse(
        source="fallback",
        total_budget_inr=budget,
        campaigns=campaigns,
    )


# =====================================================================
# 3. Customer Segmentation
# =====================================================================

class _GeminiSegmentPayload(BaseModel):
    segments: List[CustomerSegment]


def segment_customers(req: SegmentCustomersRequest) -> SegmentCustomersResponse:
    b = req.business
    prompt = (
        f"You are MarketMate AI. Identify 4 clear, everyday customer groups for {b.business_name} "
        f"({b.business_type}) in {b.location}. Target notes: {b.target_audience}. "
        f"The 4 size_percent values MUST sum to 100. Use plain English and realistic Indian ₹ spend."
    )

    ai_result = _call_gemini_structured(prompt, _GeminiSegmentPayload)
    if ai_result and len(ai_result.segments) == 4:
        return SegmentCustomersResponse(source="gemini", segments=ai_result.segments)

    segments = [
        CustomerSegment(
            name="College Students & Gen-Z",
            size_percent=32,
            age_group="18–25 yrs",
            interests=["Pocket-friendly combos", "Instagram-worthy spots", "Hangouts with friends"],
            best_channel="Instagram Reels & Stories",
            peak_time="4:00 PM – 7:30 PM",
            avg_spend_inr=240,
            messaging_tip="Keep captions fun, show prices clearly, and highlight group combos.",
        ),
        CustomerSegment(
            name="Local Office & Remote Workers",
            size_percent=28,
            age_group="24–38 yrs",
            interests=["Quick service", "Consistent quality", "Mid-day breaks"],
            best_channel="WhatsApp & Google Maps",
            peak_time="12:30 PM – 3:00 PM",
            avg_spend_inr=360,
            messaging_tip="Highlight speed, convenience, and easy pre-ordering via WhatsApp.",
        ),
        CustomerSegment(
            name="Neighborhood Families",
            size_percent=24,
            age_group="30–50 yrs",
            interests=["Value packs", "Clean & welcoming space", "Weekend treats"],
            best_channel="Facebook & WhatsApp Status",
            peak_time="6:30 PM – 9:00 PM (Weekends)",
            avg_spend_inr=620,
            messaging_tip="Focus on warmth, freshness, and family-size bundles.",
        ),
        CustomerSegment(
            name="Repeat VIP Regulars",
            size_percent=16,
            age_group="22–45 yrs",
            interests=["Early access", "Personal touch", "Loyalty perks"],
            best_channel="Direct WhatsApp Broadcast",
            peak_time="All day",
            avg_spend_inr=480,
            messaging_tip="Greet them by name and share new items with them a day before everyone else.",
        ),
    ]
    return SegmentCustomersResponse(source="fallback", segments=segments)


# =====================================================================
# 4. Offers & Discounts Recommender
# =====================================================================

class _GeminiOffersPayload(BaseModel):
    offers: List[OfferSuggestion]


def recommend_offers(req: RecommendOffersRequest) -> RecommendOffersResponse:
    b = req.business
    products_str = ", ".join(b.products[:5]) or "your top items"
    prompt = (
        f"You are MarketMate AI. Suggest 4 profit-safe promotional offers (one each of Combo, BOGO, Loyalty, Festival Deal) "
        f"for {b.business_name} ({b.business_type}) in {b.location}. Products: {products_str}. Goal: {req.goal}. "
        f"Protect the owner's profit margins and explain how in plain English."
    )

    ai_result = _call_gemini_structured(prompt, _GeminiOffersPayload)
    if ai_result and ai_result.offers:
        return RecommendOffersResponse(source="gemini", offers=ai_result.offers[:4])

    p1 = b.products[0] if len(b.products) > 0 else "Signature Item"
    p2 = b.products[1] if len(b.products) > 1 else "Add-on Favorite"

    offers = [
        OfferSuggestion(
            id="offer-combo",
            offer_type="Combo",
            title=f"The Happy Pair: {p1} + {p2}",
            description=f"Bundle {p1} with {p2} at a neat 12% bundle saving so customers try two items instead of one.",
            promo_code="PAIR12",
            expected_lift_percent=24,
            margin_safety_tip="Bundling a high-margin add-on raises your total bill value while keeping profit healthy.",
        ),
        OfferSuggestion(
            id="offer-bogo",
            offer_type="BOGO",
            title="Slow-Hour 2nd Item at 50% Off",
            description="Valid only between 2 PM and 5 PM on weekdays: buy one, get the second at half price.",
            promo_code="CHILL50",
            expected_lift_percent=30,
            margin_safety_tip="Restricting this to quiet afternoon hours fills empty seats without discounting peak rush.",
        ),
        OfferSuggestion(
            id="offer-loyalty",
            offer_type="Loyalty",
            title="5th Visit Free Treat Stamp",
            description="Give regulars a simple card or WhatsApp stamp — every 5th visit unlocks a complimentary favorite.",
            promo_code="VIP5TH",
            expected_lift_percent=18,
            margin_safety_tip="Customers pay full price 4 times first, making the 5th reward practically self-funded.",
        ),
        OfferSuggestion(
            id="offer-festival",
            offer_type="Festival Deal",
            title="Weekend & Festival Share Box",
            description="A curated 4-item celebration pack with complimentary gift wrapping or a handwritten note.",
            promo_code="FESTIVEJOY",
            expected_lift_percent=35,
            margin_safety_tip="Add value with presentation and convenience instead of slashing unit prices.",
        ),
    ]
    return RecommendOffersResponse(source="fallback", offers=offers)


# =====================================================================
# 5. AI Marketing Doctor (Signature Feature)
# =====================================================================

class _GeminiDoctorPayload(BaseModel):
    health_score: int
    grade_label: str
    summary: str
    problems: List[DoctorProblem]
    action_plan: List[DoctorAction]


def diagnose_marketing(req: MarketingDoctorRequest) -> MarketingDoctorResponse:
    b = req.business
    reach = max(1, req.reach)
    eng_rate = round((req.likes_comments / reach) * 100, 2)
    ctr = round((req.link_clicks / reach) * 100, 2)
    conv_rate = round((req.orders_or_visits / max(1, req.link_clicks)) * 100, 2)
    roi = round(req.revenue_earned_inr / max(1, req.amount_spent_inr), 2)

    prompt = (
        f"You are MarketMate AI's Marketing Doctor. Diagnose this local business campaign in plain, encouraging English:\n"
        f"Business: {b.business_name} ({b.business_type}). Campaign: {req.campaign_name}.\n"
        f"Metrics: Reach={req.reach}, Likes/Comments={req.likes_comments} ({eng_rate}%), "
        f"Link/DM Clicks={req.link_clicks} ({ctr}%), Orders/Visits={req.orders_or_visits} ({conv_rate}% of clicks), "
        f"Spent=₹{req.amount_spent_inr}, Revenue=₹{req.revenue_earned_inr} (ROI={roi}x).\n"
        f"Give a 0-100 health_score, friendly grade_label, plain-English summary, 3 prioritized problems, and 3 concrete action_plan steps."
    )

    ai_result = _call_gemini_structured(prompt, _GeminiDoctorPayload)
    if ai_result:
        return MarketingDoctorResponse(
            source="gemini",
            health_score=max(0, min(100, ai_result.health_score)),
            grade_label=ai_result.grade_label,
            summary=ai_result.summary,
            problems=ai_result.problems[:4],
            action_plan=ai_result.action_plan[:4],
        )

    # Deterministic, transparent scoring
    score = 45
    if eng_rate >= 3.5:
        score += 15
    elif eng_rate >= 2.0:
        score += 8

    if ctr >= 2.0:
        score += 15
    elif ctr >= 1.0:
        score += 8

    if roi >= 3.0:
        score += 20
    elif roi >= 1.5:
        score += 12
    elif roi >= 1.0:
        score += 5

    if req.orders_or_visits >= 15:
        score += 5

    score = max(18, min(96, score))
    if score >= 80:
        grade = "Healthy & Growing"
    elif score >= 60:
        grade = "Good, With Easy Wins"
    elif score >= 40:
        grade = "Needs a Quick Tune-Up"
    else:
        grade = "Needs Immediate Care"

    problems: List[DoctorProblem] = []
    if ctr < 1.8:
        problems.append(
            DoctorProblem(
                priority="High",
                issue=f"Low Clicks from Views ({ctr}%)",
                plain_explanation="People are seeing your posts, but not enough are tapping the link or messaging you. Your call-to-action may be hidden at the bottom.",
            )
        )
    if eng_rate < 3.0:
        problems.append(
            DoctorProblem(
                priority="Medium",
                issue=f"Quiet Comments & Likes ({eng_rate}%)",
                plain_explanation="Posts that don't ask a simple question get fewer likes and comments, which means social apps show them to fewer neighbors.",
            )
        )
    if roi < 2.5:
        problems.append(
            DoctorProblem(
                priority="High",
                issue=f"Money Back vs. Spent ({roi}x return)",
                plain_explanation="You're spending a bit too much per order. Narrowing your ad to 3 km around your shop will stop wasting budget on far-away viewers.",
            )
        )
    if not problems:
        problems.append(
            DoctorProblem(
                priority="Low",
                issue="Room to Capture Repeat Buyers",
                plain_explanation="Your campaign brought good first-time attention, and now you can turn those buyers into regulars on WhatsApp.",
            )
        )

    action_plan = [
        DoctorAction(
            step="Put your offer and 'Message us on WhatsApp' in the very first line of every caption.",
            expected_result="+35% more clicks & DMs",
        ),
        DoctorAction(
            step=f"Restrict boosted posts to a 3 km radius around {b.location} during 4 PM – 8 PM.",
            expected_result="Cut wasted ad spend by ~30%",
        ),
        DoctorAction(
            step="End every post with a quick 1-tap question (e.g., 'Chai or Coffee? Comment below!').",
            expected_result="2x more comments and free organic reach",
        ),
    ]

    summary = (
        f"Your '{req.campaign_name}' scored {score}/100 ({grade}). "
        f"You reached {req.reach:,} people and earned ₹{req.revenue_earned_inr:,} from ₹{req.amount_spent_inr:,} spent ({roi}x return). "
        f"With 3 small tweaks to your caption hook and local targeting, you can get noticeably more walk-ins without spending extra."
    )

    return MarketingDoctorResponse(
        source="fallback",
        health_score=score,
        grade_label=grade,
        summary=summary,
        problems=problems,
        action_plan=action_plan,
    )
