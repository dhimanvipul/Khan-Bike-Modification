import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  RefreshCw,
  CheckCircle,
  MessageSquare,
  QrCode,
  AlertCircle,
  Eye,
  X,
  Search,
  XCircle
} from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import StatusBadge from '../../components/common/StatusBadge';
import { formatPaymentMethodLabel } from '../../utils/orderStatus';

const AdminPaymentsPage = () => {
  const { siteContent } = useSite();
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, paid: 0, rejected: 0 });
  const [statusFilter, setStatusFilter] = useState('pending');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  // Verification & Order Detail modal state
  const [viewingOrder, setViewingOrder] = useState(null);
  const [verifyingOrder, setVerifyingOrder] = useState(null);
  const [verifyAction, setVerifyAction] = useState('approve');
  const [transactionRef, setTransactionRef] = useState('');
  const [verifyNote, setVerifyNote] = useState('');
  const [newOrderStatus, setNewOrderStatus] = useState('');
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('status', statusFilter);
      if (orderStatusFilter !== 'all') params.append('orderStatus', orderStatusFilter);
      if (debouncedSearch) params.append('search', debouncedSearch);

      const [payRes, ordRes] = await Promise.all([
        api.get('/payments/admin/all'),
        api.get(`/payments/admin/whatsapp-orders?${params.toString()}`)
      ]);
      if (payRes.success) {
        setPayments(payRes.payments || []);
      }
      if (ordRes.success) {
        setOrders(ordRes.orders || []);
        setCounts(ordRes.counts || { pending: 0, paid: 0, rejected: 0 });
      }
    } catch (err) {
      console.error('Failed to load payment records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, orderStatusFilter, debouncedSearch]);

  const handleOpenViewModal = (ord) => {
    setViewingOrder(ord);
    setNewOrderStatus(ord.orderStatus || 'pending');
  };

  const handleSaveOrderStatus = async () => {
    if (!viewingOrder || !newOrderStatus) return;
    setUpdatingOrderStatus(true);
    try {
      const res = await api.put(`/orders/${viewingOrder._id}/status`, {
        orderStatus: newOrderStatus
      });
      if (res.success && res.order) {
        setViewingOrder(res.order);
        setFeedback({ type: 'success', text: `Order #${res.order.orderNumber} updated.` });
        await fetchData();
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to update order status' });
    } finally {
      setUpdatingOrderStatus(false);
    }
  };

  const openVerifyModal = (order, action) => {
    setVerifyingOrder(order);
    setVerifyAction(action);
    setTransactionRef(order.paymentDetails?.upiTransactionRef || '');
    setVerifyNote('');
    setFeedback({ type: '', text: '' });
  };

  const handleConfirmVerification = async (e) => {
    e.preventDefault();
    if (!verifyingOrder) return;

    setSubmitting(true);
    setFeedback({ type: '', text: '' });

    try {
      const res = await api.post('/payments/admin/verify-whatsapp', {
        orderId: verifyingOrder._id,
        action: verifyAction,
        transactionRef,
        note: verifyNote
      });

      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
        setVerifyingOrder(null);
        await fetchData();
      } else {
        setFeedback({ type: 'error', text: res.message || 'Verification failed' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Verification error' });
    } finally {
      setSubmitting(false);
    }
  };

  const totalSuccessful = payments.filter((p) => p.paymentStatus === 'successful');
  const totalAmount = totalSuccessful.reduce((sum, p) => sum + (p.amount || 0), 0);
  const waPhone = siteContent?.whatsappSettings?.phoneNumber || siteContent?.contact?.whatsappNumber || '';

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Payment Verification</h1>
          <p className="kbm-admin-subtitle">
            Approve or reject WhatsApp / UPI customer payments for placed orders.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <Link to="/admin/whatsapp-automation" className="btn btn-secondary btn-sm">
            <QrCode size={14} /> WhatsApp QR
          </Link>
          <button type="button" onClick={fetchData} className="btn btn-secondary btn-sm">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* WhatsApp & QR Setup Notice */}
      <div
        style={{
          marginBottom: '18px',
          padding: '14px 16px',
          borderRadius: '12px',
          backgroundColor: '#0A0B0E',
          color: '#FFFFFF',
          border: '1px solid rgba(245, 166, 35, 0.35)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <QrCode size={20} color="#F5A623" />
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#F5A623' }}>
              WhatsApp Payment Number
            </div>
            <div style={{ fontSize: '0.82rem', color: '#CBD5E1' }}>
              {waPhone ? `+${waPhone}` : 'Not set'}
            </div>
          </div>
        </div>
        <Link
          to="/admin/whatsapp-automation"
          className="kbm-gold-btn"
          style={{ padding: '8px 14px', fontSize: '0.82rem', textDecoration: 'none' }}
        >
          Manage WhatsApp QR
        </Link>
      </div>

      {feedback.text && (
        <div className={feedback.type === 'success' ? 'kbm-alert-success' : 'kbm-alert-error'}>
          {feedback.type === 'success' ? <CheckCircle size={17} /> : <AlertCircle size={17} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 3 Simple Payment Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginBottom: '18px' }}>
        <div className="card" style={{ borderLeft: '4px solid #D97706', padding: '14px 16px', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.76rem', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>Pending</span>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 800, color: '#D97706', margin: '4px 0' }}>
            {counts.pending}
          </div>
          <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>Awaiting approval</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #059669', padding: '14px 16px', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.76rem', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>Paid</span>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 800, color: '#059669', margin: '4px 0' }}>
            {counts.paid}
          </div>
          <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>₹{totalAmount.toLocaleString('en-IN')} verified</span>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #DC2626', padding: '14px 16px', borderRadius: '12px' }}>
          <span style={{ fontSize: '0.76rem', color: '#6B7280', fontWeight: 700, textTransform: 'uppercase' }}>Rejected</span>
          <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 800, color: '#DC2626', margin: '4px 0' }}>
            {counts.rejected}
          </div>
          <span style={{ fontSize: '0.76rem', color: '#6B7280' }}>Unmatched / rejected</span>
        </div>
      </div>

      {/* Filters & Queue */}
      <div className="kbm-filter-card">
        <div className="kbm-pills-row" style={{ marginBottom: '12px' }}>
          {[
            { key: 'pending', label: `Pending (${counts.pending})` },
            { key: 'paid', label: `Paid (${counts.paid})` },
            { key: 'rejected', label: `Rejected (${counts.rejected})` },
            { key: 'all', label: 'All' }
          ].map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`kbm-pill-btn ${statusFilter === tab.key ? 'active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="kbm-filter-controls">
          <div className="kbm-search-box">
            <Search size={17} className="kbm-search-icon" />
            <input
              type="text"
              aria-label="Search payments by order ID or phone"
              placeholder="Search by Order ID or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input kbm-search-input"
            />
          </div>

          <select
            aria-label="Filter by order status"
            value={orderStatusFilter}
            onChange={(e) => setOrderStatusFilter(e.target.value)}
            className="form-select kbm-filter-select"
          >
            <option value="all">All Order Statuses</option>
            <option value="pending">Order: Pending</option>
            <option value="confirmed">Order: Confirmed</option>
            <option value="processing">Order: Processing</option>
            <option value="ready_for_pickup">Order: Ready for Pickup</option>
            <option value="shipped">Order: Shipped</option>
            <option value="delivered">Order: Delivered</option>
            <option value="cancelled">Order: Cancelled</option>
          </select>
        </div>
      </div>

      {/* Payment Orders Card List */}
      {loading ? (
        <div className="kbm-empty-card">Loading orders for payment verification...</div>
      ) : orders.length === 0 ? (
        <div className="kbm-empty-card">No {statusFilter !== 'all' ? statusFilter : ''} orders found.</div>
      ) : (
        <div className="kbm-list-stack" style={{ marginBottom: '22px' }}>
          {orders.map((ord) => {
            const customerWa = String(ord.customer?.mobile || '').replace(/[^0-9]/g, '');
            const customerWaFormatted = customerWa.length === 10 ? `91${customerWa}` : customerWa;
            const waChatUrl = `https://wa.me/${customerWaFormatted}?text=${encodeURIComponent(
              `Hi ${ord.customer?.name}, regarding your Khan Bike Modification Order #${ord.orderNumber} (Total: ₹${ord.finalTotal}).`
            )}`;

            return (
              <article key={ord._id} className="kbm-row-card">
                <div className="kbm-row-main">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                    <strong style={{ color: '#E87524', fontFamily: 'monospace', fontSize: '0.96rem' }}>
                      {ord.orderNumber}
                    </strong>
                    <strong style={{ fontSize: '1.05rem', color: '#111827', fontWeight: 800 }}>
                      ₹{Number(ord.finalTotal || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>

                  <div style={{ fontWeight: 700, color: '#111827', marginBottom: '6px' }}>
                    {ord.customer?.name || 'Customer'}{' '}
                    <span style={{ fontWeight: 500, color: '#6B7280', fontSize: '0.84rem' }}>
                      {ord.customer?.mobile}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <StatusBadge type="payment" status={ord.paymentStatus} prefix="Payment: " />
                    <StatusBadge type="order" status={ord.orderStatus} prefix="Order: " showIcon />
                    {ord.paymentDetails?.screenshotUrl && (
                      <span style={{ fontSize: '0.76rem', color: '#047857', fontWeight: 700 }}>
                        Screenshot Attached
                      </span>
                    )}
                  </div>
                </div>

                <div className="kbm-row-actions">
                  <button
                    type="button"
                    onClick={() => handleOpenViewModal(ord)}
                    className="btn btn-secondary btn-sm"
                  >
                    <Eye size={14} /> View
                  </button>

                  {ord.paymentStatus !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => openVerifyModal(ord, 'approve')}
                      className="btn btn-sm"
                      style={{ backgroundColor: '#059669', color: '#FFFFFF', fontWeight: 700 }}
                    >
                      <CheckCircle size={14} /> Approve
                    </button>
                  )}

                  {ord.paymentStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => openVerifyModal(ord, 'reject')}
                      className="btn btn-danger btn-sm"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  )}

                  {customerWaFormatted && (
                    <a
                      href={waChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                      aria-label={`Message ${ord.customer?.name} on WhatsApp`}
                      title="WhatsApp Customer"
                      style={{ color: '#059669' }}
                    >
                      <MessageSquare size={14} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Compact Collapsible Payment History */}
      <div className="card" style={{ padding: '14px 16px', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <strong style={{ fontSize: '0.96rem', color: '#111827' }}>
            Payment History ({payments.length})
          </strong>
          <button type="button" onClick={() => setShowHistory((prev) => !prev)} className="btn btn-secondary btn-sm">
            {showHistory ? 'Hide History' : 'Show History'}
          </button>
        </div>

        {showHistory && (
          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {payments.length === 0 ? (
              <p style={{ color: '#6B7280', fontSize: '0.88rem', margin: 0 }}>No payment records yet.</p>
            ) : (
              payments.map((p) => (
                <div key={p._id} className="kbm-info-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <strong style={{ fontFamily: 'monospace', color: '#111827', fontSize: '0.88rem' }}>{p.orderNumber}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                      {p.gatewayPaymentId ? `UTR: ${p.gatewayPaymentId} • ` : ''}
                      {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ color: '#111827' }}>₹{Number(p.amount || 0).toLocaleString('en-IN')}</strong>
                    <span className={`badge ${p.paymentStatus === 'successful' ? 'badge-success' : p.paymentStatus === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                      {p.paymentStatus}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {viewingOrder && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel">
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#6B7280', fontWeight: 600 }}>Order Details</span>
                <h3 style={{ fontSize: '1.28rem', fontWeight: 800, color: '#E87524', margin: '2px 0 6px' }}>
                  {viewingOrder.orderNumber}
                </h3>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <StatusBadge type="payment" status={viewingOrder.paymentStatus} prefix="Payment: " />
                  <StatusBadge type="order" status={viewingOrder.orderStatus} prefix="Order: " showIcon />
                </div>
              </div>
              <button type="button" onClick={() => setViewingOrder(null)} className="kbm-modal-close" aria-label="Close order details">
                <X size={18} />
              </button>
            </div>

            <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
              <div className="kbm-info-box">
                <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.84rem' }}>Customer</strong>
                <div style={{ fontWeight: 700 }}>{viewingOrder.customer?.name}</div>
                <div style={{ fontSize: '0.84rem', color: '#4B5563' }}>{viewingOrder.customer?.mobile}</div>
              </div>

              <div className="kbm-info-box">
                <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.84rem' }}>Fulfilment</strong>
                <div style={{ fontSize: '0.88rem', textTransform: 'capitalize', fontWeight: 700 }}>{viewingOrder.fulfilmentType}</div>
                {viewingOrder.fulfilmentType === 'delivery' && (
                  <div style={{ fontSize: '0.82rem', color: '#4B5563', marginTop: '3px' }}>
                    {viewingOrder.shippingAddress?.street}, {viewingOrder.shippingAddress?.city} - {viewingOrder.shippingAddress?.pincode}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
              {(viewingOrder.items || []).map((item, idx) => (
                <div key={idx} className="kbm-info-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.88rem' }}>{item.name}</strong>
                    <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                      ₹{item.unitPrice?.toLocaleString('en-IN')} × {item.quantity}
                    </span>
                  </div>
                  <strong>₹{item.lineTotal?.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <div className="kbm-info-box" style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: '#4B5563', marginBottom: '4px' }}>
                <span>Subtotal</span>
                <span>₹{viewingOrder.subtotal?.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: '#4B5563', marginBottom: '6px' }}>
                <span>Delivery Charges ({formatPaymentMethodLabel(viewingOrder.paymentMethod)})</span>
                <span>₹{(viewingOrder.deliveryCharges || 0).toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.06rem', color: '#E87524', borderTop: '1px solid #E5E7EB', paddingTop: '8px' }}>
                <span>Total Payable</span>
                <span>₹{viewingOrder.finalTotal?.toLocaleString('en-IN')}</span>
              </div>

              {viewingOrder.paymentDetails?.screenshotUrl && (
                <div style={{ marginTop: '10px' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '6px' }}>Payment Screenshot:</div>
                  <a href={viewingOrder.paymentDetails.screenshotUrl} target="_blank" rel="noopener noreferrer">
                    <img
                      src={viewingOrder.paymentDetails.screenshotUrl}
                      alt="Customer payment screenshot"
                      style={{ maxWidth: '220px', maxHeight: '160px', borderRadius: '8px', border: '1px solid #D1D5DB', objectFit: 'contain' }}
                    />
                  </a>
                </div>
              )}
            </div>

            <div className="kbm-info-box" style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.86rem' }}>Order Status:</strong>
              <select value={newOrderStatus} onChange={(e) => setNewOrderStatus(e.target.value)} className="form-select" style={{ flex: '1 1 160px' }}>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="ready_for_pickup">Ready for Pickup</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button type="button" disabled={updatingOrderStatus} onClick={handleSaveOrderStatus} className="btn btn-primary btn-sm">
                {updatingOrderStatus ? 'Saving...' : 'Update Status'}
              </button>
            </div>

            <div className="kbm-modal-footer">
              {viewingOrder.paymentStatus !== 'paid' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingOrder;
                    setViewingOrder(null);
                    openVerifyModal(target, 'approve');
                  }}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#059669', color: '#FFFFFF', fontWeight: 700 }}
                >
                  Approve Payment
                </button>
              )}
              {viewingOrder.paymentStatus !== 'rejected' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingOrder;
                    setViewingOrder(null);
                    openVerifyModal(target, 'reject');
                  }}
                  className="btn btn-danger btn-sm"
                >
                  Reject Payment
                </button>
              )}
              <button type="button" onClick={() => setViewingOrder(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verification Confirmation Modal */}
      {verifyingOrder && (
        <div className="kbm-modal-backdrop" style={{ zIndex: 1300 }}>
          <div className="kbm-modal-panel sm">
            <div className="kbm-modal-header">
              <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: 0, color: verifyAction === 'approve' ? '#047857' : '#B91C1C' }}>
                {verifyAction === 'approve' ? 'Approve Payment & Confirm Order' : 'Reject Order Payment'}
              </h3>
              <button type="button" onClick={() => setVerifyingOrder(null)} className="kbm-modal-close" aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#4B5563', marginBottom: '14px' }}>
              Order <strong>#{verifyingOrder.orderNumber}</strong> • {verifyingOrder.customer?.name} •{' '}
              <strong>₹{verifyingOrder.finalTotal?.toLocaleString('en-IN')}</strong>
            </p>

            <form onSubmit={handleConfirmVerification}>
              <div className="form-group">
                <label className="form-label">UPI UTR / Reference Number (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. 431298765432"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Verification Note (Optional)</label>
                <textarea
                  rows={2}
                  placeholder={verifyAction === 'approve' ? 'Verified in WhatsApp' : 'Reason for rejection'}
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                  className="form-textarea"
                />
              </div>

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setVerifyingOrder(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn"
                  style={{
                    backgroundColor: verifyAction === 'approve' ? '#059669' : '#DC2626',
                    color: '#FFFFFF',
                    fontWeight: 700
                  }}
                >
                  {submitting
                    ? 'Saving...'
                    : verifyAction === 'approve'
                    ? 'Confirm Paid'
                    : 'Confirm Reject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPaymentsPage;
