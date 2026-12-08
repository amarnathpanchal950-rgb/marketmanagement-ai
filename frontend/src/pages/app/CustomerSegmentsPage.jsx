import React, { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as ReTooltip } from 'recharts';
import { Clock, MessageCircle, Sparkles, Users } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AiThinkingLoader from '../../components/AiThinkingLoader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { segmentCustomers } from '../../services/api';

const COLORS = ['#14b8a6', '#10b981', '#8b5cf6', '#f59e0b'];

export default function CustomerSegmentsPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [segments, setSegments] = useState([]);

  const loadSegments = async (notify = false) => {
    setLoading(true);
    const res = await segmentCustomers({ business });
    setSegments(res.segments || []);
    setLoading(false);
    if (notify) addToast('Updated your customer groups!', 'success');
  };

  useEffect(() => {
    loadSegments(false);
  }, []);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Users className="h-7 w-7 text-teal-400" />
            Customer Groups
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Understand who your buyers are, when they visit, and how to talk to them.
          </p>
        </div>
        <button type="button" onClick={() => loadSegments(true)} disabled={loading} className="btn-primary">
          <Sparkles className="h-4 w-4" /> Refresh Groups
        </button>
      </div>

      {loading ? (
        <AiThinkingLoader message="AI is thinking… finding your top local buyer groups" cards={2} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Donut Chart */}
          <div className="lg:col-span-5 glass-card p-6">
            <h2 className="font-heading text-lg font-bold mb-1">Your Customer Split</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Share of total visits &amp; orders for {business.business_name}
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segments}
                    dataKey="size_percent"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {segments.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <ReTooltip
                    formatter={(val) => [`${val}%`, 'Share']}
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
            <div className="grid grid-cols-2 gap-2 mt-2">
              {segments.map((s, idx) => (
                <div key={s.name} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="truncate">{s.name}</span>
                  <strong className="ml-auto">{s.size_percent}%</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Segment Detail Cards */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {segments.map((s, idx) => (
              <Tilt3DCard key={s.name} className="glass-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  >
                    {s.size_percent}% of buyers
                  </span>
                  <span className="text-xs text-slate-400">{s.age_group}</span>
                </div>
                <h3 className="font-heading text-base font-bold">{s.name}</h3>

                <div className="flex flex-wrap gap-1.5">
                  {(s.interests || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-slate-100 dark:bg-white/5 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="text-xs space-y-1.5 text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-white/10">
                  <p>
                    Best channel: <strong className="text-teal-400">{s.best_channel}</strong>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-violet-400" /> Peak: {s.peak_time}
                  </p>
                  <p>
                    Avg. spend: <strong className="text-emerald-400">₹{s.avg_spend_inr}</strong>
                  </p>
                </div>

                <div className="rounded-xl bg-teal-500/10 border border-teal-500/20 p-2.5 text-xs flex items-start gap-2">
                  <MessageCircle className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                  <span>{s.messaging_tip}</span>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      )}
    </PageTransition>
  );
}
