import React, { useState, useEffect } from 'react';
import { Trash2, X, Eye, MessageSquare, Check } from 'lucide-react';
import api from '../../services/api';

const AdminEnquiriesPage = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await api.get(`/enquiries/admin/all?${params.toString()}`);
      if (res.success) {
        setEnquiries(res.enquiries || []);
      }
    } catch (err) {
      console.error('Failed to load enquiries', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.put(`/enquiries/${id}/status`, { status });
      if (res.success) {
        fetchEnquiries();
        if (selectedEnquiry && selectedEnquiry._id === id) {
          setSelectedEnquiry(res.enquiry);
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to update enquiry status');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/enquiries/${id}`);
      if (res.success) {
        setConfirmDeleteId(null);
        setSelectedEnquiry(null);
        fetchEnquiries();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete enquiry');
    }
  };

  return (
    <div className="kbm-admin-page">
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Customer Enquiries</h1>
          <p className="kbm-admin-subtitle">
            View and reply to messages submitted through your Contact page.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <select
            aria-label="Filter enquiries by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select kbm-filter-select"
          >
            <option value="all">All Enquiries</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="kbm-empty-card">Loading enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="kbm-empty-card">No customer enquiries found.</div>
      ) : (
        <div className="kbm-list-stack">
          {enquiries.map((enq) => (
            <article key={enq._id} className="kbm-row-card">
              <div className="kbm-row-main">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                  <strong style={{ color: '#111827', fontSize: '0.96rem' }}>{enq.name}</strong>
                  <span className={`badge ${enq.status === 'new' ? 'badge-warning' : enq.status === 'in_progress' ? 'badge-success' : 'badge-neutral'}`} style={{ fontSize: '0.72rem' }}>
                    {enq.status === 'in_progress' ? 'In Progress' : enq.status === 'resolved' ? 'Resolved' : 'New'}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', color: '#E87524', fontWeight: 700, marginBottom: '3px' }}>
                  {enq.subject}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                  {enq.mobile} {enq.bikeModel ? `• ${enq.bikeModel}` : ''} •{' '}
                  {new Date(enq.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </div>
              </div>

              <div className="kbm-row-actions">
                {confirmDeleteId === enq._id ? (
                  <>
                    <button type="button" onClick={() => handleDelete(enq._id)} className="btn btn-danger btn-sm">
                      <Check size={14} /> Confirm
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(null)} className="btn btn-secondary btn-sm">
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setSelectedEnquiry(enq)} className="btn btn-primary btn-sm">
                      <Eye size={14} /> View Message
                    </button>
                    <button type="button" onClick={() => setConfirmDeleteId(enq._id)} className="btn btn-danger btn-sm" aria-label={`Delete enquiry from ${enq.name}`}>
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* View Enquiry Modal */}
      {selectedEnquiry && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel sm">
            <div className="kbm-modal-header">
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, margin: 0, color: '#111827' }}>Enquiry Details</h2>
              <button type="button" onClick={() => setSelectedEnquiry(null)} className="kbm-modal-close" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <div className="kbm-info-box" style={{ marginBottom: '14px' }}>
              <div className="kbm-modal-grid">
                <div>
                  <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>Customer</span>
                  <div style={{ fontWeight: 700, color: '#111827' }}>{selectedEnquiry.name}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>Mobile</span>
                  <div style={{ fontWeight: 700, color: '#E87524' }}>{selectedEnquiry.mobile}</div>
                </div>
              </div>
              {selectedEnquiry.bikeModel && (
                <div style={{ marginTop: '8px', fontSize: '0.84rem', color: '#4B5563' }}>
                  Bike Model: <strong>{selectedEnquiry.bikeModel}</strong>
                </div>
              )}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <strong style={{ display: 'block', marginBottom: '6px', color: '#111827' }}>{selectedEnquiry.subject}</strong>
              <div className="kbm-info-box" style={{ fontSize: '0.9rem', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                {selectedEnquiry.message}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleStatusChange(selectedEnquiry._id, 'in_progress')}
                className="btn btn-secondary btn-sm"
                style={{ flex: '1 1 120px', minHeight: '40px' }}
              >
                Mark In Progress
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange(selectedEnquiry._id, 'resolved')}
                className="btn btn-primary btn-sm"
                style={{ flex: '1 1 120px', minHeight: '40px' }}
              >
                Mark Resolved
              </button>
              {selectedEnquiry.mobile && (
                <a
                  href={`https://wa.me/${selectedEnquiry.mobile.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Hi ${selectedEnquiry.name}, thank you for contacting Khan Bike Modification regarding: "${selectedEnquiry.subject}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                  style={{ backgroundColor: '#25D366', color: '#FFFFFF', fontWeight: 700, flex: '1 1 140px', minHeight: '40px' }}
                >
                  <MessageSquare size={14} /> Reply on WhatsApp
                </a>
              )}
            </div>

            <div className="kbm-modal-footer">
              <button type="button" onClick={() => setSelectedEnquiry(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEnquiriesPage;
