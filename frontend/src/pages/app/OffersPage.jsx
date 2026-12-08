import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, PenTool, ShieldCheck, Sparkles, Tag, TrendingUp } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AiThinkingLoader from '../../components/AiThinkingLoader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { recommendOffers } from '../../services/api';
import { copyToClipboard } from '../../utils/clipboard';

export default function OffersPage() {
  const { business } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [goal, setGoal] = useState('Increase average bill size without hurting profit');
  const [loading, setLoading] = useState(false);
  const [offers, setOffers] = useState([]);

  const fetchOffers = async (notify = false) => {
    setLoading(true);
    const res = await recommendOffers({ business, goal });
    setOffers(res.offers || []);
    setLoading(false);
    if (notify) addToast('Fresh profit-safe offers ready!', 'success');
  };

  useEffect(() => {
    fetchOffers(false);
  }, []);

  const handleWritePromoPost = (offer) => {
    navigate('/app/content', {
      state: {
        productName: offer.title,
        promoNotes: `Use code ${offer.promo_code}: ${offer.description}`,
      },
    });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Tag className="h-7 w-7 text-teal-400" />
            Offers &amp; Discounts Recommender
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Smart Combo, BOGO, Loyalty, and Festival ideas that protect your profit margin.
          </p>
        </div>
      </div>

      <div className="glass-card p-5 flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label htmlFor="offer-goal" className="block text-xs font-semibold mb-1.5">What do you want this offer to do?</label>
          <input
            id="offer-goal"
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="input-field"
          />
        </div>
        <button
          type="button"
          onClick={() => fetchOffers(true)}
          disabled={loading}
          className="btn-primary shrink-0"
        >
          <Sparkles className="h-4 w-4" /> Suggest Offers
        </button>
      </div>

      {loading ? (
        <AiThinkingLoader message="AI is thinking… crafting margin-safe deals for your shop" cards={2} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {offers.map((offer) => (
            <Tilt3DCard key={offer.id} className="glass-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-400">
                    {offer.offer_type}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                    <TrendingUp className="h-3.5 w-3.5" /> +{offer.expected_lift_percent}% expected lift
                  </span>
                </div>

                <h3 className="font-heading text-lg font-bold">{offer.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {offer.description}
                </p>

                <div className="flex items-center justify-between rounded-xl bg-slate-100/80 dark:bg-white/5 px-3.5 py-2.5 border border-slate-200/70 dark:border-white/10">
                  <span className="text-xs text-slate-400">
                    Promo Code:{' '}
                    <strong className="font-mono text-sm text-teal-400">{offer.promo_code}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await copyToClipboard(offer.promo_code);
                      addToast(
                        ok ? `Copied code ${offer.promo_code}!` : 'Copy failed — please copy manually.',
                        ok ? 'success' : 'error'
                      );
                    }}
                    className="text-xs font-semibold text-teal-500 inline-flex items-center gap-1 hover:underline"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>

                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs flex items-start gap-2 text-emerald-600 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Margin Safety:</strong> {offer.margin_safety_tip}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleWritePromoPost(offer)}
                className="btn-primary w-full"
              >
                <PenTool className="h-4 w-4" /> Write Promo Post for This Offer
              </button>
            </Tilt3DCard>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
