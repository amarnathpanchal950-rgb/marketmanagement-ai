import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Package, PenTool, Plus, Search, Trash2, X } from 'lucide-react';
import PageTransition from '../../components/PageTransition';
import Tilt3DCard from '../../components/Tilt3DCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, completeChecklistItem } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', price: '', category: 'Bestsellers', description: '' });

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const filtered = products.filter((p) =>
    `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase())
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: '', price: '', category: 'Bestsellers', description: '' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      price: String(item.price),
      category: item.category || 'Bestsellers',
      description: item.description || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      price: Number(form.price) || 0,
      category: form.category.trim() || 'General',
      description: form.description.trim(),
    };
    if (editingId) {
      updateProduct(editingId, payload);
      addToast(`Updated "${payload.name}"!`, 'success');
    } else {
      addProduct(payload);
      if (products.length + 1 >= 3) completeChecklistItem('chk-2');
      addToast(`Added "${payload.name}" to your menu!`, 'success');
    }
    setModalOpen(false);
  };

  const handleWritePost = (item) => {
    navigate('/app/content', {
      state: { productName: item.name, productPrice: item.price },
    });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Package className="h-7 w-7 text-teal-400" />
            Products &amp; Menu
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Add your items once and click “Write Post” anytime to promote them with AI.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" /> Add Product / Service
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your menu or services…"
          className="input-field pl-10"
        />
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-3">
          <Package className="h-10 w-10 text-teal-400 mx-auto" />
          <h2 className="font-heading text-lg font-bold">No items found yet</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Add your favorite products, dishes, or services so MarketMate AI can write tailored posts for them.
          </p>
          <button onClick={openAdd} className="btn-primary mt-2">
            <Plus className="h-4 w-4" /> Add Your First Item
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Tilt3DCard key={item.id} className="glass-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-400">
                    {item.category}
                  </span>
                  <span className="font-heading text-lg font-bold text-emerald-400">
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold mt-2.5">{item.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {item.description || 'Ready to promote on Instagram, Facebook, and WhatsApp.'}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleWritePost(item)}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  <PenTool className="h-3.5 w-3.5" /> Write Post
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-teal-400 dark:hover:bg-white/10"
                    aria-label="Edit product"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(item.id);
                      addToast(`Removed "${item.name}".`, 'info');
                    }}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                    aria-label="Delete product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        >
          <div className="glass-card w-full max-w-md p-6 relative bg-white dark:bg-navy-900">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <h2 id="product-modal-title" className="font-heading text-xl font-bold mb-4">
              {editingId ? 'Edit Product / Service' : 'Add Product / Service'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="prod-name" className="block text-xs font-medium mb-1">Item Name</label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Cardamom Cold Coffee"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-medium mb-1">Price (₹)</label>
                  <input
                    id="prod-price"
                    type="number"
                    min={0}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="165"
                    className="input-field"
                  />
                </div>
                <div>
                  <label htmlFor="prod-category" className="block text-xs font-medium mb-1">Category</label>
                  <input
                    id="prod-category"
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Beverages"
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="prod-desc" className="block text-xs font-medium mb-1">Short Description</label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What makes customers love this item?"
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
