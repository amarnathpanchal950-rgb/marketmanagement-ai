import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AnimatedCounter from '../../components/AnimatedCounter';
import Tooltip from '../../components/Tooltip';
import { ANALYTICS_BY_RANGE } from '../../data/demoData';

const RANGES = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days'];
const PIE_COLORS = ['#14b8a6', '#10b981', '#8b5cf6'];

export default function AnalyticsPage() {
  const [range, setRange] = useState('Last 30 Days');
  const data = ANALYTICS_BY_RANGE[range];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <BarChart3 className="h-7 w-7 text-teal-400" />
            Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            See how your posts and offers bring real people to your shop.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 dark:border-white/10 p-1 bg-white/60 dark:bg-white/5">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                range === r ? 'bg-teal-500 text-white shadow' : 'text-slate-500 dark:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Animated KPI Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'People Reached', val: data.kpis.reach, tip: 'Total local people who saw your posts.' },
          { label: 'Engagement %', val: data.kpis.engagement, suffix: '%', decimals: 1, tip: 'Share of viewers who liked, saved, or commented.' },
          { label: 'Link / DM Clicks', val: data.kpis.clicks, tip: 'People who tapped your link or messaged you.' },
          { label: 'Orders / Visits', val: data.kpis.orders, tip: 'Estimated walk-ins & direct orders.' },
          { label: 'Return (ROI)', val: data.kpis.roi, suffix: 'x', decimals: 1, tip: 'Money earned for every ₹1 spent.' },
        ].map((kpi) => (
          <Tilt3DCard key={kpi.label} className="glass-card p-4 sm:p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {kpi.label}
              <Tooltip text={kpi.tip} />
            </p>
            <p className="font-heading text-2xl sm:text-3xl font-bold text-teal-400 mt-2">
              <AnimatedCounter
                value={kpi.val}
                suffix={kpi.suffix || ''}
                decimals={kpi.decimals || 0}
              />
            </p>
          </Tilt3DCard>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 glass-card p-6">
          <h2 className="font-heading text-base font-bold mb-4">Reach Growth ({range})</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.reachSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <ReTooltip
                  contentStyle={{
                    backgroundColor: '#0c1222',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="reach"
                  stroke="#14b8a6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#14b8a6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 glass-card p-6">
          <h2 className="font-heading text-base font-bold mb-4">Customer Traffic Split</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.trafficSplit}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {data.trafficSplit.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ReTooltip
                  formatter={(v) => [`${v}%`, 'Share']}
                  contentStyle={{
                    backgroundColor: '#0c1222',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs mt-1">
            {data.trafficSplit.map((t, i) => (
              <span key={t.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                {t.name} ({t.value}%)
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-12 glass-card p-6">
          <h2 className="font-heading text-base font-bold mb-4">Clicks &amp; Orders by Platform</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.platformSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="platform" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <ReTooltip
                  contentStyle={{
                    backgroundColor: '#0c1222',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="clicks" name="Link / DM Clicks" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                <Bar dataKey="orders" name="Orders / Visits" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
