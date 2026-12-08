import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Coffee,
  Home,
  Scissors,
  ShoppingBag,
  Sparkles,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import PageTransition from '../components/PageTransition';
import Tilt3DCard from '../components/Tilt3DCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EXAMPLES = [
  {
    icon: Coffee,
    type: 'Cafés & Bakeries',
    idea: 'Rainy-day Masala Chai + Bun Maska combo promoted on WhatsApp Status at 4:30 PM.',
  },
  {
    icon: ShoppingBag,
    type: 'Local Retail Shops',
    idea: 'Monthly grocery value pack shared with neighborhood families within 3 km.',
  },
  {
    icon: Utensils,
    type: 'Family Restaurants',
    idea: 'Weekday quiet-hour 2nd starter at 50% off to fill empty afternoon tables.',
  },
  {
    icon: Scissors,
    type: 'Boutiques & Salons',
    idea: 'Festive lookbook Reels + 5th-visit loyalty stamp to turn first-timers into VIPs.',
  },
  {
    icon: Home,
    type: 'Home Businesses',
    idea: 'Weekend pre-order WhatsApp broadcast for fresh homemade sweets and gift hampers.',
  },
];

export default function HowItWorksPage() {
  const { loginWithDemo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleDemo = () => {
    loginWithDemo();
    addToast('Loaded Chai & Crumb Café demo!', 'success');
    navigate('/app');
  };

  return (
    <PublicLayout>
      <PageTransition className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-600 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Simple 3-Step Workflow
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight">
            How MarketMate AI Works
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Designed so any shop owner can go from “I don’t know what to post” to steady local walk-ins in 5 minutes.
          </p>
        </div>

        {/* 3 Steps */}
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: '1',
              title: 'Tell Us About Your Shop',
              desc: 'Choose your business type, neighborhood, and top 3–5 products or services.',
            },
            {
              step: '2',
              title: 'Generate Posts, Plans & Offers',
              desc: 'Pick Instagram, Facebook, or WhatsApp and get ready-to-use captions, 14-day plans, and profit-safe deals.',
            },
            {
              step: '3',
              title: 'Check Your Marketing Health',
              desc: 'Enter your post numbers in AI Marketing Doctor to see your 0–100 score and exact next fixes.',
            },
          ].map((s) => (
            <Tilt3DCard key={s.step} className="glass-card p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-teal-500 to-violet-500 font-heading text-xl font-bold text-white shadow-lg">
                {s.step}
              </div>
              <h2 className="font-heading text-lg font-bold">{s.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{s.desc}</p>
            </Tilt3DCard>
          ))}
        </div>

        {/* Real Business Examples */}
        <div className="space-y-6">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-center">
            Real Ideas for Every Neighborhood Business
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {EXAMPLES.map((ex) => {
              const Icon = ex.icon;
              return (
                <Tilt3DCard key={ex.type} className="glass-card p-5 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-5 w-5 text-teal-500" aria-hidden="true" />
                    <h3 className="font-heading text-base font-bold">{ex.type}</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ex.idea}
                  </p>
                </Tilt3DCard>
              );
            })}
          </div>
        </div>

        {/* Problem vs Solution */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card p-6 border-rose-500/20">
            <h3 className="font-heading text-xl font-bold mb-4 text-rose-500">Before MarketMate AI</h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex gap-2"><X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /> Confusing marketing jargon &amp; expensive agencies</li>
              <li className="flex gap-2"><X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /> Random discounts that eat up your profit</li>
              <li className="flex gap-2"><X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" /> Inconsistent posting with no clear plan</li>
            </ul>
          </div>
          <div className="glass-card p-6 border-teal-500/30">
            <h3 className="font-heading text-xl font-bold mb-4 text-teal-500">With MarketMate AI</h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" /> Plain-English captions + phone photo tips in seconds</li>
              <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" /> Margin-safe combos &amp; slow-hour offers</li>
              <li className="flex gap-2"><Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" /> Guided 14-day checklists &amp; Health Score diagnosis</li>
            </ul>
          </div>
        </div>

        <div className="text-center flex flex-wrap justify-center gap-4">
          <button type="button" onClick={handleDemo} className="btn-primary px-6 py-3">
            <Zap className="h-4 w-4" aria-hidden="true" /> Try Live Demo Instantly
          </button>
          <Link to="/login?mode=signup" className="btn-secondary px-6 py-3">
            Create Free Account
          </Link>
        </div>
      </PageTransition>
    </PublicLayout>
  );
}
