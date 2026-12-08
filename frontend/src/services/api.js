import { auth } from './firebase';

const DEFAULT_API = import.meta.env.PROD ? '' : 'http://localhost:8000';
const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API).replace(/\/+$/, '');

async function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  try {
    if (auth?.currentUser) {
      const token = await auth.currentUser.getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore token lookup errors for demo/offline mode
  }
  return headers;
}

async function requestWithFallback(path, payload, fallbackFn) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } catch {
    // Seamless client-side business-aware fallback if backend is offline
    return fallbackFn(payload);
  }
}

export async function generateContent(payload) {
  return requestWithFallback('/api/generate-content', payload, (p) => {
    const b = p.business || {};
    const name = b.business_name || 'Your Business';
    const loc = b.location || 'your neighborhood';
    const prod = p.product_name || 'your bestseller';
    const price = p.product_price ? ` for ₹${p.product_price}` : '';
    const note = p.promo_notes ? ` ${p.promo_notes}.` : '';
    return {
      source: 'fallback',
      platform: p.platform,
      tone: p.tone,
      variants: [
        {
          title: 'Warm Neighborhood Welcome',
          caption: `Fresh ${prod}${price} waiting for you at ${name} in ${loc}!${note} Drop by today and say hello.`,
          promo_line: `Ask for '${prod} Special' when you visit!`,
          hashtags: ['#SupportLocal', '#NeighborhoodFavorite', '#SmallBusiness'],
          best_posting_time: '4:30 PM (Evening rush)',
          photo_tip: `Place ${prod} near natural window light and tap your phone screen to focus.`,
        },
        {
          title: 'Quick Treat Hook',
          caption: `Your day just got better! Treat yourself to ${prod}${price} at ${name}.${note} Message us to reserve yours.`,
          promo_line: 'Limited daily batch — grab yours early!',
          hashtags: ['#LocalLove', '#MustTry', '#FreshDaily'],
          best_posting_time: '12:30 PM (Lunch break)',
          photo_tip: `Record a 5-second close-up clip of ${prod} and share it as a Reel or Status.`,
        },
        {
          title: 'Customer Favorite Spotlight',
          caption: `Why do our regulars love ${prod}? Come taste/see the difference at ${name} in ${loc}!${note}`,
          promo_line: 'Bring a friend along and double the joy!',
          hashtags: ['#CustomerFavorite', '#MadeWithCare', '#ShopLocal'],
          best_posting_time: '7:30 PM (Evening scroll)',
          photo_tip: 'Keep the background clean and include your shop sign softly behind.',
        },
      ],
    };
  });
}

