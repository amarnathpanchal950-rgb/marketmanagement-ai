import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Store } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tooltip from '../../components/Tooltip';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const BUSINESS_TYPES = [
  'Café & Bakery',
  'Restaurant',
  'Clothing Boutique',
  'Local Retail Shop',
  'Salon & Spa',
  'Home Business',
];

const SAMPLE_PRODUCTS_BY_TYPE = {
  'Café & Bakery': 'Masala Chai & Bun Maska, Cardamom Cold Coffee, Almond Croissant',
  Restaurant: 'Family Thali Combo, Paneer Tikka Platter, Weekend Biryani Pack',
  'Clothing Boutique': 'Festive Cotton Kurta Set, Handloom Dupatta, Casual Linen Shirt',
  'Local Retail Shop': 'Monthly Grocery Saver Pack, Organic Honey Jar, Cold-Pressed Oils',
  'Salon & Spa': 'Express Hair Spa & Trim, Bridal Glow Facial, Weekend Manicure Combo',
  'Home Business': 'Homemade Millet Laddoo Box, Custom Gift Hamper, Fresh Sourdough Loaf',
};

const TONES = ['Friendly & Warm', 'Fun & Playful', 'Premium & Elegant'];

export default function BusinessProfilePage() {
  const { business, updateBusiness, completeChecklistItem } = useAuth();
  const { addToast } = useToast();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    business_name: business.business_name || '',
    business_type: business.business_type || 'Café & Bakery',
    location: business.location || '',
    productsText: (business.products || []).join(', '),
    target_audience: business.target_audience || '',
    monthly_budget: business.monthly_budget || 3000,
    brand_tone: business.brand_tone || 'Friendly & Warm',
  });

  const handleSave = () => {
    const productsList = form.productsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    updateBusiness({
      business_name: form.business_name.trim() || 'My Local Shop',
      business_type: form.business_type,
      location: form.location.trim() || 'My Neighborhood',
      products: productsList,
      target_audience: form.target_audience.trim() || 'Local shoppers & families',
      monthly_budget: Number(form.monthly_budget) || 2000,
      brand_tone: form.brand_tone,
    });
    completeChecklistItem('chk-1');
    addToast('Business profile saved! Every AI tool is now tailored to your shop.', 'success');
  };

  const progress = (step / 4) * 100;

  return (
    <PageTransition className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <Store className="h-7 w-7 text-teal-400" />
          Business Profile Setup
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Tell us about your shop in 4 quick steps so MarketMate AI writes in your exact voice.
        </p>
      </div>

      {/* Animated Progress Bar */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-teal-500">Step {step} of 4</span>
          <span className="text-slate-400">{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35 }}
            className="h-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-violet-500"
          />
        </div>
      </div>

      <div className="glass-card p-6 sm:p-8 space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold">1. Business Name &amp; Type</h2>
            <div>
              <label htmlFor="bp-name" className="block text-xs font-medium mb-1.5">What is your shop called?</label>
              <input
                id="bp-name"
                type="text"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
                placeholder="e.g., Chai & Crumb Café"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-2">Pick your business type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {BUSINESS_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, business_type: type })}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      form.business_type === type
                        ? 'border-teal-500 bg-teal-500/15 text-teal-400'
                        : 'border-slate-200 dark:border-white/10 hover:border-teal-500/40'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold">2. Location &amp; Top Products</h2>
            <div>
              <label htmlFor="bp-location" className="block text-xs font-medium mb-1.5">
                Neighborhood &amp; City
                <Tooltip text="Helps AI add local hashtags and target people within 3 km of your shop." />
              </label>
              <input
                id="bp-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Indiranagar, Bengaluru"
                className="input-field"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="bp-products" className="block text-xs font-medium">
                  Top 3–5 items or services (comma separated)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      productsText:
                        SAMPLE_PRODUCTS_BY_TYPE[form.business_type] ||
                        SAMPLE_PRODUCTS_BY_TYPE['Café & Bakery'],
                    })
                  }
                  className="text-xs font-semibold text-teal-500 hover:underline"
                >
                  Load {form.business_type} examples
                </button>
              </div>
              <textarea
                id="bp-products"
                rows={3}
                value={form.productsText}
                onChange={(e) => setForm({ ...form, productsText: e.target.value })}
                placeholder="Masala Chai, Bun Maska, Cold Coffee, Croissant"
                className="input-field"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-heading text-xl font-bold">3. Customers &amp; Monthly Budget</h2>
            <div>
              <label htmlFor="bp-audience" className="block text-xs font-medium mb-1.5">
                Who usually buys from you?
              </label>
              <input
                id="bp-audience"
                type="text"
                value={form.target_audience}
                onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
                placeholder="e.g., College students, office workers, and local families"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="bp-budget" className="block text-xs font-medium mb-1.5">
                Comfortable monthly marketing budget (₹)
                <Tooltip text="Even ₹500–₹3,000 works great for local neighborhood posts!" />
              </label>
              <input
                id="bp-budget"
                type="number"
                min={0}
                value={form.monthly_budget}
                onChange={(e) => setForm({ ...form, monthly_budget: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-heading text-xl font-bold">4. Brand Tone &amp; Summary</h2>
            <div>
              <label className="block text-xs font-medium mb-2">
                How should your posts sound?
              </label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, brand_tone: t })}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      form.brand_tone === t
                        ? 'border-teal-500 bg-teal-500/15 text-teal-400'
                        : 'border-slate-200 dark:border-white/10 hover:border-teal-500/40'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-teal-500/25 bg-teal-500/5 p-4 space-y-1.5 text-sm">
              <p>
                <span className="text-slate-400">Shop:</span>{' '}
                <strong>{form.business_name}</strong> ({form.business_type})
              </p>
              <p>
                <span className="text-slate-400">Area:</span> {form.location}
              </p>
              <p>
                <span className="text-slate-400">Monthly Budget:</span> ₹
                {Number(form.monthly_budget || 0).toLocaleString('en-IN')}
              </p>
              <p>
                <span className="text-slate-400">Voice:</span> {form.brand_tone}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="btn-secondary disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              className="btn-primary"
            >
              Next Step <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" onClick={handleSave} className="btn-primary">
              <Check className="h-4 w-4" /> Save Business Profile
            </button>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
