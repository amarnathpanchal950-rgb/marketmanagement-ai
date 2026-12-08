import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  PenTool,
  Sparkles,
  Store,
  Tag,
  Users,
  Zap,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import PageTransition from '../components/PageTransition';
import Tilt3DCard from '../components/Tilt3DCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const TOOL_CARDS = [
  {
    icon: Store,
    title: '5-Minute Shop Setup Wizard',
    route: '/app/profile',
    desc: 'Answer 4 simple questions about your shop, neighborhood, budget, and tone. Load sample items for your business type in 1 click.',
    badge: 'Step 1',
  },
  {
    icon: PenTool,
    title: 'AI Post & Caption Writer',
    route: '/app/content',
    desc: 'Pick Instagram, Facebook, or WhatsApp and get 3 ready-to-post captions, promo lines, hashtags, best posting times, and phone photo tips.',
    badge: 'Most Used',
  },
  {
    icon: CalendarDays,
    title: '14-Day Local Campaign Planner',
    route: '/app/campaigns',
    desc: 'Get a complete 2-week plan with Timeline & Card views, daily budgets, and interactive checklists tailored to your ₹500–₹5,000 budget.',
    badge: '14-Day Plan',
  },
  {
    icon: Users,
    title: 'Customer Group Finder',
    route: '/app/segments',
    desc: 'See who buys from you most (students, office workers, families, VIP regulars), their peak visiting hours, and what to say to each group.',
    badge: 'Visual Split',
  },
  {
    icon: Tag,
    title: 'Profit-Safe Offers & Discounts',
    route: '/app/offers',
    desc: 'Combo, BOGO, Loyalty, and Festival deals with promo codes and margin-safety tips — plus 1-click "Write Promo Post for This Offer".',
    badge: 'Margin Safe',
  },
  {
    icon: BarChart3,
    title: 'Plain-English Analytics',
    route: '/app/analytics',
    desc: 'Track People Reached, Engagement %, Link/DM Clicks, Orders/Visits, and ROI across 7, 30, and 90 days with interactive charts.',
    badge: 'Insights',
  },
  {
    icon: Activity,
    title: 'AI Marketing Doctor',
    route: '/app/doctor',
    desc: 'Enter your recent post or ad numbers to get a 0–100 Health Score gauge, prioritized problems, and an exact step-by-step fix plan.',
    badge: 'Signature Feature',
  },
];

export default function FeaturesPage() {
  const { loginWithDemo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const tryTool = (route, title) => {
    loginWithDemo();
    addToast(`Opened ${title} in Chai & Crumb Café demo!`, 'success');
    navigate(route);
  };

  return (
    <PublicLayout>
      <PageTransition className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-xs font-semibold text-teal-600 dark:text-teal-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            7 Guided Tools • Zero Marketing Jargon
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight">
            Everything Your Local Business Needs to Grow
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Click any tool below to jump straight into our live interactive demo and test it yourself.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TOOL_CARDS.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <Tilt3DCard
                key={tool.title}
                className={`glass-card p-6 flex flex-col justify-between ${
                  idx === 6 ? 'md:col-span-2 lg:col-span-3 border-teal-500/40' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/15 border border-teal-500/25">
                      <Icon className="h-5 w-5 text-teal-500" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-500 dark:text-violet-300">
                      {tool.badge}
                    </span>
                  </div>
                  <h2 className="font-heading text-xl font-bold">{tool.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tool.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => tryTool(tool.route, tool.title)}
                  className="mt-6 btn-primary w-full sm:w-auto"
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  Try This Tool Live
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </Tilt3DCard>
            );
          })}
        </div>
      </PageTransition>
    </PublicLayout>
  );
}