export async function suggestCampaigns(payload) {
  return requestWithFallback('/api/suggest-campaigns', payload, (p) => {
    const budget = Number(p.budget || 2500);
    const lead = (p.focus_products && p.focus_products[0]) || 'your top product';
    const loc = p.business?.location || 'your area';
    return {
      source: 'fallback',
      total_budget_inr: budget,
      campaigns: [
        {
          id: 'camp-1',
          title: `Neighborhood Buzz: ${lead} Showcase`,
          days_range: 'Days 1–3',
          day_start: 1,
          day_end: 3,
          channel: 'Instagram Reels & Stories',
          budget_inr: Math.round(budget * 0.2),
          target_segment: 'Nearby Young Adults & Students',
          expected_outcome: '500+ local views and 15+ profile visits',
          checklist: [
            `Take 2 bright phone photos of ${lead}`,
            'Post a 10-second behind-the-scenes clip',
            `Tag ${loc} in your location sticker`,
          ],
        },
        {
          id: 'camp-2',
          title: 'WhatsApp VIP & Regulars Broadcast',
          days_range: 'Days 4–7',
          day_start: 4,
          day_end: 7,
          channel: 'WhatsApp Business Status & Broadcast',
          budget_inr: Math.round(budget * 0.3),
          target_segment: 'Repeat Regulars',
          expected_outcome: '12–20 direct replies or walk-ins',
          checklist: [
            'Send a friendly 3-line message to saved customers',
            'Share a weekday bonus for showing the message',
            'Update WhatsApp Status at 4:30 PM',
          ],
        },
        {
          id: 'camp-3',
          title: 'Local 3 km Boosted Post',
          days_range: 'Days 8–11',
          day_start: 8,
          day_end: 11,
          channel: 'Instagram + Facebook Local Ad',
          budget_inr: Math.round(budget * 0.25),
          target_segment: 'Neighborhood Families & Office Crowd',
          expected_outcome: '1,200+ nearby people reached',
          checklist: [
            'Pick your top-performing photo from Week 1',
            `Set ad radius to 3 km around ${loc}`,
            "Add a 'Message Us' button",
          ],
        },
        {
          id: 'camp-4',
          title: 'Weekend Bring-a-Friend Finale',
          days_range: 'Days 12–14',
          day_start: 12,
          day_end: 14,
          channel: 'In-Store Sign + Story Countdown',
          budget_inr: Math.max(0, budget - Math.round(budget * 0.75)),
          target_segment: 'All Local Segments',
          expected_outcome: '20–35% jump in weekend visits',
          checklist: [
            'Place a friendly sign at your entrance',
            'Post a Friday evening countdown Story',
            'Thank visitors and ask for a Google review',
          ],
        },
      ],
    };
  });
}

export async function segmentCustomers(payload) {
  return requestWithFallback('/api/segment-customers', payload, () => ({
    source: 'fallback',
    segments: [
      {
        name: 'College Students & Gen-Z',
        size_percent: 32,
        age_group: '18–25 yrs',
        interests: ['Pocket-friendly combos', 'Instagram spots', 'Friend hangouts'],
        best_channel: 'Instagram Reels & Stories',
        peak_time: '4:00 PM – 7:30 PM',
        avg_spend_inr: 240,
        messaging_tip: 'Keep captions fun, show prices clearly, and highlight group combos.',
      },
      {
        name: 'Local Office & Remote Workers',
        size_percent: 28,
        age_group: '24–38 yrs',
        interests: ['Quick service', 'Consistent quality', 'Mid-day breaks'],
        best_channel: 'WhatsApp & Google Maps',
        peak_time: '12:30 PM – 3:00 PM',
        avg_spend_inr: 360,
        messaging_tip: 'Highlight speed, convenience, and easy WhatsApp pre-ordering.',
      },
      {
        name: 'Neighborhood Families',
        size_percent: 24,
        age_group: '30–50 yrs',
        interests: ['Value packs', 'Clean & welcoming space', 'Weekend treats'],
        best_channel: 'Facebook & WhatsApp Status',
        peak_time: '6:30 PM – 9:00 PM',
        avg_spend_inr: 620,
        messaging_tip: 'Focus on warmth, freshness, and family-size bundles.',
      },
      {
        name: 'Repeat VIP Regulars',
        size_percent: 16,
        age_group: '22–45 yrs',
        interests: ['Early access', 'Personal touch', 'Loyalty perks'],
        best_channel: 'Direct WhatsApp Broadcast',
        peak_time: 'All day',
        avg_spend_inr: 480,
        messaging_tip: 'Share new items with them a day before everyone else.',
      },
    ],
  }));
}

