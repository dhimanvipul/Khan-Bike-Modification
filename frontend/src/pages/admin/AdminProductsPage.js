import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  ShieldCheck,
  Sparkles,
  Image as ImageIcon,
  RefreshCw,
  Check,
  Layers,
  Truck
} from 'lucide-react';
import api from '../../services/api';
import ImageUploadField from '../../components/admin/ImageUploadField';
import MoreImagesField from '../../components/admin/MoreImagesField';

const BIKE_CATEGORIES = [
  'Bullet',
  'Splendor',
  'HF Deluxe',
  'CD Deluxe',
  'Platina',
  'Pulsar',
  'Additional Accessories'
];

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusNotice, setStatusNotice] = useState('');

  // Edit / Add Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Image Manager Modal State
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalProduct, setImageModalProduct] = useState(null);
  const [imageModalSaving, setImageModalSaving] = useState(false);
  const [imageModalSuccess, setImageModalSuccess] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    bikeCategory: 'Bullet',
    compareAtPrice: 0,
    priceUnconfigured: false,
    is304Steel: false,
    hasRustingGuarantee: false,
    images: ['/images/products/image-unavailable.svg'],
    compatibleBrands: ['Universal'],
    compatibleModels: ['All Models'],
    withoutFittingPrice: 0,
    withFittingPrice: 0,
    deliveryCharges: 0,
    fittingAvailable: true,
    fittingNotes: 'Fitted at Khan Bike Modification workshop by expert technicians.',
    stock: 10,
    lowStockThreshold: 3,
    isFeatured: false,
    isActive: true
  });

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products/admin/all'),
        api.get('/categories')
      ]);

      if (prodRes.success) setProducts(prodRes.products || []);
      if (catRes.success) setCategories(catRes.categories || []);
    } catch (err) {
      console.error('Failed to load products/categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category: categories.length > 0 ? categories[0]._id : '',
      bikeCategory: 'Bullet',
      compareAtPrice: 0,
      priceUnconfigured: false,
      is304Steel: true,
      hasRustingGuarantee: true,
      images: ['/images/products/image-unavailable.svg'],
      compatibleBrands: ['Royal Enfield'],
      compatibleModels: ['Bullet 350'],
      withoutFittingPrice: 1500,
      withFittingPrice: 0,
      deliveryCharges: 0,
      fittingAvailable: true,
      fittingNotes: 'Fitted at Khan Bike Modification workshop by expert technicians.',
      stock: 10,
      lowStockThreshold: 3,
      isFeatured: false,
      isActive: true
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name || '',
      description: p.description || '',
      category: p.category?._id || p.category || (categories[0]?._id || ''),
      bikeCategory: p.bikeCategory || 'Bullet',
      compareAtPrice: p.compareAtPrice || 0,
      priceUnconfigured: Boolean(p.priceUnconfigured),
      is304Steel: Boolean(p.is304Steel),
      hasRustingGuarantee: Boolean(p.hasRustingGuarantee),
      images: p.images && p.images.length > 0 ? p.images : ['/images/products/image-unavailable.svg'],
      compatibleBrands: p.compatibleBrands || ['Universal'],
      compatibleModels: p.compatibleModels || ['All Models'],
      withoutFittingPrice: p.withoutFittingPrice || 0,
      withFittingPrice: p.withFittingPrice || 0,
      deliveryCharges: p.deliveryCharges !== undefined && p.deliveryCharges !== null ? p.deliveryCharges : 0,
      fittingAvailable: p.fittingAvailable !== false,
      fittingNotes: p.fittingNotes || '',
      stock: p.stock !== undefined ? p.stock : 10,
      lowStockThreshold: p.lowStockThreshold || 3,
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  // Phase 5: Image Manager Modal Handlers
  const openImageModal = (p) => {
    setImageModalProduct({
      ...p,
      images: p.images && p.images.length > 0 ? [...p.images] : ['/images/products/image-unavailable.svg']
    });
    setImageModalSuccess(false);
    setImageModalOpen(true);
  };

  const handleSaveImagesOnly = async () => {
    if (!imageModalProduct || imageUploading) return;
    const cleanImages = (imageModalProduct.images || [])
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter(Boolean);
    const payloadImages =
      cleanImages.length > 0 ? cleanImages : ['/images/products/image-unavailable.svg'];

    setImageModalSaving(true);
    try {
      const res = await api.patch(`/products/${imageModalProduct._id}/images`, {
        images: payloadImages
      });

      if (res.success) {
        const savedImages = res.product?.images || payloadImages;
        setImageModalSuccess(true);
        setImageModalProduct((prev) => (prev ? { ...prev, images: savedImages } : prev));
        // Update local state from saved DB record
        setProducts((prev) =>
          prev.map((p) =>
            p._id === imageModalProduct._id ? { ...p, images: savedImages } : p
          )
        );
        setTimeout(() => {
          setImageModalOpen(false);
          setImageModalSuccess(false);
        }, 1200);
      } else {
        alert(res.message || 'Failed to update images');
      }
    } catch (err) {
      alert(err.message || 'Error updating images');
    } finally {
      setImageModalSaving(false);
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const nextActive = !product.isActive;
      const res = await api.put(`/products/${product._id}`, { isActive: nextActive });
      if (res.success) {
        setProducts((prev) =>
          prev.map((item) => (item._id === product._id ? { ...item, isActive: nextActive } : item))
        );
        setStatusNotice(`"${product.name}" is now ${nextActive ? 'Active (Visible on Store)' : 'Inactive (Hidden from Store)'}.`);
        setTimeout(() => setStatusNotice(''), 3000);
      }
    } catch (err) {
      alert(err.message || 'Failed to update product visibility');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (imageUploading) {
      setErrorMsg('Please wait for the image upload to complete before saving.');
      return;
    }
    setErrorMsg('');

    const cleanImages = (formData.images || [])
      .map((u) => (typeof u === 'string' ? u.trim() : ''))
      .filter(Boolean);

    try {
      const payload = {
        ...formData,
        images: cleanImages.length > 0 ? cleanImages : ['/images/products/image-unavailable.svg'],
        withoutFittingPrice: Number(formData.withoutFittingPrice) || 0,
        withFittingPrice: Number(formData.withFittingPrice) || 0,
        deliveryCharges: Math.max(0, Number(formData.deliveryCharges) || 0),
        compareAtPrice: Number(formData.compareAtPrice) || 0,
        priceUnconfigured: Boolean(formData.priceUnconfigured),
        is304Steel: Boolean(formData.is304Steel),
        hasRustingGuarantee: Boolean(formData.hasRustingGuarantee),
        stock: Number(formData.stock),
        lowStockThreshold: Number(formData.lowStockThreshold)
      };

      if (editingProduct) {
        const res = await api.put(`/products/${editingProduct._id}`, payload);
        if (res.success) {
          setModalOpen(false);
          fetchInitialData();
        } else {
          setErrorMsg(res.message || 'Failed to update product');
        }
      } else {
        const res = await api.post('/products', payload);
        if (res.success) {
          setModalOpen(false);
          fetchInitialData();
        } else {
          setErrorMsg(res.message || 'Failed to create product');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const res = await api.delete(`/products/${id}`);
      if (res.success) {
        setDeleteConfirmId(null);
        fetchInitialData();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete product');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.bikeCategory?.toLowerCase().includes(search.toLowerCase()) ||
      p.categoryName?.toLowerCase().includes(search.toLowerCase()) ||
      p.compatibleBrands?.some((b) => b.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory =
      categoryFilter === 'ALL' || p.bikeCategory === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-ap-header">
        <div className="kbm-ap-title-block">
          <h1 className="kbm-ap-title">Products Management</h1>
          <p className="kbm-ap-subtitle">
            Manage accessories, prices, delivery charges, stock, and product photos.
          </p>
        </div>

        <div className="kbm-ap-top-actions">
          <button
            type="button"
            onClick={openCreateModal}
            className="btn btn-primary kbm-ap-add-btn"
          >
            <Plus size={18} /> Add New Product
          </button>

          <div className="kbm-ap-secondary-links">
            <Link
              to="/admin/delivery-charges"
              className="btn btn-secondary btn-sm kbm-ap-sec-link"
            >
              <Truck size={15} /> Delivery Charges
            </Link>
            <Link
              to="/admin/categories"
              className="btn btn-secondary btn-sm kbm-ap-sec-link"
            >
              <Layers size={15} /> Categories
            </Link>
          </div>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          style={{
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '16px',
            fontSize: '0.9rem',
            fontWeight: 600
          }}
        >
          {statusNotice}
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="card kbm-ap-filter-card">
        <div className="kbm-ap-search-wrap">
          <Search size={17} color="#6B7280" className="kbm-ap-search-icon" />
          <input
            id="admin-product-search"
            name="adminProductSearch"
            type="text"
            aria-label="Search products"
            placeholder="Search products by name, category, or bike..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input kbm-ap-search-input"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              title="Clear search"
              className="kbm-ap-search-clear"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="kbm-ap-filters-scroll" role="tablist" aria-label="Filter products by bike category">
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === 'ALL'}
            onClick={() => setCategoryFilter('ALL')}
            className={`kbm-ap-filter-pill ${categoryFilter === 'ALL' ? 'active' : ''}`}
          >
            All ({products.length})
          </button>
          {BIKE_CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.bikeCategory === cat).length;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat}
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`kbm-ap-filter-pill ${categoryFilter === cat ? 'active' : ''}`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Cards List */}
      {loading ? (
        <div className="card" style={{ padding: '48px 20px', textAlign: 'center', color: '#6B7280' }}>
          Loading product catalogue...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="card" style={{ padding: '48px 20px', textAlign: 'center', color: '#6B7280' }}>
          No products found matching your search.
        </div>
      ) : (
        <div className="kbm-ap-list">
          {filteredProducts.map((p) => {
            const isLow = p.stock <= (p.lowStockThreshold || 3);
            const hasDiscount =
              !p.priceUnconfigured && p.compareAtPrice && p.compareAtPrice > p.withoutFittingPrice;
            const galleryCount = p.images ? p.images.length : 0;
            const deliveryFee = Number(p.deliveryCharges || 0);
            const isDeleting = deleteConfirmId === p._id;

            return (
              <article key={p._id} className={`kbm-ap-card ${p.isActive ? '' : 'is-inactive'}`}>
                <div className="kbm-ap-main">
                  {/* Product Thumbnail */}
                  <button
                    type="button"
                    onClick={() => openImageModal(p)}
                    title={`Manage photos for ${p.name}`}
                    aria-label={`Manage photos for ${p.name}`}
                    className="kbm-ap-thumb"
                  >
                    <img
                      src={p.images?.[0] || '/images/products/image-unavailable.svg'}
                      alt={p.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/products/image-unavailable.svg';
                      }}
                    />
                    {galleryCount > 1 && (
                      <span className="kbm-ap-gallery-count">+{galleryCount - 1}</span>
                    )}
                  </button>

                  {/* Product Information */}
                  <div className="kbm-ap-info">
                    <div className="kbm-ap-title-row">
                      <h2 className="kbm-ap-name">{p.name}</h2>
                    </div>

                    <div className="kbm-ap-cat-price-row">
                      <span className="kbm-ap-category-badge">
                        {p.bikeCategory || p.categoryName || 'General'}
                      </span>

                      <div className="kbm-ap-price-block">
                        <span className="kbm-ap-meta-label">Price:</span>{' '}
                        {p.priceUnconfigured ? (
                          <span className="kbm-ap-enquire-text">Enquire on WhatsApp</span>
                        ) : (
                          <>
                            <span className="kbm-ap-price-val">
                              ₹{Number(p.withoutFittingPrice || 0).toLocaleString('en-IN')}
                            </span>
                            {hasDiscount && (
                              <span className="kbm-ap-mrp">
                                ₹{Number(p.compareAtPrice).toLocaleString('en-IN')}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Delivery, Stock & Mobile Status Row */}
                    <div className="kbm-ap-secondary-row">
                      <div className="kbm-ap-meta-pills">
                        <span className={`kbm-ap-info-chip ${deliveryFee > 0 ? 'delivery-paid' : 'delivery-free'}`}>
                          Delivery: {deliveryFee > 0 ? `₹${deliveryFee.toLocaleString('en-IN')}` : 'Free'}
                        </span>

                        <span className={`kbm-ap-info-chip ${isLow ? 'stock-low' : 'stock-ok'}`}>
                          Stock: {p.stock ?? 0}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        title={p.isActive ? 'Active — click to mark Inactive' : 'Inactive — click to mark Active'}
                        aria-label={`${p.name} status is ${p.isActive ? 'Active' : 'Inactive'}. Click to toggle.`}
                        className={`kbm-ap-status-btn mobile-only ${p.isActive ? 'active' : 'inactive'}`}
                      >
                        {p.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Desktop Right / Mobile Bottom Action Area */}
                <div className="kbm-ap-right">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(p)}
                    title={p.isActive ? 'Active — click to mark Inactive' : 'Inactive — click to mark Active'}
                    aria-label={`${p.name} status is ${p.isActive ? 'Active' : 'Inactive'}. Click to toggle.`}
                    className={`kbm-ap-status-btn desktop-only ${p.isActive ? 'active' : 'inactive'}`}
                  >
                    {p.isActive ? 'Active' : 'Inactive'}
                  </button>

                  {isDeleting ? (
                    <div className="kbm-ap-delete-confirm">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p._id)}
                        className="kbm-ap-action-btn confirm-del"
                        aria-label={`Confirm delete ${p.name}`}
                        title="Confirm Delete"
                      >
                        <Check size={15} />
                        <span>Confirm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="kbm-ap-action-btn cancel-del"
                        aria-label="Cancel delete"
                        title="Cancel"
                      >
                        <X size={15} />
                        <span>Cancel</span>
                      </button>
                    </div>
                  ) : (
                    <div className="kbm-ap-actions">
                      <button
                        type="button"
                        onClick={() => openImageModal(p)}
                        className="kbm-ap-action-btn"
                        title={`Photos (${galleryCount})`}
                        aria-label={`Photos for ${p.name}`}
                      >
                        <ImageIcon size={15} />
                        <span>Photos</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="kbm-ap-action-btn edit"
                        title={`Edit ${p.name}`}
                        aria-label={`Edit ${p.name}`}
                      >
                        <Edit2 size={15} />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(p._id)}
                        className="kbm-ap-action-btn delete"
                        title={`Delete ${p.name}`}
                        aria-label={`Delete ${p.name}`}
                      >
                        <Trash2 size={15} />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <style>{`
        .kbm-ap-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .kbm-ap-title-block {
          min-width: 0;
        }
        .kbm-ap-title {
          font-size: 1.85rem;
          font-weight: 800;
          color: #111827;
          margin: 0 0 4px;
          line-height: 1.2;
        }
        .kbm-ap-subtitle {
          color: #6B7280;
          font-size: 0.92rem;
          margin: 0;
        }
        .kbm-ap-top-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .kbm-ap-add-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(135deg, #F5A623 0%, #E87524 100%) !important;
          color: #0A0B0E !important;
          border: none !important;
          font-weight: 800 !important;
          padding: 10px 18px !important;
          border-radius: 10px !important;
          box-shadow: 0 4px 12px rgba(232, 117, 36, 0.25);
        }
        .kbm-ap-secondary-links {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .kbm-ap-sec-link {
          display: inline-flex !important;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }

        .kbm-ap-filter-card {
          padding: 14px 16px !important;
          margin-bottom: 18px !important;
          border-radius: 12px !important;
          border: 1px solid #E5E7EB;
          background: #FFFFFF;
          max-width: 100%;
          overflow: hidden;
        }
        .kbm-ap-search-wrap {
          position: relative;
          width: 100%;
          margin-bottom: 12px;
        }
        .kbm-ap-search-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
        }
        .kbm-ap-search-input {
          width: 100%;
          padding-left: 38px !important;
          padding-right: 36px !important;
          height: 42px;
          border-radius: 9px !important;
        }
        .kbm-ap-search-clear {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          background: #F3F4F6;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #4B5563;
          cursor: pointer;
        }
        .kbm-ap-filters-scroll {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .kbm-ap-filter-pill {
          padding: 7px 13px;
          border-radius: 999px;
          border: 1px solid #E5E7EB;
          background: #F9FAFB;
          color: #374151;
          font-size: 0.82rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          transition: all 0.15s ease;
        }
        .kbm-ap-filter-pill:hover {
          border-color: #F5A623;
          color: #111827;
        }
        .kbm-ap-filter-pill.active {
          background: #0A0B0E;
          color: #F5A623;
          border-color: #0A0B0E;
          font-weight: 700;
        }

        .kbm-ap-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }
        .kbm-ap-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 14px 18px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          max-width: 100%;
          box-sizing: border-box;
        }
        .kbm-ap-card:hover {
          border-color: rgba(245, 166, 35, 0.65);
          box-shadow: 0 4px 14px rgba(10, 11, 14, 0.06);
        }
        .kbm-ap-card.is-inactive {
          background: #FAFAFA;
          opacity: 0.88;
        }
        .kbm-ap-main {
          display: flex;
          align-items: center;
          gap: 16px;
          flex: 1;
          min-width: 0;
        }
        .kbm-ap-thumb {
          position: relative;
          width: 76px;
          height: 76px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid #E5E7EB;
          background: #F3F4F6;
          padding: 4px;
          cursor: pointer;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .kbm-ap-thumb img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .kbm-ap-gallery-count {
          position: absolute;
          bottom: 0;
          right: 0;
          background: rgba(10, 11, 14, 0.88);
          color: #F5A623;
          font-size: 0.68rem;
          font-weight: 800;
          padding: 2px 5px;
          border-radius: 6px 0 0 0;
        }
        .kbm-ap-info {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .kbm-ap-name {
          margin: 0;
          font-size: 1rem;
          font-weight: 800;
          color: #111827;
          line-height: 1.35;
          word-break: break-word;
          overflow-wrap: anywhere;
        }
        .kbm-ap-cat-price-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px 12px;
        }
        .kbm-ap-category-badge {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 6px;
          background: rgba(232, 117, 36, 0.1);
          color: #C2410C;
          font-weight: 700;
          font-size: 0.76rem;
          line-height: 1.3;
        }
        .kbm-ap-price-block {
          display: inline-flex;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 5px;
          font-size: 0.86rem;
        }
        .kbm-ap-meta-label {
          color: #6B7280;
          font-weight: 600;
        }
        .kbm-ap-price-val {
          font-weight: 800;
          color: #111827;
          font-size: 0.96rem;
        }
        .kbm-ap-mrp {
          font-size: 0.78rem;
          color: #9CA3AF;
          text-decoration: line-through;
        }
        .kbm-ap-enquire-text {
          color: #D97706;
          font-weight: 700;
          font-size: 0.84rem;
        }
        .kbm-ap-secondary-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
        }
        .kbm-ap-meta-pills {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }
        .kbm-ap-info-chip {
          font-size: 0.78rem;
          font-weight: 700;
          padding: 3px 9px;
          border-radius: 6px;
          white-space: nowrap;
        }
        .kbm-ap-info-chip.delivery-free {
          background: #ECFDF5;
          color: #047857;
          border: 1px solid #A7F3D0;
        }
        .kbm-ap-info-chip.delivery-paid {
          background: #FFFBEB;
          color: #B45309;
          border: 1px solid #FDE68A;
        }
        .kbm-ap-info-chip.stock-ok {
          background: #F3F4F6;
          color: #374151;
          border: 1px solid #E5E7EB;
        }
        .kbm-ap-info-chip.stock-low {
          background: #FEF2F2;
          color: #B91C1C;
          border: 1px solid #FECACA;
        }

        .kbm-ap-right {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .kbm-ap-status-btn {
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 0.78rem;
          font-weight: 800;
          cursor: pointer;
          border: 1px solid transparent;
          white-space: nowrap;
          transition: all 0.15s ease;
        }
        .kbm-ap-status-btn.active {
          background: #ECFDF5;
          color: #047857;
          border-color: #A7F3D0;
        }
        .kbm-ap-status-btn.inactive {
          background: #F3F4F6;
          color: #4B5563;
          border-color: #D1D5DB;
        }
        .kbm-ap-actions,
        .kbm-ap-delete-confirm {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .kbm-ap-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 38px;
          padding: 0 12px;
          border-radius: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          border: 1px solid #E5E7EB;
          background: #F9FAFB;
          color: #1F2937;
          transition: all 0.15s ease;
          white-space: nowrap;
        }
        .kbm-ap-action-btn:hover {
          background: #0A0B0E;
          color: #F5A623;
          border-color: #0A0B0E;
        }
        .kbm-ap-action-btn.edit:hover {
          background: #FFF7ED;
          color: #C2410C;
          border-color: #FDBA74;
        }
        .kbm-ap-action-btn.delete {
          background: #FEF2F2;
          color: #B91C1C;
          border-color: #FECACA;
        }
        .kbm-ap-action-btn.delete:hover {
          background: #DC2626;
          color: #FFFFFF;
          border-color: #DC2626;
        }
        .kbm-ap-action-btn.confirm-del {
          background: #DC2626;
          color: #FFFFFF;
          border-color: #DC2626;
        }
        .kbm-ap-action-btn.cancel-del {
          background: #F3F4F6;
          color: #374151;
          border-color: #D1D5DB;
        }

        .mobile-only {
          display: none;
        }
        .desktop-only {
          display: inline-flex;
        }

        @media (max-width: 900px) {
          .kbm-ap-card {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            padding: 14px;
          }
          .desktop-only {
            display: none !important;
          }
          .mobile-only {
            display: inline-flex !important;
          }
          .kbm-ap-right {
            width: 100%;
            border-top: 1px solid #F3F4F6;
            padding-top: 10px;
          }
          .kbm-ap-actions,
          .kbm-ap-delete-confirm {
            width: 100%;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }
          .kbm-ap-delete-confirm {
            grid-template-columns: repeat(2, 1fr);
          }
          .kbm-ap-action-btn {
            width: 100%;
            height: 42px;
            padding: 0 8px;
          }
        }

        @media (max-width: 640px) {
          .kbm-ap-header {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
            margin-bottom: 14px;
          }
          .kbm-ap-title {
            font-size: 1.5rem;
          }
          .kbm-ap-top-actions {
            width: 100%;
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }
          .kbm-ap-add-btn {
            width: 100%;
            height: 44px;
          }
          .kbm-ap-secondary-links {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            width: 100%;
          }
          .kbm-ap-sec-link {
            justify-content: center;
            height: 38px;
          }
          .kbm-ap-filter-card {
            padding: 12px !important;
          }
          .kbm-ap-filters-scroll {
            flex-wrap: nowrap;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            padding-bottom: 2px;
          }
          .kbm-ap-filters-scroll::-webkit-scrollbar {
            display: none;
          }
          .kbm-ap-main {
            align-items: flex-start;
            gap: 12px;
          }
          .kbm-ap-thumb {
            width: 64px;
            height: 64px;
          }
          .kbm-ap-name {
            font-size: 0.96rem;
          }
          .kbm-ap-secondary-row {
            margin-top: 2px;
            padding-top: 6px;
            border-top: 1px dashed #F3F4F6;
          }
        }
      `}</style>

      {/* PRODUCT PHOTO GALLERY MANAGER MODAL */}
      {imageModalOpen && imageModalProduct && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel" style={{ maxWidth: '820px' }}>
            {/* Modal Header */}
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#E87524', fontWeight: 700, textTransform: 'uppercase' }}>
                  Product Photos
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827', margin: '2px 0 4px' }}>
                  {imageModalProduct.name}
                </h2>
                <p style={{ color: '#6B7280', fontSize: '0.84rem', margin: 0 }}>
                  Category: <strong>{imageModalProduct.bikeCategory}</strong> • Price: <strong>₹{imageModalProduct.withoutFittingPrice?.toLocaleString('en-IN')}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="kbm-modal-close"
                aria-label="Close photos modal"
              >
                <X size={18} />
              </button>
            </div>

            {imageModalSuccess && (
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#065F46', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={18} />
                <span>Product images updated successfully! Database records preserved.</span>
              </div>
            )}

            {/* Separate Main Image & More Images Controls (Device Upload Only) */}
            <div style={{ marginBottom: '20px' }}>
              <ImageUploadField
                label="Main Product Image (Shown on Shop, Homepage & Product Cards)"
                value={
                  imageModalProduct.images?.[0] === '/images/products/image-unavailable.svg'
                    ? ''
                    : imageModalProduct.images?.[0] || ''
                }
                onChange={(url) => {
                  const nextMain = url || '/images/products/image-unavailable.svg';
                  setImageModalProduct((prev) => {
                    if (!prev) return prev;
                    const currentMore = (prev.images || []).slice(1).filter((img) => img && img !== nextMain);
                    return { ...prev, images: [nextMain, ...currentMore] };
                  });
                }}
                emptyValue=""
                onUploadingChange={setImageUploading}
                placeholderFallback="/images/products/image-unavailable.svg"
                uploadButtonLabel="Upload Main Image"
                replaceButtonLabel="Replace Main Image"
                removeButtonLabel="Reset Main Image"
                helperText="AI-generated or studio primary image displayed on product cards and default product page view."
              />
            </div>

            <MoreImagesField
              images={(imageModalProduct.images || []).slice(1)}
              onUploadingChange={setImageUploading}
              onChange={(nextMore) => {
                setImageModalProduct((prev) => {
                  if (!prev) return prev;
                  const currentMain = prev.images?.[0] || '/images/products/image-unavailable.svg';
                  return {
                    ...prev,
                    images: [currentMain, ...nextMore.filter((img) => img && img !== currentMain)]
                  };
                });
              }}
            />

            {/* Modal Footer */}
            <div className="kbm-modal-footer">
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                className="btn btn-secondary"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSaveImagesOnly}
                disabled={imageModalSaving || imageUploading}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                {imageModalSaving || imageUploading ? <RefreshCw size={16} className="spin" /> : <Check size={16} />}
                {imageUploading ? 'Uploading Image...' : 'Save Photos'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel" style={{ maxWidth: '780px' }}>
            <div className="kbm-modal-header">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827', margin: '0 0 4px' }}>
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p style={{ color: '#6B7280', fontSize: '0.85rem', margin: 0 }}>
                  Set product details, price, delivery charges, stock, and photos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="kbm-modal-close"
                aria-label="Close product form"
              >
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.88rem' }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSaveProduct}>
              {/* Product Name, Bike Model Category & Catalogue Category */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input"
                    placeholder="e.g. Old Model Engine Cover"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Bike Section / Category *</label>
                  <select
                    value={formData.bikeCategory}
                    onChange={(e) => setFormData({ ...formData, bikeCategory: e.target.value })}
                    className="form-select"
                    required
                  >
                    {BIKE_CATEGORIES.map((bike) => (
                      <option key={bike} value={bike}>
                        {bike}
                      </option>
                    ))}
                  </select>
                </div>

                {categories.length > 0 && (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Store Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="form-select"
                      required
                    >
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Compatible Bike Models */}
              <div className="form-group">
                <label className="form-label">Compatible Bike Models (comma-separated)</label>
                <input
                  type="text"
                  value={Array.isArray(formData.compatibleModels) ? formData.compatibleModels.join(', ') : ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      compatibleModels: e.target.value
                        .split(',')
                        .map((m) => m.trim())
                        .filter(Boolean)
                    })
                  }
                  className="form-input"
                  placeholder="e.g. Bullet 350, Classic 350, All Models"
                />
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Description & Fitment Details *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-textarea"
                  placeholder="Describe material, compatibility, and finish..."
                />
              </div>

              {/* Price & Delivery Charges */}
              <div style={{ background: '#FFF9F5', padding: '20px', borderRadius: '12px', border: '1px solid #FED7AA', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Truck size={18} color="var(--primary-accent)" />
                  <strong style={{ fontSize: '0.98rem', color: '#111827' }}>
                    Price &amp; Delivery Charges
                  </strong>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  {/* Selling Price */}
                  <div>
                    <label className="form-label">Product Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.withoutFittingPrice}
                      onChange={(e) => setFormData({ ...formData, withoutFittingPrice: e.target.value })}
                      className="form-input"
                      style={{ fontWeight: 800, color: 'var(--primary-accent)' }}
                    />
                    <span style={{ fontSize: '0.74rem', color: '#6B7280' }}>
                      Price customers pay for this product (free workshop fitting included).
                    </span>
                  </div>

                  {/* Compare At Price (Reference MRP) */}
                  <div>
                    <label className="form-label">Original / MRP Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.compareAtPrice}
                      onChange={(e) => setFormData({ ...formData, compareAtPrice: e.target.value })}
                      className="form-input"
                      placeholder="e.g. 1800"
                    />
                    <span style={{ fontSize: '0.74rem', color: '#6B7280' }}>
                      Optional higher price shown struck-through as savings.
                    </span>
                  </div>

                  {/* Product-Wise Delivery Charges */}
                  <div>
                    <label className="form-label">Delivery Charges (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      value={formData.deliveryCharges}
                      onChange={(e) => setFormData({ ...formData, deliveryCharges: e.target.value })}
                      className="form-input"
                      style={{ fontWeight: 800, color: '#D97706' }}
                    />
                    <span style={{ fontSize: '0.74rem', color: '#6B7280' }}>
                      Added per item at checkout (default ₹0 for Free Delivery).
                    </span>
                  </div>
                </div>
              </div>

              {/* Guarantees & Specifications */}
              <div style={{ background: '#F8FAFC', padding: '16px 20px', borderRadius: '10px', border: '1px solid #E2E8F0', marginBottom: '24px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px' }}>
                  Guarantees & Steel Specifications
                </div>
                <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={formData.is304Steel}
                      onChange={(e) => setFormData({ ...formData, is304Steel: e.target.checked })}
                    />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sparkles size={16} color="var(--primary-accent)" /> 304 Grade Stainless Steel
                    </span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={formData.hasRustingGuarantee}
                      onChange={(e) => setFormData({ ...formData, hasRustingGuarantee: e.target.checked })}
                    />
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <ShieldCheck size={16} color="#16A34A" /> Lifetime Rusting Guarantee
                    </span>
                  </label>
                </div>
              </div>

              {/* Stock */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Current Stock Count</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Low Stock Threshold</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Separate Main Product Image & More Images Controls (Device Upload Only) */}
              <ImageUploadField
                label="Main Product Image (AI / Primary Card Image)"
                value={
                  formData.images?.[0] === '/images/products/image-unavailable.svg'
                    ? ''
                    : formData.images?.[0] || ''
                }
                onChange={(url) => {
                  const nextMain = url || '/images/products/image-unavailable.svg';
                  setFormData((prev) => {
                    const moreImgs = (prev.images || []).slice(1).filter((img) => img && img !== nextMain);
                    return { ...prev, images: [nextMain, ...moreImgs] };
                  });
                }}
                emptyValue=""
                onUploadingChange={setImageUploading}
                placeholderFallback="/images/products/image-unavailable.svg"
                uploadButtonLabel="Upload Main Image"
                replaceButtonLabel="Replace Main Image"
                removeButtonLabel="Reset Main Image"
                helperText="Primary image displayed on Shop cards, categories, homepage, and default Product Details view (JPG, JPEG, PNG, or WebP)."
              />

              <MoreImagesField
                images={(formData.images || []).slice(1)}
                onUploadingChange={setImageUploading}
                onChange={(nextMore) => {
                  setFormData((prev) => {
                    const currentMain = prev.images?.[0] || '/images/products/image-unavailable.svg';
                    return {
                      ...prev,
                      images: [currentMain, ...nextMore.filter((img) => img && img !== currentMain)]
                    };
                  });
                }}
              />

              {/* Toggles */}
              <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  />
                  <span>Featured on Homepage</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active in Store</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={imageUploading} className="btn btn-primary">
                  {imageUploading ? 'Uploading Image...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
