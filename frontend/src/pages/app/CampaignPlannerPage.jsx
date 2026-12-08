import React, { useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, LayoutGrid, ListChecks, Sparkles } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AiThinkingLoader from '../../components/AiThinkingLoader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { suggestCampaigns } from '../../services/api';

export default function CampaignPlannerPage() {
  const { business, products, completeChecklistItem } = useAuth();
  const { addToast } = useToast();

  const [goal, setGoal] = useState('Bring more weekend walk-in customers');
  const [budget, setBudget] = useState(business.monthly_budget || 2500);
  const [view, setView] = useState('timeline'); // 'timeline' | 'cards'
  const [loading, setLoading] = useState(false);
  const [campaigns, setCampaigns] = useState([]);
  const [checkedSteps, setCheckedSteps] = useState({});

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    const res = await suggestCampaigns({
      business,
      goal,
      budget: Number(budget) || 2000,
      focus_products: products.slice(0, 3).map((p) => p.name),
    });
    setCampaigns(res.campaigns || []);
    setLoading(false);
    completeChecklistItem('chk-4');
    addToast('Your 14-day local campaign plan is ready!', 'success');
  };

  const toggleStep = (campId, idx) => {
    const key = `${campId}-${idx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <CalendarDays className="h-7 w-7 text-teal-400" />
            14-Day Campaign Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tell us your goal and budget — get a clear 2-week step-by-step local plan.
          </p>
        </div>

        {campaigns.length > 0 && (
          <div className="flex rounded-xl border border-slate-200 dark:border-white/10 p-1 bg-white/60 dark:bg-white/5">
            <button
              type="button"
              onClick={() => setView('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                view === 'timeline' ? 'bg-teal-500 text-white' : 'text-slate-500'
              }`}
            >
              <ListChecks className="h-3.5 w-3.5" /> 14-Day Timeline
            </button>
            <button
              type="button"
              onClick={() => setView('cards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                view === 'cards' ? 'bg-teal-500 text-white' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Card View
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleGenerate} className="glass-card p-6 grid gap-4 md:grid-cols-12 items-end">
        <div className="md:col-span-6">
          <label htmlFor="cp-goal" className="block text-xs font-semibold mb-1.5">What’s your main goal?</label>
          <input
            id="cp-goal"
            type="text"
            required
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g., Fill quiet weekday afternoons"
            className="input-field"
          />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="cp-budget" className="block text-xs font-semibold mb-1.5">14-Day Budget (₹)</label>
          <input
            id="cp-budget"
            type="number"
            min={0}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="input-field"
          />
        </div>
        <div className="md:col-span-3">
          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            <Sparkles className="h-4 w-4" /> Build 14-Day Plan
          </button>
        </div>
      </form>

      {loading ? (
        <AiThinkingLoader message="AI is thinking… mapping out your 14-day neighborhood plan" cards={2} />
      ) : campaigns.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-2">
          <CalendarDays className="h-10 w-10 text-teal-400 mx-auto" />
          <h2 className="font-heading text-lg font-bold">Ready when you are!</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Click “Build 14-Day Plan” above to get a custom schedule for {business.business_name}.
          </p>
        </div>
      ) : view === 'timeline' ? (
        <div className="relative space-y-4 pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-teal-500 before:to-violet-500">
          {campaigns.map((c) => (
            <div key={c.id} className="relative glass-card p-5 sm:p-6">
              <span className="absolute -left-[22px] top-6 h-4 w-4 rounded-full border-2 border-teal-400 bg-[#070b16]" />
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-400">
                  {c.days_range}
                </span>
                <span className="text-xs font-semibold text-emerald-400">
                  Budget: ₹{Number(c.budget_inr).toLocaleString('en-IN')}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold">{c.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Channel: <strong>{c.channel}</strong> • For: <strong>{c.target_segment}</strong>
              </p>
              <p className="mt-2 text-xs text-violet-400 font-medium">
                Expected result: {c.expected_outcome}
              </p>

              <div className="mt-4 space-y-2">
                {(c.checklist || []).map((stepText, idx) => {
                  const done = !!checkedSteps[`${c.id}-${idx}`];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleStep(c.id, idx)}
                      className="w-full flex items-center gap-2.5 text-left text-sm hover:text-teal-400 transition"
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span className={done ? 'line-through text-slate-400' : ''}>{stepText}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {campaigns.map((c) => (
            <Tilt3DCard key={c.id} className="glass-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-teal-500/15 px-3 py-1 text-xs font-bold text-teal-400">
                  {c.days_range}
                </span>
                <span className="text-xs font-semibold text-emerald-400">
                  ₹{Number(c.budget_inr).toLocaleString('en-IN')}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold">{c.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{c.channel}</p>
              <p className="text-xs text-violet-400 font-medium">{c.expected_outcome}</p>
              <ul className="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-white/10 text-xs">
                {(c.checklist || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-400 shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Tilt3DCard>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
