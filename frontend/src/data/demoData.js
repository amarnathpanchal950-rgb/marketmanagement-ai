export const DEMO_BUSINESS = {
  business_name: 'Chai & Crumb Café',
  business_type: 'Café & Bakery',
  location: 'Indiranagar, Bengaluru',
  target_audience: 'College students, remote workers, and neighborhood families',
  monthly_budget: 3000,
  brand_tone: 'Friendly & Warm',
  products: [
    'Masala Chai & Bun Maska',
    'Cardamom Cold Coffee',
    'Warm Almond Croissant',
    'Evening Samosa Platter',
  ],
};

export const DEMO_PRODUCTS = [
  {
    id: 'prod-chai-bun',
    name: 'Masala Chai & Bun Maska',
    price: 120,
    category: 'Combos',
    description: 'Steaming spiced Assam chai paired with soft, buttery toasted bun maska.',
  },
  {
    id: 'prod-cold-coffee',
    name: 'Cardamom Cold Coffee',
    price: 165,
    category: 'Beverages',
    description: 'Slow-brewed espresso shaken with chilled milk and a hint of green cardamom.',
  },
  {
    id: 'prod-croissant',
    name: 'Warm Almond Croissant',
    price: 180,
    category: 'Bakery',
    description: 'Flaky, golden-baked butter croissant topped with roasted almond slivers.',
  },
  {
    id: 'prod-samosa-platter',
    name: 'Evening Samosa Platter',
    price: 210,
    category: 'Snacks',
    description: '4 crispy Punjabi samosas served with mint-coriander and sweet tamarind chutneys.',
  },
];

export const DEMO_SAVED_POSTS = [
  {
    id: 'post-1',
    platform: 'Instagram',
    tone: 'Friendly',
    product_name: 'Masala Chai & Bun Maska',
    title: 'Rainy Evening Comfort',
    caption:
      'Nothing beats a hot cup of Masala Chai and soft Bun Maska when the evening breeze kicks in! Drop by Chai & Crumb Café in Indiranagar today.',
    promo_line: "Ask for the 'Rainy Day Pair' at the counter!",
    hashtags: ['#ChaiAndCrumb', '#Indiranagar', '#MasalaChai', '#BengaluruCafes'],
    best_posting_time: '4:30 PM',
    photo_tip: 'Place the chai glass near a window so the steam catches the light.',
  },
];

export const DEMO_CHECKLIST = [
  { id: 'chk-1', label: 'Complete your Business Profile', done: true, link: '/app/profile' },
  { id: 'chk-2', label: 'Add at least 3 best-selling products', done: true, link: '/app/products' },
  { id: 'chk-3', label: 'Write your first social media post with AI', done: true, link: '/app/content' },
  { id: 'chk-4', label: 'Generate a 14-day local campaign plan', done: false, link: '/app/campaigns' },
  { id: 'chk-5', label: 'Run a checkup with AI Marketing Doctor', done: false, link: '/app/doctor' },
];

export const DAILY_TIPS = [
  "Reply to every Instagram or WhatsApp message within 15 minutes — fast replies turn curious locals into paying walk-ins!",
  "Post a 10-second behind-the-scenes phone clip of you preparing your bestseller. Real, unpolished videos get 2x more neighborhood views.",
  "Always mention your neighborhood name (e.g., Indiranagar) in the first two lines so nearby people know you're close by.",
  "Quiet Tuesday or Wednesday afternoon? Share a 2-hour 'Happy Hour' combo on WhatsApp Status to fill empty tables.",
];

export const ANALYTICS_BY_RANGE = {
  'Last 7 Days': {
    kpis: {
      reach: 3420,
      engagement: 4.8,
      clicks: 148,
      orders: 46,
      roi: 3.6,
    },
    reachSeries: [
      { day: 'Mon', reach: 380, orders: 5 },
      { day: 'Tue', reach: 420, orders: 6 },
      { day: 'Wed', reach: 490, orders: 7 },
      { day: 'Thu', reach: 460, orders: 6 },
      { day: 'Fri', reach: 540, orders: 8 },
      { day: 'Sat', reach: 610, orders: 8 },
      { day: 'Sun', reach: 520, orders: 6 },
    ],
    platformSeries: [
      { platform: 'Instagram', clicks: 72, orders: 21 },
      { platform: 'WhatsApp', clicks: 51, orders: 18 },
      { platform: 'Facebook', clicks: 25, orders: 7 },
    ],
    trafficSplit: [
      { name: 'Instagram', value: 48 },
      { name: 'WhatsApp', value: 34 },
      { name: 'Walk-in / Maps', value: 18 },
    ],
  },
  'Last 30 Days': {
    kpis: {
      reach: 14850,
      engagement: 5.2,
      clicks: 620,
      orders: 194,
      roi: 4.1,
    },
    reachSeries: [
      { day: 'Wk 1', reach: 2900, orders: 38 },
      { day: 'Wk 2', reach: 3500, orders: 45 },
      { day: 'Wk 3', reach: 3950, orders: 52 },
      { day: 'Wk 4', reach: 4500, orders: 59 },
    ],
    platformSeries: [
      { platform: 'Instagram', clicks: 310, orders: 92 },
      { platform: 'WhatsApp', clicks: 215, orders: 76 },
      { platform: 'Facebook', clicks: 95, orders: 26 },
    ],
    trafficSplit: [
      { name: 'Instagram', value: 46 },
      { name: 'WhatsApp', value: 36 },
      { name: 'Walk-in / Maps', value: 18 },
    ],
  },
  'Last 90 Days': {
    kpis: {
      reach: 41200,
      engagement: 4.9,
      clicks: 1740,
      orders: 530,
      roi: 3.9,
    },
    reachSeries: [
      { day: 'Month 1', reach: 11200, orders: 145 },
      { day: 'Month 2', reach: 13800, orders: 178 },
      { day: 'Month 3', reach: 16200, orders: 207 },
    ],
    platformSeries: [
      { platform: 'Instagram', clicks: 840, orders: 245 },
      { platform: 'WhatsApp', clicks: 610, orders: 210 },
      { platform: 'Facebook', clicks: 290, orders: 75 },
    ],
    trafficSplit: [
      { name: 'Instagram', value: 45 },
      { name: 'WhatsApp', value: 37 },
      { name: 'Walk-in / Maps', value: 18 },
    ],
  },
};
