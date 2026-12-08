import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, TrendingUp } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import PageTransition from '../components/PageTransition';
import Tilt3DCard from '../components/Tilt3DCard';

export default function PricingPage() {
  return (
    <PublicLayout>
      <PageTransition className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight">
            Honest, Small-Business Pricing
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Start free today. Upgrade only when your shop is ready to scale.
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
                  <h2 className="font-heading text-xl font-bold">{plan.name}</h2>
                  {plan.popular && (
                    <span className="rounded-full bg-teal-500/20 px-3 py-1 text-xs font-semibold text-teal-500 dark:text-teal-300">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mt-4 font-heading text-4xl font-extrabold">
                  {plan.price}
                  <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> {plan.period}</span>
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                  {plan.perks.map((p) => (
                    <li key={p} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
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

        {/* Sustainable Revenue Model */}
        <div className="glass-card p-6 grid gap-4 md:grid-cols-3 border-violet-500/25">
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
              <TrendingUp className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="font-heading text-sm font-bold">{r.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="space-y-6">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-center">
            How We Compare
          </h2>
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
                          <Check className="h-5 w-5 text-emerald-400" aria-label="Included" />
                        ) : (
                          <Minus className="h-5 w-5 text-slate-400" aria-label="Not included" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </PageTransition>
    </PublicLayout>
  );
}
