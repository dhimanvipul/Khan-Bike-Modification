import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Clock, Check } from 'lucide-react';
import api from '../../services/api';
import ImageUploadField from '../../components/admin/ImageUploadField';
import { resolveServiceImage, FALLBACK_SERVICE_PLACEHOLDER } from '../../utils/serviceImageHelper';

const AdminServicesPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    price: 300,
    priceNote: 'Starting price, final quote depends on bike model',
    estimatedDuration: '1 - 2 Hours',
    applicableBikeModels: ['Universal / All Bikes'],
    features: ['Zero wire cutting policy', 'OEM coupler installation'],
    isActive: true
  });

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await api.get('/services/all');
      if (res.success) {
        setServices(res.services || []);
      }
    } catch (err) {
      console.error('Failed to load services', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openCreateModal = () => {
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      image: '',
      price: 300,
      priceNote: 'Starting price, final quote depends on bike model',
      estimatedDuration: '1 - 2 Hours',
      applicableBikeModels: ['Universal / All Bikes'],
      features: ['Zero wire cutting policy', 'OEM coupler installation'],
      isActive: true
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingService(s);
    setFormData({
      name: s.name || '',
      description: s.description || '',
      image: resolveServiceImage(s),
      price: s.price !== undefined ? s.price : 300,
      priceNote: s.priceNote || '',
      estimatedDuration: s.estimatedDuration || '1 - 2 Hours',
      applicableBikeModels: s.applicableBikeModels || ['Universal / All Bikes'],
      features: s.features || [],
      isActive: s.isActive !== false
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      const payload = {
        ...formData,
        price: Number(formData.price)
      };

      if (editingService) {
        const res = await api.put(`/services/${editingService._id}`, payload);
        if (res.success) {
          setModalOpen(false);
          fetchServices();
        } else {
          setErrorMsg(res.message || 'Failed to update service');
        }
      } else {
        const res = await api.post('/services', payload);
        if (res.success) {
          setModalOpen(false);
          fetchServices();
        } else {
          setErrorMsg(res.message || 'Failed to create service');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error saving service');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/services/${id}`);
      if (res.success) {
        setDeleteConfirmId(null);
        fetchServices();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete service');
    }
  };

  return (
    <div className="kbm-admin-page">
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Workshop Services</h1>
          <p className="kbm-admin-subtitle">
            Manage modification services, starting charges, and booking availability.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <button
            type="button"
            onClick={openCreateModal}
            className="kbm-gold-btn"
            style={{ padding: '10px 16px', fontSize: '0.88rem' }}
          >
            <Plus size={17} /> Add New Service
          </button>
        </div>
      </div>

      {loading ? (
        <div className="kbm-empty-card">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="kbm-empty-card">No services created yet.</div>
      ) : (
        <div className="kbm-list-stack">
          {services.map((s) => {
            const thumbSrc = resolveServiceImage(s);
            const isFallback = thumbSrc === FALLBACK_SERVICE_PLACEHOLDER;
            return (
            <article key={s._id} className="kbm-row-card">
              <div className="kbm-row-main" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={thumbSrc}
                  alt={s.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = FALLBACK_SERVICE_PLACEHOLDER;
                  }}
                  style={{
                    width: '72px',
                    height: '48px',
                    borderRadius: '8px',
                    objectFit: isFallback ? 'contain' : 'cover',
                    backgroundColor: isFallback ? '#F3F4F6' : '#111418',
                    padding: isFallback ? '3px' : 0,
                    border: '1px solid #E5E7EB',
                    flexShrink: 0
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                    <strong style={{ color: '#111827', fontSize: '0.96rem' }}>{s.name}</strong>
                    <span className={`badge ${s.isActive ? 'badge-success' : 'badge-neutral'}`} style={{ fontSize: '0.72rem' }}>
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 14px', fontSize: '0.84rem' }}>
                    <strong style={{ color: '#E87524' }}>₹{Number(s.price || 0).toLocaleString('en-IN')}</strong>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#4B5563' }}>
                      <Clock size={13} color="#6B7280" /> {s.estimatedDuration}
                    </span>
                  </div>
                </div>
              </div>

              <div className="kbm-row-actions">
                {deleteConfirmId === s._id ? (
                  <>
                    <button type="button" onClick={() => handleDelete(s._id)} className="btn btn-danger btn-sm">
                      <Check size={14} /> Confirm
                    </button>
                    <button type="button" onClick={() => setDeleteConfirmId(null)} className="btn btn-secondary btn-sm">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditModal(s)}
                      className="btn btn-secondary btn-sm"
                      aria-label={`Edit ${s.name}`}
                      title="Edit Service"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(s._id)}
                      className="btn btn-danger btn-sm"
                      aria-label={`Delete ${s.name}`}
                      title="Delete Service"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                )}
              </div>
            </article>
            );
          })}
        </div>
      )}

      {/* Service Modal */}
      {modalOpen && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel">
            <div className="kbm-modal-header">
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, margin: 0, color: '#111827' }}>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="kbm-modal-close" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="kbm-alert-error">{errorMsg}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Service Title *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Starting Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Estimated Duration</label>
                  <input
                    type="text"
                    value={formData.estimatedDuration}
                    onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
                    className="form-input"
                    placeholder="e.g. 1 - 2 Hours"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Price Note</label>
                <input
                  type="text"
                  value={formData.priceNote}
                  onChange={(e) => setFormData({ ...formData, priceNote: e.target.value })}
                  className="form-input"
                  placeholder="e.g. Starting from ₹350"
                />
              </div>

              <ImageUploadField
                label="Service Photo"
                value={formData.image}
                onChange={(url) => setFormData({ ...formData, image: url })}
                emptyValue=""
                helperText="Upload service photo directly from your device."
              />

              <div className="form-group" style={{ marginTop: '12px' }}>
                <label className="form-label">Highlights (comma separated)</label>
                <input
                  type="text"
                  value={formData.features.join(', ')}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      features: e.target.value.split(',').map((f) => f.trim()).filter(Boolean)
                    })
                  }
                  className="form-input"
                />
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active for Booking</span>
                </label>
              </div>

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingService ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminServicesPage;