export async function recommendOffers(payload) {
  return requestWithFallback('/api/recommend-offers', payload, (p) => {
    const prods = p.business?.products || [];
    const p1 = prods[0] || 'Signature Item';
    const p2 = prods[1] || 'Popular Add-on';
    return {
      source: 'fallback',
      offers: [
        {
          id: 'offer-combo',
          offer_type: 'Combo',
          title: `The Happy Pair: ${p1} + ${p2}`,
          description: `Bundle ${p1} with ${p2} at a neat 12% bundle saving so customers try two items.`,
          promo_code: 'PAIR12',
          expected_lift_percent: 24,
          margin_safety_tip: 'Bundling raises total bill value while keeping your profit healthy.',
        },
        {
          id: 'offer-bogo',
          offer_type: 'BOGO',
          title: 'Slow-Hour 2nd Item at 50% Off',
          description: 'Valid 2 PM – 5 PM on weekdays: buy one, get the second at half price.',
          promo_code: 'CHILL50',
          expected_lift_percent: 30,
          margin_safety_tip: 'Quiet afternoon hours fill empty capacity without discounting peak rush.',
        },
        {
          id: 'offer-loyalty',
          offer_type: 'Loyalty',
          title: '5th Visit Free Treat Stamp',
          description: 'Every 5th visit unlocks a complimentary favorite for returning regulars.',
          promo_code: 'VIP5TH',
          expected_lift_percent: 18,
          margin_safety_tip: 'Customers pay full price 4 times first, self-funding the reward.',
        },
        {
          id: 'offer-festival',
          offer_type: 'Festival Deal',
          title: 'Weekend & Festival Share Box',
          description: 'A curated 4-item celebration pack with a complimentary handwritten note.',
          promo_code: 'FESTIVEJOY',
          expected_lift_percent: 35,
          margin_safety_tip: 'Add value with presentation instead of slashing prices.',
        },
      ],
    };
  });
}

export async function runMarketingDoctor(payload) {
  return requestWithFallback('/api/marketing-doctor', payload, (p) => {
    const reach = Math.max(1, Number(p.reach || 2000));
    const eng = ((Number(p.likes_comments || 0) / reach) * 100).toFixed(1);
    const ctr = ((Number(p.link_clicks || 0) / reach) * 100).toFixed(1);
    const roi = (Number(p.revenue_earned_inr || 0) / Math.max(1, Number(p.amount_spent_inr || 1))).toFixed(1);
    let score = 50;
    if (Number(eng) >= 3.0) score += 15;
    if (Number(ctr) >= 1.8) score += 15;
    if (Number(roi) >= 2.5) score += 15;
    score = Math.min(95, Math.max(25, score));

    return {
      source: 'fallback',
      health_score: score,
      grade_label: score >= 75 ? 'Healthy & Growing' : 'Good, With Easy Wins',
      summary: `Your '${p.campaign_name}' scored ${score}/100. You reached ${reach.toLocaleString()} people and earned ₹${Number(
        p.revenue_earned_inr || 0
      ).toLocaleString()} (${roi}x return).`,
      problems: [
        {
          priority: 'High',
          issue: `Click rate is ${ctr}%`,
          plain_explanation: 'Put your offer and WhatsApp link in the very first line so people tap right away.',
        },
        {
          priority: 'Medium',
          issue: `Engagement is ${eng}%`,
          plain_explanation: 'Ask a simple 1-word question at the end of your post to spark comments.',
        },
      ],
      action_plan: [
        { step: 'Move your call-to-action to the first line of the caption.', expected_result: '+35% more clicks & DMs' },
        { step: 'Narrow local boosted posts to a 3 km radius.', expected_result: 'Save ~30% ad budget' },
        { step: 'Post a 10-second behind-the-scenes Reel twice a week.', expected_result: '2x free neighborhood reach' },
      ],
    };
  });
}

export async function syncDataToBackend(userId, collection, itemId, data) {
  try {
    const headers = await getAuthHeaders();
    await fetch(`${API_BASE}/api/data/save`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ user_id: userId, collection, item_id: itemId, data }),
    });
  } catch {
    // LocalStorage already persists state cleanly
  }
}

export async function deleteDataFromBackend(userId, collection, itemId) {
  try {
    const headers = await getAuthHeaders();
    await fetch(`${API_BASE}/api/data/${encodeURIComponent(userId)}/${encodeURIComponent(collection)}/${encodeURIComponent(itemId)}`, {
      method: 'DELETE',
      headers,
    });
  } catch {
    // Ignore if offline
  }
}
