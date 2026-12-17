import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import api from '../../services/api';
import ImageUploadField from '../../components/admin/ImageUploadField';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    isActive: true
  });

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories/all');
      if (res.success) {
        setCategories(res.categories || []);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      image: '',
      isActive: true
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEditModal = (c) => {
    setEditingCategory(c);
    setFormData({
      name: c.name || '',
      description: c.description || '',
      image: c.image || '',
      isActive: c.isActive !== false
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      if (editingCategory) {
        const res = await api.put(`/categories/${editingCategory._id}`, formData);
        if (res.success) {
          setModalOpen(false);
          fetchCategories();
        } else {
          setErrorMsg(res.message || 'Failed to update category');
        }
      } else {
        const res = await api.post('/categories', formData);
        if (res.success) {
          setModalOpen(false);
          fetchCategories();
        } else {
          setErrorMsg(res.message || 'Failed to create category');
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error saving category');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/categories/${id}`);
      if (res.success) {
        setDeleteConfirmId(null);
        fetchCategories();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete category');
    }
  };

  return (
    <div className="kbm-admin-page">
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Product Categories</h1>
          <p className="kbm-admin-subtitle">
            Organize accessories into clean store categories.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <button
            type="button"
            onClick={openCreateModal}
            className="kbm-gold-btn"
            style={{ padding: '10px 16px', fontSize: '0.88rem' }}
          >
            <Plus size={17} /> Add Category
          </button>
        </div>
      </div>

      {loading ? (
        <div className="kbm-empty-card">Loading categories...</div>
      ) : categories.length === 0 ? (
        <div className="kbm-empty-card">No categories defined yet.</div>
      ) : (
        <div className="kbm-list-stack">
          {categories.map((c) => (
            <article key={c._id} className="kbm-row-card">
              <div className="kbm-row-main" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={c.image || '/images/products/image-unavailable.svg'}
                  alt={c.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/products/image-unavailable.svg';
                  }}
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '8px',
                    objectFit: 'contain',
                    backgroundColor: '#F3F4F6',
                    padding: '3px',
                    border: '1px solid #E5E7EB',
                    flexShrink: 0
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '3px' }}>
                    <strong style={{ color: '#111827', fontSize: '0.96rem' }}>{c.name}</strong>
                    <span className={`badge ${c.isActive ? 'badge-success' : 'badge-neutral'}`} style={{ fontSize: '0.72rem' }}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#6B7280', wordBreak: 'break-word' }}>
                    {c.description || 'No description'}
                  </div>
                </div>
              </div>

              <div className="kbm-row-actions">
                {deleteConfirmId === c._id ? (
                  <>
                    <button type="button" onClick={() => handleDelete(c._id)} className="btn btn-danger btn-sm">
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
                      onClick={() => openEditModal(c)}
                      className="btn btn-secondary btn-sm"
                      aria-label={`Edit ${c.name}`}
                      title="Edit Category"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(c._id)}
                      className="btn btn-danger btn-sm"
                      aria-label={`Delete ${c.name}`}
                      title="Delete Category"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {modalOpen && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel sm">
            <div className="kbm-modal-header">
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, margin: 0, color: '#111827' }}>
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="kbm-modal-close" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            {errorMsg && <div className="kbm-alert-error">{errorMsg}</div>}

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                  placeholder="e.g. LED Lights & Indicators"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <ImageUploadField
                label="Category Image"
                value={formData.image}
                onChange={(url) => setFormData({ ...formData, image: url })}
                emptyValue=""
                helperText="Upload category photo directly from your device (JPG, PNG, WebP)."
              />

              <div style={{ marginTop: '10px', marginBottom: '10px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active on Website</span>
                </label>
              </div>

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
