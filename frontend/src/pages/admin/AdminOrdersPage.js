import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Eye,
  X,
  CheckCircle,
  XCircle,
  MessageSquare,
  CreditCard
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';
import { formatPaymentMethodLabel } from '../../utils/orderStatus';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [newPaymentStatus, setNewPaymentStatus] = useState('');
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [utrRef, setUtrRef] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [modalMsg, setModalMsg] = useState('');
  const [confirmRejectOrder, setConfirmRejectOrder] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (paymentFilter !== 'all') params.append('paymentStatus', paymentFilter);
      if (debouncedSearch) params.append('search', debouncedSearch);

      const res = await api.get(`/orders/admin/all?${params.toString()}`);
      if (res.success) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, paymentFilter, debouncedSearch]);

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.orderStatus);
    setNewPaymentStatus(order.paymentStatus);
    setCarrier(order.trackingDetails?.carrier || '');
    setTrackingNumber(order.trackingDetails?.trackingNumber || '');
    setUtrRef(order.paymentDetails?.upiTransactionRef || '');
    setVerificationNote(order.paymentDetails?.verificationNote || '');
    setConfirmRejectOrder(false);
    setModalMsg('');
  };

  const handleQuickPaymentVerify = async (action) => {
    if (!selectedOrder) return;
    setUpdating(true);
    setModalMsg('');
    try {
      const res = await api.post('/payments/admin/verify-whatsapp', {
        orderId: selectedOrder._id,
        action,
        transactionRef: utrRef,
        note: verificationNote
      });
      if (res.success && res.order) {
        setSelectedOrder(res.order);
        setNewStatus(res.order.orderStatus);
        setNewPaymentStatus(res.order.paymentStatus);
        setConfirmRejectOrder(false);
        setModalMsg(res.message || 'Payment verification updated.');
        fetchOrders();
      }
    } catch (err) {
      setModalMsg(err.message || 'Failed to update payment verification');
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    setModalMsg('');

    try {
      const res = await api.put(`/orders/${selectedOrder._id}/status`, {
        orderStatus: newStatus,
        paymentStatus: newPaymentStatus
      });

      if (res.success) {
        if (trackingNumber !== (selectedOrder.trackingDetails?.trackingNumber || '')) {
          await api.put(`/orders/${selectedOrder._id}/tracking`, {
            carrier,
            trackingNumber
          });
        }

        setModalMsg('Order updated successfully.');
        setSelectedOrder(res.order);
        fetchOrders();
      }
    } catch (err) {
      setModalMsg(err.message || 'Failed to update order');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Orders</h1>
          <p className="kbm-admin-subtitle">
            Tap View Details on any order to verify payment, check items, or update delivery status.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <Link to="/admin/payments" className="btn btn-secondary btn-sm">
            <CreditCard size={15} /> Verify Payments
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="kbm-filter-card">
        <div className="kbm-filter-controls">
          <div className="kbm-search-box">
            <Search size={17} className="kbm-search-icon" />
            <input
              id="admin-orders-search"
              type="text"
              aria-label="Search orders"
              placeholder="Search by customer name, phone number, or order number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input kbm-search-input"
            />
          </div>

          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select kbm-filter-select"
          >
            <option value="all">All Order Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="ready_for_pickup">Ready for Pickup</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            aria-label="Filter by payment status"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="form-select kbm-filter-select"
          >
            <option value="all">All Payment Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Card List (5 Key Fields + View Details) */}
      {loading ? (
        <div className="kbm-empty-card">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="kbm-empty-card">No orders found matching your filters.</div>
      ) : (
        <div className="kbm-list-stack">
          {orders.map((ord) => (
            <article key={ord._id} className="kbm-row-card">
              <div className="kbm-row-main">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <strong style={{ color: '#E87524', fontFamily: 'monospace', fontSize: '0.98rem' }}>
                      {ord.orderNumber}
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>

                  <strong style={{ fontSize: '1.05rem', color: '#111827', fontWeight: 800 }}>
                    ₹{Number(ord.finalTotal || 0).toLocaleString('en-IN')}
                  </strong>
                </div>

                <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#111827', marginBottom: '8px' }}>
                  {ord.customer?.name || 'Customer'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <StatusBadge type="payment" status={ord.paymentStatus} prefix="Payment: " />
                  <StatusBadge type="order" status={ord.orderStatus} prefix="Order: " showIcon />
                </div>
              </div>

              <div className="kbm-row-actions">
                <button
                  type="button"
                  onClick={() => openOrderModal(ord)}
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: '40px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Eye size={15} /> View Details
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel">
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#6B7280', fontWeight: 600 }}>Order Details</span>
                <h2 style={{ fontSize: '1.32rem', fontWeight: 800, color: '#E87524', margin: '2px 0 6px' }}>
                  {selectedOrder.orderNumber}
                </h2>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <StatusBadge type="payment" status={selectedOrder.paymentStatus} prefix="Payment: " />
                  <StatusBadge type="order" status={selectedOrder.orderStatus} prefix="Order: " showIcon />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="kbm-modal-close"
                aria-label="Close order details"
              >
                <X size={18} />
              </button>
            </div>

            {modalMsg && (
              <div className="kbm-alert-success">
                <CheckCircle size={17} />
                <span>{modalMsg}</span>
              </div>
            )}

            {/* Customer & Delivery Address */}
            <div className="kbm-modal-grid" style={{ marginBottom: '16px' }}>
              <div className="kbm-info-box">
                <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.86rem', color: '#111827' }}>Customer Contact</strong>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#111827' }}>{selectedOrder.customer?.name}</div>
                <div style={{ fontSize: '0.85rem', color: '#4B5563' }}>{selectedOrder.customer?.mobile}</div>
                {selectedOrder.customer?.email && (
                  <div style={{ fontSize: '0.8rem', color: '#6B7280', wordBreak: 'break-all' }}>{selectedOrder.customer.email}</div>
                )}
              </div>

              <div className="kbm-info-box">
                <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.86rem', color: '#111827' }}>Delivery Address</strong>
                <div style={{ fontSize: '0.86rem', fontWeight: 700, textTransform: 'capitalize', color: '#111827' }}>
                  {selectedOrder.fulfilmentType}
                </div>
                {selectedOrder.fulfilmentType === 'delivery' ? (
                  <div style={{ fontSize: '0.82rem', color: '#4B5563', marginTop: '3px', lineHeight: 1.45 }}>
                    {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}
                    {selectedOrder.shippingAddress?.state ? `, ${selectedOrder.shippingAddress.state}` : ''} -{' '}
                    {selectedOrder.shippingAddress?.pincode}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.82rem', color: '#6B7280', marginTop: '3px' }}>
                    Customer will pick up at KBM workshop
                  </div>
                )}
              </div>

              {selectedOrder.bikeDetails?.brand && (
                <div className="kbm-info-box">
                  <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.86rem', color: '#111827' }}>Bike Details</strong>
                  <div style={{ fontSize: '0.88rem', color: '#111827' }}>
                    {selectedOrder.bikeDetails.brand} {selectedOrder.bikeDetails.model}
                  </div>
                  {selectedOrder.bikeDetails.regNumber && (
                    <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>{selectedOrder.bikeDetails.regNumber}</div>
                  )}
                </div>
              )}
            </div>

            {/* Ordered Items */}
            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#111827', marginBottom: '8px' }}>
              Ordered Products
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {selectedOrder.items?.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#F9FAFB',
                    border: '1px solid #E5E7EB',
                    padding: '10px 12px',
                    borderRadius: '9px',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 200px' }}>
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '44px',
                          height: '44px',
                          objectFit: 'contain',
                          borderRadius: '7px',
                          backgroundColor: '#F3F4F6',
                          border: '1px solid #E5E7EB',
                          flexShrink: 0
                        }}
                      />
                    )}
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ color: '#111827', display: 'block', fontSize: '0.9rem' }}>{item.name}</strong>
                      <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                        ₹{item.unitPrice?.toLocaleString('en-IN')} × {item.quantity}
                        {Number(item.deliveryTotal || 0) > 0 && (
                          <> • Delivery: ₹{Number(item.deliveryTotal).toLocaleString('en-IN')}</>
                        )}
                      </span>
                    </div>
                  </div>
                  <strong style={{ color: '#111827', fontSize: '0.94rem' }}>
                    ₹{item.lineTotal?.toLocaleString('en-IN')}
                  </strong>
                </div>
              ))}
            </div>

            {/* Totals Summary */}
            <div className="kbm-info-box" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: '#4B5563', marginBottom: '4px' }}>
                <span>Subtotal</span>
                <span>₹{selectedOrder.subtotal?.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', color: '#4B5563', marginBottom: '4px' }}>
                <span>Delivery Charges</span>
                <span>{selectedOrder.deliveryCharges === 0 ? 'Free (₹0)' : `₹${selectedOrder.deliveryCharges}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#6B7280', marginBottom: '8px' }}>
                <span>Payment Method</span>
                <span>{formatPaymentMethodLabel(selectedOrder.paymentMethod)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.08rem', color: '#E87524', borderTop: '1px solid #E5E7EB', paddingTop: '8px' }}>
                <span>Final Total</span>
                <span>₹{selectedOrder.finalTotal?.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Payment Screenshot */}
            {(selectedOrder.paymentDetails?.screenshotUrl || selectedOrder.paymentDetails?.upiTransactionRef) && (
              <div className="kbm-info-box" style={{ marginBottom: '16px' }}>
                <strong style={{ display: 'block', marginBottom: '6px', fontSize: '0.88rem', color: '#111827' }}>
                  Customer Payment Proof
                </strong>
                {selectedOrder.paymentDetails?.upiTransactionRef && (
                  <div style={{ fontSize: '0.84rem', fontFamily: 'monospace', color: '#047857', marginBottom: '8px' }}>
                    UTR / Ref: {selectedOrder.paymentDetails.upiTransactionRef}
                  </div>
                )}
                {selectedOrder.paymentDetails?.screenshotUrl && (
                  <a href={selectedOrder.paymentDetails.screenshotUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block' }}>
                    <img
                      src={selectedOrder.paymentDetails.screenshotUrl}
                      alt="Customer Payment Screenshot"
                      style={{
                        maxWidth: '220px',
                        maxHeight: '160px',
                        borderRadius: '8px',
                        border: '1px solid #D1D5DB',
                        objectFit: 'contain',
                        backgroundColor: '#FFFFFF'
                      }}
                    />
                  </a>
                )}
              </div>
            )}

            {/* Payment Verification Actions */}
            <div style={{ background: '#0A0B0E', color: '#FFFFFF', padding: '16px', borderRadius: '10px', marginBottom: '18px', border: '1px solid rgba(245, 166, 35, 0.35)' }}>
              <h4 style={{ fontSize: '0.96rem', color: '#F5A623', margin: '0 0 12px', fontWeight: 800 }}>
                Verify Payment
              </h4>
              <div className="kbm-modal-grid" style={{ marginBottom: '12px' }}>
                <div>
                  <label className="form-label" style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>UTR / Reference Number</label>
                  <input
                    type="text"
                    value={utrRef}
                    onChange={(e) => setUtrRef(e.target.value)}
                    placeholder="e.g. 431298765432"
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="form-label" style={{ color: '#CBD5E1', fontSize: '0.78rem' }}>Verification Note</label>
                  <input
                    type="text"
                    value={verificationNote}
                    onChange={(e) => setVerificationNote(e.target.value)}
                    placeholder="Optional verification note"
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {selectedOrder.paymentStatus !== 'paid' && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => handleQuickPaymentVerify('approve')}
                    className="btn btn-sm"
                    style={{ backgroundColor: '#059669', color: '#FFFFFF', fontWeight: 700, minHeight: '38px' }}
                  >
                    <CheckCircle size={15} /> Approve Payment
                  </button>
                )}

                {selectedOrder.paymentStatus !== 'rejected' && (
                  confirmRejectOrder ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#1F2937', padding: '5px 10px', borderRadius: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.78rem', color: '#FCA5A5', fontWeight: 700 }}>Reject payment?</span>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleQuickPaymentVerify('reject')}
                        className="btn btn-sm"
                        style={{ backgroundColor: '#DC2626', color: '#FFFFFF', fontWeight: 700 }}
                      >
                        Yes, Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRejectOrder(false)}
                        className="btn btn-secondary btn-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => setConfirmRejectOrder(true)}
                      className="btn btn-sm"
                      style={{ backgroundColor: '#DC2626', color: '#FFFFFF', fontWeight: 700, minHeight: '38px' }}
                    >
                      <XCircle size={15} /> Reject Payment
                    </button>
                  )
                )}

                {selectedOrder.customer?.mobile && (
                  <a
                    href={`https://wa.me/${
                      String(selectedOrder.customer.mobile).replace(/[^0-9]/g, '').length === 10
                        ? `91${String(selectedOrder.customer.mobile).replace(/[^0-9]/g, '')}`
                        : String(selectedOrder.customer.mobile).replace(/[^0-9]/g, '')
                    }?text=${encodeURIComponent(`Hi ${selectedOrder.customer.name}, regarding your Khan Bike Modification Order #${selectedOrder.orderNumber}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm"
                    style={{ backgroundColor: '#25D366', color: '#FFFFFF', fontWeight: 700, minHeight: '38px' }}
                  >
                    <MessageSquare size={15} /> WhatsApp Customer
                  </a>
                )}
              </div>
            </div>

            {/* Order Status & Tracking Update */}
            <form onSubmit={handleUpdateStatus}>
              <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#111827', marginBottom: '12px' }}>
                Update Order Status
              </h4>
              <div className="kbm-modal-grid" style={{ marginBottom: '12px' }}>
                <div>
                  <label className="form-label">Order Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="form-select">
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="ready_for_pickup">Ready for Pickup</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled (Restore Stock)</option>
                  </select>
                </div>

                <div>
                  <label className="form-label">Payment Status</label>
                  <select value={newPaymentStatus} onChange={(e) => setNewPaymentStatus(e.target.value)} className="form-select">
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="rejected">Rejected</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {selectedOrder.fulfilmentType === 'delivery' && (
                <div className="kbm-modal-grid">
                  <div>
                    <label className="form-label">Courier Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. BlueDart / Delhivery"
                      value={carrier}
                      onChange={(e) => setCarrier(e.target.value)}
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label">Tracking Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 1234567890"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
              )}

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setSelectedOrder(null)} className="btn btn-secondary">
                  Close
                </button>
                <button type="submit" disabled={updating} className="btn btn-primary">
                  {updating ? 'Saving...' : 'Save Order Updates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
