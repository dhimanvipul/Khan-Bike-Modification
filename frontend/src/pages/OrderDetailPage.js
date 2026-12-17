import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  XCircle,
  MessageSquare,
  Truck,
  MapPin,
  Lock,
  Upload,
  CreditCard,
  Package,
  AlertCircle
} from 'lucide-react';
import api, { setCustomerToken } from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';
import StatusBadge from '../components/common/StatusBadge';
import {
  getPaymentStatusMeta,
  formatPaymentMethodLabel,
  ORDER_TIMELINE_STEPS,
  getTimelineStepIndex
} from '../utils/orderStatus';
import { buildWhatsAppCheckoutUrl, buildWhatsAppOrderSupportUrl } from '../utils/whatsappPayment';

const OrderDetailPage = () => {
  const { orderNumber } = useParams();
  const { siteContent, whatsappNumber } = useSite();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verifyMobile, setVerifyMobile] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [utrSubmitting, setUtrSubmitting] = useState(false);
  const [uploadingShot, setUploadingShot] = useState(false);
  const [proofFeedback, setProofFeedback] = useState('');

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setRequiresVerification(false);
    try {
      const res = await api.get(`/orders/lookup/${orderNumber}`);
      if (res.success && res.order) {
        setOrder(res.order);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403 || err.data?.requiresVerification) {
        setRequiresVerification(true);
      } else {
        setOrder(null);
      }
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleVerifyMobile = async (e) => {
    e.preventDefault();
    setVerifyError('');
    setVerifying(true);
    try {
      const res = await api.post('/orders/customer/verify-lookup', {
        orderNumber,
        mobile: verifyMobile
      });
      if (res.success && res.order) {
        if (res.customerToken) {
          setCustomerToken(res.customerToken);
        }
        setOrder(res.order);
        setRequiresVerification(false);
      }
    } catch (err) {
      setVerifyError(err.message || 'Verification failed. Please check your mobile number.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!utrInput.trim() || !order) return;
    setUtrSubmitting(true);
    setProofFeedback('');
    try {
      const res = await api.post('/payments/submit-utr', {
        orderNumber: order.orderNumber,
        transactionRef: utrInput.trim()
      });
      if (res.success && res.order) {
        setOrder(res.order);
        setUtrInput('');
        setProofFeedback(res.message || 'UTR recorded. Payment remains Pending verification.');
      }
    } catch (err) {
      setProofFeedback(err.message || 'Could not save UTR.');
    } finally {
      setUtrSubmitting(false);
    }
  };

  const handleUploadScreenshot = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !order) return;
    setUploadingShot(true);
    setProofFeedback('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('orderNumber', order.orderNumber);
      if (utrInput.trim()) formData.append('transactionRef', utrInput.trim());

      const res = await api.post('/payments/upload-screenshot', formData);
      if (res.success && res.order) {
        setOrder(res.order);
        setProofFeedback(res.message || 'Screenshot uploaded. Payment remains Pending until Admin verifies.');
      }
    } catch (err) {
      setProofFeedback(err.message || 'Failed to upload screenshot.');
    } finally {
      setUploadingShot(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FA' }}>
        <p style={{ color: '#6B7280', fontWeight: 600 }}>Loading order details...</p>
      </div>
    );
  }

  if (requiresVerification) {
    return (
      <div className="container" style={{ padding: '72px 20px', maxWidth: '480px' }}>
        <div className="card" style={{ padding: '32px', backgroundColor: '#FFFFFF', borderRadius: '14px', borderTop: '4px solid #F5A623', textAlign: 'center' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#0A0B0E', color: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Lock size={24} />
          </div>
          <h2 style={{ color: '#0A0B0E', marginBottom: '8px', fontSize: '1.45rem' }}>Verify Order Access</h2>
          <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '20px' }}>
            Confirm the mobile number linked to Order <strong style={{ color: '#0A0B0E' }}>#{orderNumber}</strong> to view delivery, payment, and progress details.
          </p>

          {verifyError && (
            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 12px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.85rem' }}>
              {verifyError}
            </div>
          )}

          <form onSubmit={handleVerifyMobile} style={{ textAlign: 'left' }}>
            <div className="form-group">
              <label className="form-label">Registered 10-Digit Mobile Number</label>
              <input
                type="tel"
                required
                placeholder="e.g. 9876543210"
                value={verifyMobile}
                onChange={(e) => setVerifyMobile(e.target.value)}
                className="form-input"
              />
            </div>
            <button type="submit" disabled={verifying} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}>
              {verifying ? 'Verifying...' : 'Unlock Order Details'}
            </button>
          </form>

          <div style={{ marginTop: '16px' }}>
            <Link to="/my-orders" style={{ color: '#D97706', fontSize: '0.88rem', fontWeight: 700 }}>
              ← Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: '#0A0B0E' }}>Order Not Found</h2>
        <p style={{ color: '#6B7280', margin: '12px 0 22px' }}>
          We could not find an order matching #{orderNumber}.
        </p>
        <Link to="/my-orders" className="btn btn-primary">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const payMeta = getPaymentStatusMeta(order.paymentStatus);
  const activeStep = getTimelineStepIndex(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';
  const isPickup = order.fulfilmentType === 'pickup';
  const contact = siteContent?.contact || {};
  const isWhatsAppUpi = order.paymentMethod === 'whatsapp_upi';
  const waHref =
    isWhatsAppUpi && order.paymentStatus !== 'paid'
      ? buildWhatsAppCheckoutUrl({ whatsappNumber, order, siteContent })
      : buildWhatsAppOrderSupportUrl({ whatsappNumber, order });

  return (
    <div style={{ backgroundColor: '#F7F8FA', minHeight: '80vh', paddingBottom: '72px' }}>
      {/* Black & Gold Order Summary Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0A0B0E 0%, #17191F 60%, #1F1B12 100%)',
          borderBottom: '2px solid rgba(245, 166, 35, 0.35)',
          padding: '32px 0',
          color: '#FFFFFF'
        }}
      >
        <div className="container">
          <Link
            to="/my-orders"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#F5A623',
              fontSize: '0.88rem',
              fontWeight: 700,
              marginBottom: '16px'
            }}
          >
            <ArrowLeft size={16} /> Back to My Orders
          </Link>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>
                Order Reference
              </span>
              <h1 style={{ fontFamily: 'monospace', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', color: '#F5A623', margin: '0 0 6px' }}>
                {order.orderNumber}
              </h1>
              <p style={{ color: '#CBD5E1', margin: 0, fontSize: '0.9rem' }}>
                Placed on{' '}
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <StatusBadge
                type="payment"
                status={order.paymentStatus}
                prefix="Payment: "
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
              />

              <StatusBadge
                type="order"
                status={order.orderStatus}
                prefix="Order: "
                style={{ padding: '6px 14px', fontSize: '0.82rem' }}
              />

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  backgroundColor: '#25D366',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <MessageSquare size={15} /> Contact on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Order Progress Timeline */}
        <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '24px', border: '1px solid #E5E7EB' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0A0B0E', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={20} color="#F5A623" /> Order Progress Timeline
          </h2>

          {isCancelled ? (
            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', color: '#B91C1C' }}>
              <XCircle size={22} />
              <div>
                <strong>Order Cancelled</strong>
                {order.cancellationReason && <div style={{ fontSize: '0.86rem', marginTop: '2px' }}>{order.cancellationReason}</div>}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
              {ORDER_TIMELINE_STEPS.map((step, index) => {
                const completed = activeStep >= index;
                const isCurrent = activeStep === index;
                return (
                  <div
                    key={step.key}
                    style={{
                      padding: '14px',
                      borderRadius: '10px',
                      border: `1px solid ${isCurrent ? '#F5A623' : completed ? '#A7F3D0' : '#E5E7EB'}`,
                      backgroundColor: isCurrent ? '#FFFBEB' : completed ? '#ECFDF5' : '#F9FAFB'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: completed ? '#059669' : '#E5E7EB',
                          color: completed ? '#FFFFFF' : '#6B7280',
                          fontSize: '0.76rem',
                          fontWeight: 800,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {completed ? '✓' : index + 1}
                      </span>
                      <strong style={{ fontSize: '0.9rem', color: '#0A0B0E' }}>{step.title}</strong>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: '#6B7280' }}>{step.subtitle}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Two-column Delivery & Payment Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
          {/* Delivery / Customer Info */}
          <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '24px', border: '1px solid #E5E7EB' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0A0B0E', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isPickup ? <MapPin size={19} color="#F5A623" /> : <Truck size={19} color="#F5A623" />}
              Delivery &amp; Customer Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: '#374151' }}>
              <div>
                <span style={{ color: '#6B7280', fontSize: '0.8rem', display: 'block' }}>Customer Name &amp; Phone</span>
                <strong>{order.customer?.name}</strong> • <span>{order.customer?.mobile}</span>
              </div>

              <div>
                <span style={{ color: '#6B7280', fontSize: '0.8rem', display: 'block' }}>Fulfilment Mode</span>
                <strong>{isPickup ? 'Workshop Pickup & Free Fitting' : 'Doorstep Courier Delivery'}</strong>
              </div>

              {isPickup ? (
                <div style={{ backgroundColor: '#F9FAFB', padding: '12px', borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '0.86rem' }}>
                  <strong>Workshop Address:</strong>
                  <div style={{ color: '#4B5563', marginTop: '2px' }}>
                    {contact.address || 'Khan Bike Modification, Main Bike Market Road, India'}
                  </div>
                </div>
              ) : (
                <div style={{ backgroundColor: '#F9FAFB', padding: '12px', borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '0.86rem' }}>
                  <strong>Shipping Address:</strong>
                  <div style={{ color: '#4B5563', marginTop: '2px' }}>
                    {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
                  </div>
                </div>
              )}

              {order.trackingDetails?.trackingNumber && (
                <div style={{ backgroundColor: '#EEF2FF', padding: '10px 12px', borderRadius: '8px', border: '1px solid #C7D2FE', fontSize: '0.84rem' }}>
                  <strong>Courier Tracking:</strong> {order.trackingDetails.carrier || 'Courier'} —{' '}
                  <span style={{ fontFamily: 'monospace' }}>{order.trackingDetails.trackingNumber}</span>
                </div>
              )}

              {order.bikeDetails?.brand && (
                <div style={{ fontSize: '0.85rem', color: '#4B5563' }}>
                  <strong>Motorcycle:</strong> {order.bikeDetails.brand} {order.bikeDetails.model}{' '}
                  {order.bikeDetails.regNumber ? `(${order.bikeDetails.regNumber})` : ''}
                </div>
              )}
            </div>
          </div>

          {/* Payment Information & Verification Status */}
          <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '24px', border: '1px solid #E5E7EB' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0A0B0E', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={19} color="#F5A623" /> Payment &amp; Verification Status
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#6B7280' }}>Payment Method:</span>
                <strong style={{ color: '#0A0B0E' }}>{formatPaymentMethodLabel(order.paymentMethod)}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#6B7280' }}>Verification Status:</span>
                <StatusBadge type="payment" status={order.paymentStatus} />
              </div>

              <div style={{ fontSize: '0.82rem', color: '#4B5563', backgroundColor: '#F9FAFB', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                {payMeta.description}
                {order.paymentDetails?.verificationNote && (
                  <div style={{ marginTop: '4px', color: '#0A0B0E', fontWeight: 600 }}>
                    Admin Note: {order.paymentDetails.verificationNote}
                  </div>
                )}
              </div>

              {order.paymentDetails?.upiTransactionRef && (
                <div style={{ fontSize: '0.84rem', fontFamily: 'monospace', color: '#047857' }}>
                  UTR / Reference: <strong>{order.paymentDetails.upiTransactionRef}</strong>
                </div>
              )}

              {order.paymentDetails?.screenshotUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
                  <a href={order.paymentDetails.screenshotUrl} target="_blank" rel="noopener noreferrer">
                    <img
                      src={order.paymentDetails.screenshotUrl}
                      alt="Submitted payment proof"
                      style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #E5E7EB' }}
                    />
                  </a>
                  <span style={{ fontSize: '0.8rem', color: '#4B5563' }}>Payment screenshot uploaded</span>
                </div>
              )}

              {order.paymentStatus !== 'paid' && isWhatsAppUpi && (
                <div style={{ marginTop: '6px', paddingTop: '12px', borderTop: '1px solid #E5E7EB' }}>
                  {order.paymentStatus === 'rejected' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#B91C1C', fontSize: '0.82rem', fontWeight: 700, marginBottom: '8px' }}>
                      <AlertCircle size={15} /> Payment proof was rejected. Please check on WhatsApp or resubmit correct UTR/screenshot.
                    </div>
                  )}
                  <form onSubmit={handleSubmitUtr} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    <input
                      type="text"
                      placeholder="Enter UTR / Reference No."
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value)}
                      className="form-input"
                      style={{ flex: 1, minWidth: '160px', padding: '8px 10px', fontSize: '0.84rem' }}
                    />
                    <button
                      type="submit"
                      disabled={utrSubmitting || !utrInput.trim()}
                      className="btn btn-sm"
                      style={{ backgroundColor: '#0A0B0E', color: '#F5A623', border: '1px solid #F5A623', fontWeight: 700 }}
                    >
                      {utrSubmitting ? 'Saving...' : 'Save UTR'}
                    </button>
                  </form>

                  <label
                    className="btn btn-secondary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: uploadingShot ? 'not-allowed' : 'pointer' }}
                  >
                    <Upload size={14} />
                    <span>{uploadingShot ? 'Uploading...' : order.paymentDetails?.screenshotUrl ? 'Update Payment Screenshot' : 'Upload Payment Screenshot'}</span>
                    <input type="file" accept="image/*" onChange={handleUploadScreenshot} style={{ display: 'none' }} disabled={uploadingShot} />
                  </label>

                  {proofFeedback && (
                    <div style={{ fontSize: '0.8rem', color: '#047857', marginTop: '6px', fontWeight: 600 }}>
                      {proofFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Ordered Products & Price Totals */}
        <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', padding: '24px', border: '1px solid #E5E7EB' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0A0B0E', marginBottom: '16px' }}>
            Product Details ({order.items?.length || 0} Item{order.items?.length === 1 ? '' : 's'})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            {(order.items || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '12px 16px',
                  backgroundColor: '#F9FAFB',
                  borderRadius: '10px',
                  border: '1px solid #E5E7EB',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '220px' }}>
                  <img
                    src={item.image || '/logo.png'}
                    alt={item.name}
                    style={{
                      width: '64px',
                      height: '64px',
                      objectFit: 'contain',
                      backgroundColor: '#F3F4F6',
                      borderRadius: '8px',
                      border: '1px solid #E5E7EB',
                      padding: '4px'
                    }}
                  />
                  <div>
                    <strong style={{ color: '#0A0B0E', fontSize: '0.96rem', display: 'block' }}>{item.name}</strong>
                    <div style={{ fontSize: '0.82rem', color: '#6B7280', marginTop: '2px' }}>
                      Price: ₹{Number(item.unitPrice || 0).toLocaleString('en-IN')} • Qty: {item.quantity}
                      {Number(item.deliveryTotal || 0) > 0 && (
                        <> • Delivery: ₹{Number(item.unitDeliveryCharge || 0).toLocaleString('en-IN')} × {item.quantity} = ₹{Number(item.deliveryTotal).toLocaleString('en-IN')}</>
                      )}
                    </div>
                  </div>
                </div>

                <strong style={{ fontSize: '1.08rem', color: '#0A0B0E', fontWeight: 800 }}>
                  ₹{Number(item.lineTotal || 0).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>

          {/* Totals Box */}
          <div style={{ maxWidth: '380px', marginLeft: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
              <span>Subtotal</span>
              <strong style={{ color: '#0A0B0E' }}>₹{Number(order.subtotal || 0).toLocaleString('en-IN')}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
              <span>Delivery Charges</span>
              <strong style={{ color: order.deliveryCharges === 0 ? '#059669' : '#0A0B0E' }}>
                {order.deliveryCharges === 0 ? 'FREE' : `₹${Number(order.deliveryCharges || 0).toLocaleString('en-IN')}`}
              </strong>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                borderTop: '2px solid #E5E7EB',
                paddingTop: '10px',
                marginTop: '4px'
              }}
            >
              <strong style={{ fontSize: '1.1rem', color: '#0A0B0E' }}>Final Total Amount</strong>
              <strong style={{ fontSize: '1.5rem', color: '#D97706', fontWeight: 800 }}>
                ₹{Number(order.finalTotal || 0).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default OrderDetailPage;
