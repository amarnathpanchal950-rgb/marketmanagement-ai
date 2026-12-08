import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, AlertTriangle, CheckCircle2, Sparkles, Stethoscope } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import AiThinkingLoader from '../../components/AiThinkingLoader';
import Tooltip from '../../components/Tooltip';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { runMarketingDoctor } from '../../services/api';

function HealthGauge({ score }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;
  const strokeColor = score >= 75 ? '#10b981' : score >= 50 ? '#14b8a6' : '#f59e0b';

  return (
    <div className="relative flex items-center justify-center w-44 h-44 mx-auto">
      <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth="12"
        />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute text-center">
        <p className="font-heading text-4xl font-extrabold">{score}</p>
        <p className="text-[11px] uppercase tracking-wider text-slate-400">out of 100</p>
      </div>
    </div>
  );
}

export default function MarketingDoctorPage() {
  const { business, completeChecklistItem } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    campaign_name: 'Monsoon Chai & Bun Maska Push',
    reach: 2400,
    likes_comments: 96,
    link_clicks: 54,
    orders_or_visits: 18,
    amount_spent_inr: 1500,
    revenue_earned_inr: 5400,
  });
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await runMarketingDoctor({
      business,
      campaign_name: form.campaign_name,
      reach: Number(form.reach) || 0,
      likes_comments: Number(form.likes_comments) || 0,
      link_clicks: Number(form.link_clicks) || 0,
      orders_or_visits: Number(form.orders_or_visits) || 0,
      amount_spent_inr: Number(form.amount_spent_inr) || 0,
      revenue_earned_inr: Number(form.revenue_earned_inr) || 0,
    });
    setReport(res);
    setLoading(false);
    completeChecklistItem('chk-5');
    addToast('Marketing Doctor checkup complete!', 'success');
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-400 mb-2">
          <Sparkles className="h-3.5 w-3.5" /> Signature Feature
        </span>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <Stethoscope className="h-7 w-7 text-teal-400" />
          AI Marketing Doctor
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Enter your recent post or ad numbers — get an instant 0–100 Health Score and exact fixes in plain English.
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="glass-card p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="md-name" className="block text-xs font-semibold mb-1.5">Campaign / Post Name</label>
            <input
              id="md-name"
              type="text"
              required
              value={form.campaign_name}
              onChange={(e) => setForm({ ...form, campaign_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-reach" className="block text-xs font-semibold mb-1.5">
              People Reached
              <Tooltip text="How many people saw your post or ad." />
            </label>
            <input
              id="md-reach"
              type="number"
              min={0}
              value={form.reach}
              onChange={(e) => setForm({ ...form, reach: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-eng" className="block text-xs font-semibold mb-1.5">Likes &amp; Comments</label>
            <input
              id="md-eng"
              type="number"
              min={0}
              value={form.likes_comments}
              onChange={(e) => setForm({ ...form, likes_comments: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-clicks" className="block text-xs font-semibold mb-1.5">Link / DM Clicks</label>
            <input
              id="md-clicks"
              type="number"
              min={0}
              value={form.link_clicks}
              onChange={(e) => setForm({ ...form, link_clicks: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-orders" className="block text-xs font-semibold mb-1.5">Orders or Visits</label>
            <input
              id="md-orders"
              type="number"
              min={0}
              value={form.orders_or_visits}
              onChange={(e) => setForm({ ...form, orders_or_visits: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-spent" className="block text-xs font-semibold mb-1.5">Amount Spent (₹)</label>
            <input
              id="md-spent"
              type="number"
              min={0}
              value={form.amount_spent_inr}
              onChange={(e) => setForm({ ...form, amount_spent_inr: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="md-rev" className="block text-xs font-semibold mb-1.5">Sales Earned (₹)</label>
            <input
              id="md-rev"
              type="number"
              min={0}
              value={form.revenue_earned_inr}
              onChange={(e) => setForm({ ...form, revenue_earned_inr: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          <Activity className="h-4 w-4" /> Run Health Checkup
        </button>
      </form>

      {loading ? (
        <AiThinkingLoader message="AI Marketing Doctor is checking your numbers…" cards={2} />
      ) : (
        report && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Score Gauge + Summary */}
            <div className="lg:col-span-4 glass-card p-6 text-center flex flex-col justify-center space-y-3 border-teal-500/30">
              <HealthGauge score={report.health_score} />
              <span className="inline-block mx-auto rounded-full bg-teal-500/15 px-3.5 py-1 text-xs font-bold text-teal-400">
                {report.grade_label}
              </span>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-left">
                {report.summary}
              </p>
            </div>

            {/* Problems + Action Plan */}
            <div className="lg:col-span-8 space-y-6">
              <div className="glass-card p-6 space-y-3">
                <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                  What’s Holding You Back
                </h2>
                <div className="space-y-3">
                  {(report.problems || []).map((prob, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200/70 dark:border-white/10 p-4 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-heading text-sm font-bold">{prob.issue}</p>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            prob.priority === 'High'
                              ? 'bg-rose-500/15 text-rose-400'
                              : prob.priority === 'Medium'
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-teal-500/15 text-teal-400'
                          }`}
                        >
                          {prob.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {prob.plain_explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 space-y-3 border-emerald-500/25">
                <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  Exact Action Plan
                </h2>
                <div className="space-y-2.5">
                  {(report.action_plan || []).map((act, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20 px-4 py-3"
                    >
                      <p className="text-sm font-medium">{act.step}</p>
                      <span className="shrink-0 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                        {act.expected_result}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </PageTransition>
  );
}
