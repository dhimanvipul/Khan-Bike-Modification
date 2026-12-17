import React, { useState, useEffect, useMemo } from 'react';
import { Truck, Search, Save, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import api from '../../services/api';

const BIKE_CATEGORIES = [
  'Bullet',
  'Splendor',
  'HF Deluxe',
  'CD Deluxe',
  'Platina',
  'Pulsar',
  'Additional Accessories'
];

const AdminDeliveryChargesPage = () => {
  const [products, setProducts] = useState([]);
  const [draftCharges, setDraftCharges] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [defaultAmount, setDefaultAmount] = useState('');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products/admin/all');
      if (res.success && Array.isArray(res.products)) {
        setProducts(res.products);
        const initialDraft = {};
        res.products.forEach((p) => {
          initialDraft[p._id] = Math.max(0, Number(p.deliveryCharges) || 0);
        });
        setDraftCharges(initialDraft);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'ALL' || p.bikeCategory === categoryFilter;
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.bikeCategory?.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, search]);

  const changedProducts = useMemo(() => {
    return products
      .map((p) => {
        const saved = Math.max(0, Number(p.deliveryCharges) || 0);
        const next = Math.max(0, Number(draftCharges[p._id] ?? saved) || 0);
        return { product: p, saved, next };
      })
      .filter((entry) => entry.saved !== entry.next);
  }, [products, draftCharges]);

  const handleChargeInput = (id, rawVal) => {
    setSuccessMsg('');
    if (rawVal === '') {
      setDraftCharges((prev) => ({ ...prev, [id]: 0 }));
      return;
    }
    const num = Math.max(0, Math.round(Number(rawVal) || 0));
    setDraftCharges((prev) => ({ ...prev, [id]: num }));
  };

  const applyDefaultToZero = () => {
    const amt = Math.max(0, Math.round(Number(defaultAmount) || 0));
    setSuccessMsg('');
    setDraftCharges((prev) => {
      const next = { ...prev };
      filteredProducts.forEach((p) => {
        const current = Number(next[p._id] ?? p.deliveryCharges ?? 0);
        if (current === 0) {
          next[p._id] = amt;
        }
      });
      return next;
    });
  };

  const applyDefaultToAllVisible = () => {
    const amt = Math.max(0, Math.round(Number(defaultAmount) || 0));
    setSuccessMsg('');
    setDraftCharges((prev) => {
      const next = { ...prev };
      filteredProducts.forEach((p) => {
        next[p._id] = amt;
      });
      return next;
    });
  };

  const handleDiscard = () => {
    const reset = {};
    products.forEach((p) => {
      reset[p._id] = Math.max(0, Number(p.deliveryCharges) || 0);
    });
    setDraftCharges(reset);
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleSaveChanges = async () => {
    if (changedProducts.length === 0) return;
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      await Promise.all(
        changedProducts.map(({ product, next }) =>
          api.put(`/products/${product._id}`, { deliveryCharges: next })
        )
      );

      setProducts((prev) =>
        prev.map((p) => {
          const match = changedProducts.find((c) => c.product._id === p._id);
          return match ? { ...p, deliveryCharges: match.next } : p;
        })
      );
      setSuccessMsg(`Saved delivery charges for ${changedProducts.length} product${changedProducts.length > 1 ? 's' : ''}.`);
    } catch (err) {
      setErrorMsg(err.message || 'Could not save delivery changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Delivery Charges</h1>
          <p className="kbm-admin-subtitle">
            Set individual delivery charges (₹) for each product. Items set to ₹0 are Free Delivery.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          {changedProducts.length > 0 && (
            <button type="button" onClick={handleDiscard} disabled={saving} className="btn btn-secondary btn-sm">
              <RotateCcw size={14} /> Reset
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={saving || changedProducts.length === 0}
            className="btn btn-primary"
          >
            <Save size={16} />
            <span>
              {saving
                ? 'Saving...'
                : changedProducts.length > 0
                ? `Save Changes (${changedProducts.length})`
                : 'All Saved'}
            </span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="kbm-alert-success">
          <CheckCircle2 size={17} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="kbm-alert-error">
          <AlertCircle size={17} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Quick Default Delivery Charge Card */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: '16px', backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <Truck size={19} color="#D97706" style={{ flexShrink: 0 }} />
            <div>
              <strong style={{ color: '#111827', display: 'block', fontSize: '0.92rem' }}>Quick Default Charge</strong>
              <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                Preview a default ₹ fee before saving.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', width: '100%', maxWidth: '460px' }}>
            <input
              type="number"
              min="0"
              aria-label="Default delivery charge amount"
              placeholder="Amount ₹"
              value={defaultAmount}
              onChange={(e) => setDefaultAmount(e.target.value)}
              className="form-input"
              style={{ width: '110px', backgroundColor: '#FFFFFF', height: '38px' }}
            />
            <button type="button" onClick={applyDefaultToZero} className="btn btn-secondary btn-sm">
              Apply to ₹0
            </button>
            <button type="button" onClick={applyDefaultToAllVisible} className="btn btn-secondary btn-sm">
              Apply All
            </button>
          </div>
        </div>
      </div>

      {/* Preview Changes Bar */}
      {changedProducts.length > 0 && (
        <div className="card" style={{ padding: '14px 16px', marginBottom: '16px', backgroundColor: '#0A0B0E', color: '#FFFFFF', borderRadius: '12px', border: '1px solid rgba(245, 166, 35, 0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
            <strong style={{ color: '#F5A623', fontSize: '0.92rem' }}>
              Preview Before Saving ({changedProducts.length} updated)
            </strong>
            <button type="button" onClick={handleSaveChanges} disabled={saving} className="kbm-gold-btn" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
              {saving ? 'Saving...' : 'Confirm & Save'}
            </button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {changedProducts.map(({ product, saved, next }) => (
              <span
                key={product._id}
                style={{
                  fontSize: '0.76rem',
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  color: '#E5E7EB'
                }}
              >
                {product.name}: <span style={{ color: '#9CA3AF' }}>₹{saved}</span> → <strong style={{ color: '#F5A623' }}>₹{next}</strong>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search & Horizontally Scrollable Category Filter */}
      <div className="kbm-filter-card">
        <div className="kbm-search-box" style={{ marginBottom: '12px' }}>
          <Search size={17} className="kbm-search-icon" />
          <input
            type="text"
            aria-label="Search products for delivery charges"
            placeholder="Search product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input kbm-search-input"
          />
        </div>

        <div className="kbm-pills-row">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`kbm-pill-btn ${categoryFilter === 'ALL' ? 'active' : ''}`}
          >
            All ({products.length})
          </button>
          {BIKE_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`kbm-pill-btn ${categoryFilter === cat ? 'active' : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Product Delivery Cards */}
      {loading ? (
        <div className="kbm-empty-card">Loading products...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="kbm-empty-card">No products found.</div>
      ) : (
        <div className="kbm-list-stack">
          {filteredProducts.map((p) => {
            const savedVal = Math.max(0, Number(p.deliveryCharges) || 0);
            const draftVal = draftCharges[p._id] !== undefined ? draftCharges[p._id] : savedVal;
            const isDirty = savedVal !== draftVal;

            return (
              <article
                key={p._id}
                className="kbm-row-card"
                style={{ backgroundColor: isDirty ? '#FFFBEB' : '#FFFFFF', borderColor: isDirty ? '#F5A623' : '#E5E7EB' }}
              >
                <div className="kbm-row-main" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={p.images?.[0] || '/images/products/image-unavailable.svg'}
                    alt={p.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/products/image-unavailable.svg';
                    }}
                    style={{
                      width: '54px',
                      height: '54px',
                      objectFit: 'contain',
                      backgroundColor: '#F3F4F6',
                      borderRadius: '8px',
                      border: '1px solid #E5E7EB',
                      padding: '3px',
                      flexShrink: 0
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', color: '#111827', fontSize: '0.94rem', wordBreak: 'break-word' }}>
                      {p.name}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 10px', marginTop: '4px', fontSize: '0.8rem' }}>
                      <span className="badge badge-neutral">{p.bikeCategory || p.categoryName}</span>
                      <span style={{ color: '#4B5563', fontWeight: 700 }}>
                        Price: ₹{Number(p.withoutFittingPrice || 0).toLocaleString('en-IN')}
                      </span>
                      <span className={`badge ${savedVal === 0 ? 'badge-success' : 'badge-warning'}`}>
                        Saved: {savedVal === 0 ? 'Free' : `₹${savedVal.toLocaleString('en-IN')}`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="kbm-row-actions" style={{ justifyContent: 'space-between' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#374151', whiteSpace: 'nowrap' }}>
                    Delivery ₹
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label={`Delivery charge for ${p.name}`}
                      value={draftVal}
                      onChange={(e) => handleChargeInput(p._id, e.target.value)}
                      className="form-input"
                      style={{
                        width: '100px',
                        height: '38px',
                        fontWeight: 800,
                        color: Number(draftVal) > 0 ? '#D97706' : '#059669'
                      }}
                    />
                    {isDirty && (
                      <span className="badge badge-warning" style={{ fontSize: '0.72rem' }}>
                        UNSAVED
                      </span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminDeliveryChargesPage;
