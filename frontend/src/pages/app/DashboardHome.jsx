import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Circle,
  Lightbulb,
  PenTool,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AnimatedCounter from '../../components/AnimatedCounter';
import Tooltip from '../../components/Tooltip';
import { useAuth } from '../../context/AuthContext';
import { DAILY_TIPS } from '../../data/demoData';

export default function DashboardHome() {
  const { user, business, products, savedPosts, checklist, toggleChecklistItem } = useAuth();
  const completedCount = checklist.filter((c) => c.done).length;
  const progressPct = Math.round((completedCount / Math.max(1, checklist.length)) * 100);
  const tip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];

  return (
    <PageTransition className="space-y-6">
      {/* Greeting Banner */}
      <div className="glass-card p-6 sm:p-8 border-teal-500/25 bg-gradient-to-br from-teal-500/10 via-transparent to-violet-500/10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-500">
              {business.business_type} • {business.location}
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold mt-1">
              Hello, {user?.displayName?.split(' ')[0] || 'Owner'}! 👋
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Here’s your simple plan to bring more local customers to{' '}
              <span className="font-semibold text-teal-500">{business.business_name}</span> today.
            </p>
          </div>
          <Link to="/app/doctor" className="btn-primary shrink-0">
            <Activity className="h-4 w-4" />
            Run Marketing Checkup
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            {
              to: '/app/content',
              title: 'Create Post',
              desc: 'Write 3 captions in 10 seconds',
              icon: PenTool,
            },
            {
              to: '/app/campaigns',
              title: 'Plan Campaign',
              desc: '14-day local step-by-step plan',
              icon: CalendarDays,
            },
            {
              to: '/app/analytics',
              title: 'See Insights',
              desc: 'Views, clicks & sales in plain English',
              icon: BarChart3,
            },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <Link
                key={qa.to}
                to={qa.to}
                className="glass-card-hover p-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-teal-500/15 flex items-center justify-center text-teal-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold">{qa.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{qa.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-teal-400 group-hover:translate-x-0.5 transition" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Animated KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'People Reached (30d)',
            val: 14850,
            tip: 'Total neighborhood locals who saw your posts or offers.',
            trend: '+24%',
          },
          {
            label: 'Orders & Visits',
            val: 194,
            tip: 'Walk-ins and WhatsApp/DM orders from your promotions.',
            trend: '+18%',
          },
          {
            label: 'Menu / Catalog Items',
            val: products.length,
            tip: 'Items ready to promote with 1 click.',
            trend: 'Active',
          },
          {
            label: 'Saved AI Posts',
            val: savedPosts.length,
            tip: 'Ready-to-post captions saved in your library.',
            trend: 'Library',
          },
        ].map((stat) => (
          <Tilt3DCard key={stat.label} className="glass-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
                <Tooltip text={stat.tip} />
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-500">
                <TrendingUp className="h-3 w-3" /> {stat.trend}
              </span>
            </div>
            <p className="font-heading text-3xl font-bold mt-2">
              <AnimatedCounter value={stat.val} />
            </p>
          </Tilt3DCard>
        ))}
      </div>

      {/* Growth Checklist + Today's Friendly Tip */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glass-card p-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-heading text-lg font-bold">Your Growth Checklist</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {completedCount} of {checklist.length} simple steps finished
              </p>
            </div>
            <span className="font-heading text-sm font-bold text-teal-500">{progressPct}%</span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="space-y-2.5">
            {checklist.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/70 dark:border-white/10 px-4 py-3 hover:border-teal-500/30 transition"
              >
                <button
                  type="button"
                  onClick={() => toggleChecklistItem(item.id)}
                  className="flex items-center gap-3 text-left flex-1"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-400 shrink-0" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      item.done ? 'line-through text-slate-400' : ''
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
                <Link
                  to={item.link}
                  className="text-xs font-semibold text-teal-500 hover:underline ml-3 shrink-0"
                >
                  Open
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <Tilt3DCard className="glass-card p-6 border-violet-500/25 bg-gradient-to-br from-violet-500/10 to-teal-500/5">
            <div className="flex items-center gap-2.5 text-violet-400 mb-3">
              <Lightbulb className="h-5 w-5" />
              <h2 className="font-heading text-lg font-bold text-slate-900 dark:text-white">
                Today’s Friendly Tip
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{tip}</p>
            <Link to="/app/content" className="mt-5 btn-secondary text-xs w-full">
              <Sparkles className="h-4 w-4 text-teal-400" />
              Try This in AI Content Writer
            </Link>
          </Tilt3DCard>
        </div>
      </div>
    </PageTransition>
  );
}
