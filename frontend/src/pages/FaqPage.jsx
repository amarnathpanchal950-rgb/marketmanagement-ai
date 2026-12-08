import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import PageTransition from '../components/PageTransition';

const ALL_FAQS = [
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
    a: 'Yes. You can write WhatsApp Status & Broadcast messages, share directly to WhatsApp in 1 click, plan 3 km local area promotions, and create in-store combo offers.',
  },
  {
    q: 'What is the AI Marketing Doctor?',
    a: 'It is our signature checkup tool. You enter a few simple numbers (how many people saw your post, clicks, orders, and spend) and it gives you a 0–100 Health Score plus exact steps to improve.',
  },
  {
    q: 'Will discounts hurt my profit margin?',
    a: 'No! Our Offers & Discounts Recommender focuses on profit-safe combos, quiet-hour BOGO deals, and 5th-visit loyalty stamps so you grow sales without slashing margins.',
  },
  {
    q: 'Is my business data safe?',
    a: 'Your shop profile, products, and saved posts stay private to your account, protected with encrypted sessions and strict backend validation.',
  },
];

export default function FaqPage() {
  const [query, setQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const filtered = ALL_FAQS.filter((item) =>
    `${item.q} ${item.a}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <PublicLayout>
      <PageTransition className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <HelpCircle className="h-10 w-10 text-teal-500 mx-auto" aria-hidden="true" />
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Clear, honest answers in plain English.
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions…"
            aria-label="Search frequently asked questions"
            className="input-field pl-10"
          />
        </div>

        <div className="space-y-3">
          {filtered.map((item, idx) => (
            <div key={item.q} className="glass-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                aria-expanded={openFaq === idx}
                aria-controls={`faq-page-panel-${idx}`}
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
                  id={`faq-page-panel-${idx}`}
                  className="px-5 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="glass-card p-6 text-center space-y-3">
          <p className="font-heading text-base font-bold">Still want to see it in action?</p>
          <Link to="/login" className="btn-primary inline-flex">
            Open Live Demo or Sign In
          </Link>
        </div>
      </PageTransition>
    </PublicLayout>
  );
}
