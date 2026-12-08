import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Bookmark,
  Camera,
  Clock,
  Copy,
  MessageCircle,
  PenTool,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import AiThinkingLoader from '../../components/AiThinkingLoader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { generateContent } from '../../services/api';
import { copyToClipboard } from '../../utils/clipboard';

const PLATFORMS = ['Instagram', 'Facebook', 'WhatsApp'];
const TONES = ['Friendly', 'Fun', 'Premium'];

export default function ContentWriterPage() {
  const { business, products, savedPosts, savePost, removeSavedPost, completeChecklistItem } = useAuth();
  const { addToast } = useToast();
  const location = useLocation();

  const [tab, setTab] = useState('write'); // 'write' | 'saved'
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Friendly');
  const [productName, setProductName] = useState(
    location.state?.productName || products[0]?.name || business.products?.[0] || 'Signature Special'
  );
  const [productPrice, setProductPrice] = useState(
    location.state?.productPrice ?? products[0]?.price ?? ''
  );
  const [promoNotes, setPromoNotes] = useState(location.state?.promoNotes || '');
  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState([]);

  useEffect(() => {
    if (location.state?.productName) {
      setProductName(location.state.productName);
      if (location.state.productPrice !== undefined) setProductPrice(location.state.productPrice);
      if (location.state.promoNotes) setPromoNotes(location.state.promoNotes);
    }
  }, [location.state]);

  const handleGenerate = async () => {
    if (!productName.trim()) {
      addToast('Please pick or type a product name first.', 'error');
      return;
    }
    setLoading(true);
    const res = await generateContent({
      business,
      platform,
      tone,
      product_name: productName.trim(),
      product_price: productPrice ? Number(productPrice) : null,
      promo_notes: promoNotes.trim(),
    });
    setVariants(res.variants || []);
    setLoading(false);
    completeChecklistItem('chk-3');
    addToast('3 fresh post ideas ready! Copy or save your favorite.', 'success');
  };

  const handleCopy = async (v) => {
    const full = `${v.caption}\n\n${v.promo_line}\n\n${(v.hashtags || []).join(' ')}`;
    const ok = await copyToClipboard(full);
    addToast(
      ok ? 'Copied caption & hashtags to clipboard!' : 'Could not copy automatically — please select and copy.',
      ok ? 'success' : 'error'
    );
  };

  const handleSave = (v) => {
    savePost({
      ...v,
      platform,
      tone,
      product_name: productName,
    });
    addToast('Saved to your post library!', 'success');
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <PenTool className="h-7 w-7 text-teal-400" />
            AI Content Writer
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pick a platform, tone, and item — get 3 ready-to-post ideas with phone photo tips.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 dark:border-white/10 p-1 bg-white/60 dark:bg-white/5">
          <button
            type="button"
            onClick={() => setTab('write')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'write'
                ? 'bg-teal-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Write New Post
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'saved'
                ? 'bg-teal-500 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Saved Posts ({savedPosts.length})
          </button>
        </div>
      </div>

      {tab === 'write' ? (
        <>
          <div className="glass-card p-6 space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold mb-2">1. Where will you post?</label>
                <div className="grid grid-cols-3 gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                        platform === p
                          ? 'border-teal-500 bg-teal-500/15 text-teal-400'
                          : 'border-slate-200 dark:border-white/10 hover:border-teal-500/40'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-2">2. Pick a voice/tone</label>
                <div className="grid grid-cols-3 gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                        tone === t
                          ? 'border-violet-500 bg-violet-500/15 text-violet-400'
                          : 'border-slate-200 dark:border-white/10 hover:border-violet-500/40'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="cw-product" className="block text-xs font-semibold mb-1.5">
                  3. Product or Service to Promote
                </label>
                <input
                  id="cw-product"
                  type="text"
                  list="product-options"
                  value={productName}
                  onChange={(e) => {
                    setProductName(e.target.value);
                    const match = products.find((p) => p.name === e.target.value);
                    if (match) setProductPrice(match.price);
                  }}
                  placeholder="Pick from your menu or type any item"
                  className="input-field"
                />
                <datalist id="product-options">
                  {products.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="cw-price" className="block text-xs font-semibold mb-1.5">Price (₹, optional)</label>
                <input
                  id="cw-price"
                  type="number"
                  min={0}
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  placeholder="120"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cw-notes" className="block text-xs font-semibold mb-1.5">
                Optional Promo or Special Note
              </label>
              <input
                id="cw-notes"
                type="text"
                value={promoNotes}
                onChange={(e) => setPromoNotes(e.target.value)}
                placeholder="e.g., Show this post for 10% off before 6 PM today!"
                className="input-field"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
                <Sparkles className="h-4 w-4" />
                {variants.length ? 'Regenerate 3 Ideas' : 'Write 3 Post Ideas'}
              </button>
              {variants.length > 0 && (
                <button type="button" onClick={handleGenerate} disabled={loading} className="btn-secondary">
                  <RefreshCw className="h-4 w-4" /> Try Another Angle
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <AiThinkingLoader message="AI is thinking… writing 3 scroll-stopping local posts" cards={3} />
          ) : (
            variants.length > 0 && (
              <div className="grid gap-5 lg:grid-cols-3">
                {variants.map((v, idx) => (
                  <Tilt3DCard key={idx} className="glass-card p-5 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-400">
                          Option {idx + 1}
                        </span>
                        <span className="text-[11px] text-slate-400">{platform}</span>
                      </div>
                      <h3 className="font-heading text-base font-bold">{v.title}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {v.caption}
                      </p>
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs font-medium text-emerald-500">
                        {v.promo_line}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(v.hashtags || []).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg bg-slate-100 dark:bg-white/5 px-2 py-0.5 text-[11px] text-slate-500 dark:text-slate-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="space-y-1.5 pt-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/70 dark:border-white/10">
                        <p className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                          Best time: <strong className="text-slate-700 dark:text-slate-200">{v.best_posting_time}</strong>
                        </p>
                        <p className="flex items-start gap-1.5">
                          <Camera className="h-3.5 w-3.5 text-violet-400 shrink-0 mt-0.5" />
                          <span>{v.photo_tip}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(v)}
                        className="btn-primary flex-1 py-2 text-xs"
                      >
                        <Copy className="h-3.5 w-3.5" /> Copy
                      </button>
                      {platform === 'WhatsApp' && (
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(
                            `${v.caption}\n\n${v.promo_line}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary py-2 px-3 text-xs text-emerald-500 border-emerald-500/30"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSave(v)}
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        <Bookmark className="h-3.5 w-3.5" /> Save
                      </button>
                    </div>
                  </Tilt3DCard>
                ))}
              </div>
            )
          )}
        </>
      ) : savedPosts.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <Bookmark className="h-10 w-10 text-teal-400 mx-auto" />
          <h2 className="font-heading text-lg font-bold">No saved posts yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Generate post ideas and click “Save” to keep your favorites handy here.
          </p>
          <button type="button" onClick={() => setTab('write')} className="btn-primary">
            Write Your First Post
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {savedPosts.map((post) => (
            <div key={post.id} className="glass-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-xs font-semibold text-teal-400">
                  {post.platform} • {post.tone}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    removeSavedPost(post.id);
                    addToast('Removed saved post.', 'info');
                  }}
                  className="text-slate-400 hover:text-rose-400"
                  aria-label="Delete saved post"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="font-heading text-base font-bold">{post.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{post.caption}</p>
              <button
                type="button"
                onClick={() => handleCopy(post)}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Post
              </button>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
