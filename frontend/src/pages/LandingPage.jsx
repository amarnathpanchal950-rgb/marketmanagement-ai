import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  Coffee,
  Home,
  Minus,
  PenTool,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import MotionBackground from '../components/MotionBackground';
import Tilt3DCard from '../components/Tilt3DCard';
import AnimatedCounter from '../components/AnimatedCounter';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TYPING_PHRASES = [
  'Your Local Café',
  'Your Clothing Boutique',
  'Your Family Restaurant',
  'Your Home Business',
];

const Reveal = ({ children, delay = 0, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    className={className}
  >
    {children}
  </motion.div>
);

const FEATURES = [
  {
    icon: Store,
    title: '5-Minute Shop Setup',
    desc: 'Answer 4 easy questions about your shop, budget, and customers — no complicated forms.',
    color: 'text-teal-400',
  },
  {
    icon: PenTool,
    title: 'AI Post & Caption Writer',
    desc: 'Get 3 ready-to-post Instagram, Facebook, and WhatsApp captions plus phone photo tips.',
    color: 'text-emerald-400',
  },
  {
    icon: CalendarDays,
    title: '14-Day Local Campaign Plan',
    desc: 'A day-by-day checklist showing what to post, where to boost, and how much to spend.',
    color: 'text-violet-400',
  },
  {
    icon: Users,
    title: 'Customer Group Finder',
    desc: 'See who buys from you most — students, office workers, or families — and when they visit.',
    color: 'text-teal-400',
  },
  {
    icon: Tag,
    title: 'Profit-Safe Offer Ideas',
    desc: 'Combos, slow-hour deals, and festival packs designed to grow sales without hurting profit.',
    color: 'text-emerald-400',
  },
  {
    icon: BarChart3,
    title: 'Simple Visual Insights',
    desc: 'Track people reached, clicks, and orders in plain English — zero confusing spreadsheets.',
    color: 'text-violet-400',
  },
  {
    icon: Activity,
    title: 'AI Marketing Doctor',
    desc: 'Enter your recent post numbers and get a 0–100 Health Score with exact steps to fix weak spots.',
    color: 'text-teal-400',
  },
];

const FAQS = [
  {
    q: 'Do I need any marketing experience to use MarketMate AI?',
    a: 'Not at all! Every button, tip, and report is written in plain everyday English — no confusing words like CTR, impressions, or funnels.',
  },
  {
    q: 'Can I try it without entering a credit card or creating an account?',
    a: 'Yes! Click "Try Live Demo Instantly" to jump straight into our pre-loaded Chai & Crumb Café workspace and test every AI tool.',
  },
  {
    q: 'Does it work for WhatsApp and local neighborhood shops?',
    a: 'Yes. You can write WhatsApp Status & Broadcast messages, plan 3 km local area promotions, and create in-store combo offers.',
  },
  {
    q: 'Is my business data safe?',
    a: 'Your shop profile, products, and saved posts stay private to your account, protected with encrypted sessions and strict backend validation.',
  },
];

export default function LandingPage() {
  const { loginWithDemo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const current = TYPING_PHRASES[phraseIdx];
    const speed = deleting ? 40 : 75;
    const timer = setTimeout(() => {
      if (!deleting && charIdx < current.length) {
        setCharIdx((c) => c + 1);
      } else if (!deleting && charIdx === current.length) {
        setTimeout(() => setDeleting(true), 1200);
      } else if (deleting && charIdx > 0) {
        setCharIdx((c) => c - 1);
      } else {
        setDeleting(false);
        setPhraseIdx((p) => (p + 1) % TYPING_PHRASES.length);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [charIdx, deleting, phraseIdx]);

  const handleInstantDemo = () => {
    loginWithDemo();
    addToast('Loaded Chai & Crumb Café demo! Have fun exploring.', 'success');
    navigate('/app');
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#070b16] text-slate-900 dark:text-slate-100 overflow-x-hidden">
      <MotionBackground variant="hero" />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="relative z-10">

      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Floating blurred gradient orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-20 left-1/4 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -35, 0], y: [0, 30, 0] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-32 right-1/4 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-600 dark:text-teal-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Built for Non-Technical Small Business Owners
              </motion.div>

              <h1
                aria-label="Friendly AI Marketing for Your Local Café, Boutique, Restaurant, or Home Business"
                className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.12]"
              >
                Friendly AI Marketing for{' '}
                <span
                  aria-hidden="true"
                  className="block mt-1 bg-gradient-to-r from-teal-400 via-emerald-400 to-violet-400 bg-clip-text text-transparent min-h-[1.25em]"
                >
                  {TYPING_PHRASES[phraseIdx].slice(0, charIdx)}
                  <span className="animate-pulse text-teal-400">|</span>
                </span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Write catchy Instagram &amp; WhatsApp posts, plan 14-day local campaigns,
                create profit-safe offers, and get a plain-English checkup — all in 5 minutes a day.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button onClick={handleInstantDemo} className="btn-primary px-6 py-3.5 text-base">
                  <Zap className="h-4 w-4" />
                  Try Live Demo Instantly
                </button>
                <Link to="/login?mode=signup" className="btn-secondary px-6 py-3.5 text-base">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* 4 Quick-highlight metric cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                {[
                  { label: 'Setup Time', val: 5, suffix: ' mins' },
                  { label: 'AI Tools', val: 7, suffix: ' Built-in' },
                  { label: 'Avg. Reach Lift', val: 38, suffix: '%' },
                  { label: 'Marketing Jargon', val: 0, suffix: '%' },
                ].map((m) => (
                  <div key={m.label} className="glass-card p-3.5">
                    <p className="font-heading text-xl font-bold text-teal-500">
                      <AnimatedCounter value={m.val} suffix={m.suffix} />
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 3D Showcase Card */}
            <div className="lg:col-span-5 perspective-1000">
              <Tilt3DCard maxTilt={10} className="glass-card p-6 border-teal-500/30 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-500 flex items-center justify-center text-white">
                      <Coffee className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold">Chai &amp; Crumb Café</p>
                      <p className="text-[11px] text-slate-400">Live AI Marketing Checkup</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                    Score: 84/100
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3.5 border border-slate-200/70 dark:border-white/10">
                    <p className="text-xs font-semibold text-teal-500 mb-1">
                      Today’s Ready-to-Post WhatsApp Idea
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      “Rainy evening craving? Grab our hot Masala Chai + Bun Maska combo for ₹120! Show this message before 7 PM.”
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3 border border-slate-200/70 dark:border-white/10">
                      <p className="text-[11px] text-slate-400">Local Reach</p>
                      <p className="font-heading text-lg font-bold text-emerald-400">+42%</p>
                    </div>
                    <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 p-3 border border-slate-200/70 dark:border-white/10">
                      <p className="text-[11px] text-slate-400">Best Time</p>
                      <p className="font-heading text-lg font-bold text-violet-400">4:30 PM</p>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM VS SOLUTION */}
      <section className="py-16 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              Why Local Owners Switch to MarketMate AI
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              You’re busy running your shop — marketing shouldn’t feel like a second full-time job.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Tilt3DCard className="glass-card p-6 sm:p-8 border-rose-500/20">
              <span className="inline-block rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-400 mb-4">
                The Old Struggle
              </span>
              <h3 className="font-heading text-xl font-bold mb-4">Without MarketMate AI</h3>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {[
                  'Staring at a blank phone screen wondering what to post today',
                  'Expensive agencies charging ₹15,000+/mo with confusing reports',
                  'Random discounts that bring crowd but eat up your profit',
                  'No idea why some posts get likes while others get zero visits',
                ].map((txt) => (
                  <li key={txt} className="flex items-start gap-2.5">
                    <X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{txt}</span>
                  </li>
                ))}
              </ul>
            </Tilt3DCard>

            <Tilt3DCard className="glass-card p-6 sm:p-8 border-teal-500/30">
              <span className="inline-block rounded-full bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-400 mb-4">
                The Friendly Way
              </span>
              <h3 className="font-heading text-xl font-bold mb-4">With MarketMate AI</h3>
              <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {[
                  '3 ready-to-copy captions + phone photo tips in 10 seconds',
                  'Plans built for ₹500–₹5,000/mo neighborhood budgets',
                  'Profit-safe combos and slow-hour deals that protect your margin',
                  'AI Marketing Doctor explains what to fix in plain everyday English',
                ].map((txt) => (
                  <li key={txt} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{txt}</span>
                  </li>
                ))}
              </ul>
            </Tilt3DCard>
          </div>
        </Reveal>
      </section>

      {/* 7 FEATURE CARDS */}
      <section id="features" className="py-16 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              7 Smart Tools, Zero Jargon
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Everything you need to bring more neighbors through your door.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <Tilt3DCard
                  key={f.title}
                  className={`glass-card-hover p-6 ${idx === 6 ? 'sm:col-span-2 lg:col-span-3' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 border border-teal-500/20">
                      <Icon className={`h-5 w-5 ${f.color}`} />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-bold">{f.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">How It Works in 3 Steps</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Tell Us About Your Shop',
                desc: 'Pick your business type, neighborhood, and add a few items you sell.',
              },
              {
                step: '2',
                title: 'Pick a Goal or Product',
                desc: 'Choose what you want to promote on Instagram, Facebook, or WhatsApp.',
              },
              {
                step: '3',
                title: 'Copy, Post & Grow',
                desc: 'Use your AI captions, 14-day plan, and Marketing Doctor tips to get more visits.',
              },
            ].map((s) => (
              <Tilt3DCard key={s.step} className="glass-card p-6 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-teal-500 to-violet-500 font-heading text-xl font-bold text-white shadow-lg">
                  {s.step}
                </div>
                <h3 className="font-heading text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
              </Tilt3DCard>
            ))}
          </div>
        </Reveal>
      </section>

      {/* TARGET CUSTOMERS */}
      <section className="py-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              Made for Neighborhood Favorites
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: Coffee, label: 'Cafés & Bakeries' },
              { icon: ShoppingBag, label: 'Local Retail Shops' },
              { icon: Utensils, label: 'Restaurants' },
              { icon: Scissors, label: 'Clothing & Salons' },
              { icon: Home, label: 'Home Businesses' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="glass-card-hover p-5 text-center">
                  <Icon className="h-7 w-7 mx-auto text-teal-400 mb-2.5" />
                  <p className="font-heading text-sm font-semibold">{c.label}</p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* PRICING + SUSTAINABLE REVENUE */}
      <section id="pricing" className="py-16 sm:py-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">
              Honest, Small-Business Pricing
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Start free today. Upgrade only when your shop is ready.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Free',
                price: '₹0',
                period: 'forever',
                popular: false,
                perks: ['5 AI post generations/month', 'Business profile & menu', 'Basic analytics view'],
              },
              {
                name: 'Starter',
                price: '₹299',
                period: '/month',
                popular: true,
                perks: [
                  'Unlimited AI Content Writer',
                  '14-Day Campaign Planner',
                  'AI Marketing Doctor checkups',
                  'Customer Groups & Offer Ideas',
                ],
              },
              {
                name: 'Pro',
                price: '₹699',
                period: '/month',
                popular: false,
                perks: [
                  'Everything in Starter',
                  'Up to 3 shop locations',
                  'Festival Campaign Packs',
                  'Priority WhatsApp support',
                ],
              },
            ].map((plan) => (
              <Tilt3DCard
                key={plan.name}
                className={`glass-card p-6 sm:p-8 flex flex-col justify-between ${
                  plan.popular ? 'border-teal-500/60 shadow-teal-glow' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-xl font-bold">{plan.name}</h3>
                    {plan.popular && (
                      <span className="rounded-full bg-teal-500/20 px-3 py-1 text-xs font-semibold text-teal-400">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-4 font-heading text-4xl font-extrabold">
                    {plan.price}
                    <span className="text-sm font-normal text-slate-400"> {plan.period}</span>
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    {plan.perks.map((p) => (
                      <li key={p} className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to="/login?mode=signup"
                  className={`mt-8 w-full ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Choose {plan.name}
                </Link>
              </Tilt3DCard>
            ))}
          </div>

          {/* Sustainable Revenue Model strip */}
          <div className="mt-10 glass-card p-6 grid gap-4 md:grid-cols-3 border-violet-500/25">
            {[
              {
                title: 'Freemium SaaS',
                desc: 'Free forever tier builds trust; ₹299/mo Starter converts growing shops.',
              },
              {
                title: 'Festival Add-on Packs',
                desc: 'Ready-made Diwali, Eid, Christmas & Monsoon promo kits at ₹99/pack.',
              },
              {
                title: 'B2B POS Partners',
                desc: 'Bundled with local billing & POS providers to reach thousands of merchants.',
              },
            ].map((r) => (
              <div key={r.title} className="flex items-start gap-3">
                <TrendingUp className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-heading text-sm font-bold">{r.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* COMPETITOR COMPARISON */}
      <section id="compare" className="py-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl">How We Compare</h2>
          </div>
          <div className="glass-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10">
                  <th className="p-4 font-heading">What You Need</th>
                  <th className="p-4 font-heading text-teal-500">MarketMate AI</th>
                  <th className="p-4 font-heading">Agencies</th>
                  <th className="p-4 font-heading">Canva</th>
                  <th className="p-4 font-heading">Buffer / Hootsuite</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/10">
                {[
                  ['Plain-English (Zero Jargon)', true, false, true, false],
                  ['Writes Local Captions + Offers', true, true, false, false],
                  ['14-Day Local Campaign Plan', true, true, false, false],
                  ['AI Marketing Doctor Score', true, false, false, false],
                  ['Affordable (₹299/mo)', true, false, true, false],
                ].map(([label, mm, ag, ca, bu]) => (
                  <tr key={label}>
                    <td className="p-4 font-medium">{label}</td>
                    {[mm, ag, ca, bu].map((val, i) => (
                      <td key={i} className="p-4">
                        {val ? (
                          <Check className="h-5 w-5 text-emerald-400" />
                        ) : (
                          <Minus className="h-5 w-5 text-slate-400" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* FAQ ACCORDION */}
      <section id="faq" className="py-16 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="font-heading text-3xl font-bold text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="glass-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  aria-expanded={openFaq === idx}
                  aria-controls={`faq-panel-${idx}`}
                  className="w-full flex items-center justify-between p-5 text-left font-heading text-base font-semibold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 text-teal-400 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div
                    id={`faq-panel-${idx}`}
                    className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      </main>
      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 dark:border-white/10 py-10 mt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-500" />
            <span className="font-heading font-semibold text-slate-800 dark:text-white">
              MarketMate AI
            </span>
            <span>— Friendly AI Marketing for Local Businesses</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Privacy-First &amp; Secure
            </span>
            <Link to="/login" className="hover:text-teal-400">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
