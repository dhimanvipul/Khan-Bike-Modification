import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, MapPin, Truck, Printer, MessageSquare, ArrowRight, Clock, XCircle, Lock, Upload } from 'lucide-react';
import api, { setCustomerToken } from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';
import StatusBadge from '../components/common/StatusBadge';
import { buildWhatsAppCheckoutUrl, buildWhatsAppOrderSupportUrl } from '../utils/whatsappPayment';
import { formatPaymentMethodLabel } from '../utils/orderStatus';

const OrderConfirmationPage = () => {
  const { reference } = useParams();
  const { siteContent, whatsappNumber } = useSite();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verifyMobile, setVerifyMobile] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [utrSubmitting, setUtrSubmitting] = useState(false);
  const [utrFeedback, setUtrFeedback] = useState('');
  const [uploadingShot, setUploadingShot] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setRequiresVerification(false);
      try {
        const res = await api.get(`/orders/lookup/${reference}`);
        if (res.success && res.order) {
          setOrder(res.order);
        }
      } catch (err) {
        if (err.status === 401 || err.status === 403 || err.data?.requiresVerification) {
          setRequiresVerification(true);
        } else {
          console.error('Failed to load order', err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [reference]);

  const handleVerifyOrder = async (e) => {
    e.preventDefault();
    setVerifyError('');
    setVerifying(true);
    try {
      const res = await api.post('/orders/customer/verify-lookup', {
        orderNumber: reference,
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
      setVerifyError(err.message || 'Verification failed. Check your mobile number.');
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="pulse-orange" style={{ width: '48px', height: '48px', border: '3px solid var(--accent-orange)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px' }} />
          <p style={{ color: '#6B7280' }}>Retrieving your order details...</p>
        </div>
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
          <h2 style={{ color: '#0A0B0E', marginBottom: '8px', fontSize: '1.5rem' }}>Verify Your Mobile Number</h2>
          <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '20px' }}>
            To protect customer privacy, please confirm the mobile number used when placing Order <strong style={{ color: '#0A0B0E' }}>#{reference}</strong>.
          </p>

          {verifyError && (
            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 12px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.85rem' }}>
              {verifyError}
            </div>
          )}

          <form onSubmit={handleVerifyOrder} style={{ textAlign: 'left' }}>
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
              {verifying ? 'Verifying...' : 'View Order'}
            </button>
          </form>

          <div style={{ marginTop: '16px' }}>
            <Link to="/my-orders" style={{ color: 'var(--accent-orange)', fontSize: '0.88rem', fontWeight: 600 }}>
              Go to My Orders Lookup →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: '#202124' }}>Order Reference Not Found</h2>
        <p style={{ color: '#6B7280', margin: '16px 0 24px' }}>
          We could not find an order matching reference #{reference}.
        </p>
        <Link to="/my-orders" className="btn btn-primary">
          Go to My Orders
        </Link>
      </div>
    );
  }

  const handleUploadScreenshot = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingShot(true);
    setUtrFeedback('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('orderNumber', order.orderNumber);
      if (utrInput.trim()) formData.append('transactionRef', utrInput.trim());
      const res = await api.post('/payments/upload-screenshot', formData);
      if (res.success && res.order) {
        setOrder(res.order);
        setUtrFeedback(res.message || 'Screenshot uploaded. Payment remains Pending verification.');
      }
    } catch (err) {
      setUtrFeedback(err.message || 'Could not upload screenshot.');
    } finally {
      setUploadingShot(false);
    }
  };

  const isPaid = order.paymentStatus === 'paid';
  const isRejected = order.paymentStatus === 'rejected';
  const isWhatsAppUpi = order.paymentMethod === 'whatsapp_upi';
  const isPickup = order.fulfilmentType === 'pickup';
  const contact = siteContent?.contact || {};

  const orderWhatsAppUrl = isWhatsAppUpi
    ? buildWhatsAppCheckoutUrl({ whatsappNumber, order, siteContent })
    : buildWhatsAppOrderSupportUrl({ whatsappNumber, order });

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!utrInput.trim()) return;
    setUtrSubmitting(true);
    setUtrFeedback('');
    try {
      const res = await api.post('/payments/submit-utr', {
        orderNumber: order.orderNumber,
        transactionRef: utrInput.trim()
      });
      if (res.success && res.order) {
        setOrder(res.order);
        setUtrFeedback(res.message || 'UTR recorded. Status remains Pending until Admin verifies.');
      }
    } catch (err) {
      setUtrFeedback(err.message || 'Could not save UTR reference.');
    } finally {
      setUtrSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '860px' }}>
        {/* Success Header */}
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: '40px 24px',
            marginBottom: '32px',
            borderTop: '4px solid var(--accent-orange)',
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: isPaid ? '#ECFDF5' : isRejected ? '#FEF2F2' : '#FFFBEB',
              border: `2px solid ${isPaid ? '#059669' : isRejected ? '#DC2626' : '#D97706'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}
          >
            {isPaid ? (
              <CheckCircle2 size={36} color="#059669" />
            ) : isRejected ? (
              <XCircle size={36} color="#DC2626" />
            ) : (
              <Clock size={36} color="#D97706" />
            )}
          </div>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#202124', marginBottom: '8px' }}>
            {isPaid
              ? 'Order Confirmed & Paid!'
              : isRejected
              ? 'Payment Verification Rejected'
              : isWhatsAppUpi
              ? 'Complete Payment via WhatsApp & UPI'
              : 'Order Received Successfully!'}
          </h1>
          <p style={{ color: '#4B5563', fontSize: '1.05rem', marginBottom: '16px' }}>
            {isPaid ? (
              <>Thank you, <strong style={{ color: '#202124' }}>{order.customer.name}</strong>. Your payment has been verified and your order is confirmed.</>
            ) : isRejected ? (
              <>Hi <strong style={{ color: '#202124' }}>{order.customer.name}</strong>, your previous payment verification was rejected. Please check with KBM on WhatsApp.</>
            ) : isWhatsAppUpi ? (
              <>Thank you, <strong style={{ color: '#202124' }}>{order.customer.name}</strong>. Your order is recorded as <strong>Pending Payment</strong>. Send your order details on WhatsApp to receive our UPI ID or QR Code, then share your payment screenshot for verification.</>
            ) : (
              <>Thank you, <strong style={{ color: '#202124' }}>{order.customer.name}</strong>. Your motorcycle accessory order is recorded.</>
            )}
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: '#F9FAFB', padding: '8px 18px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
            <span style={{ fontSize: '0.85rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>Order Number:</span>
            <strong style={{ color: 'var(--accent-orange)', fontSize: '1.1rem', letterSpacing: '1px' }}>{order.orderNumber}</strong>
          </div>
        </div>

        {/* WhatsApp Payment Status Panel (Admin shares UPI ID/QR manually in WhatsApp) */}
        {!isPaid && isWhatsAppUpi && (
          <div
            className="card"
            style={{
              padding: '28px',
              marginBottom: '32px',
              backgroundColor: '#0A0B0E',
              border: '1px solid rgba(245, 166, 35, 0.4)',
              borderRadius: '14px',
              color: '#FFFFFF',
              boxShadow: '0 10px 28px rgba(10, 11, 14, 0.14)'
            }}
          >
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#F5A623', fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                <MessageSquare size={15} /> WhatsApp Order Verification
              </div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FFFFFF', marginBottom: '10px' }}>
                Total Payable: ₹{order.finalTotal?.toLocaleString('en-IN')} — Pending Payment
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '18px' }}>
                Send your pre-filled order message on WhatsApp (<strong style={{ color: '#FFFFFF' }}>+91 94162-56788</strong>). Our team will reply with our official UPI ID or QR Code. After completing payment, share your payment screenshot or UTR number in WhatsApp so our admin can verify and mark your order as <strong>Paid &amp; Confirmed</strong>.
              </p>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <a
                  href={orderWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    backgroundColor: '#25D366',
                    color: '#FFFFFF',
                    fontWeight: 800,
                    padding: '12px 22px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <MessageSquare size={17} /> Open WhatsApp to Request UPI &amp; Pay
                </a>
              </div>

              {/* Optional UTR Reference Form (keeps status Pending until Admin verifies) */}
              <form onSubmit={handleSubmitUtr} style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.12)' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: '#CBD5E1', marginBottom: '8px', fontWeight: 600 }}>
                  Already paid after receiving UPI details on WhatsApp? Submit your UTR / Reference No. (Optional):
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    placeholder={order.paymentDetails?.upiTransactionRef || 'Enter 12-digit UTR / Ref No.'}
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    className="form-input"
                    style={{ flex: 1, minWidth: '180px', padding: '8px 12px', fontSize: '0.86rem' }}
                  />
                  <button
                    type="submit"
                    disabled={utrSubmitting || !utrInput.trim()}
                    className="btn btn-sm"
                    style={{ backgroundColor: '#F5A623', color: '#0A0B0E', fontWeight: 800, border: 'none', padding: '8px 14px' }}
                  >
                    {utrSubmitting ? 'Saving...' : 'Submit UTR'}
                  </button>
                </div>
                {order.paymentDetails?.upiTransactionRef && (
                  <div style={{ fontSize: '0.76rem', color: '#F5A623', marginTop: '6px', fontFamily: 'monospace' }}>
                    Recorded UTR: {order.paymentDetails.upiTransactionRef} (Pending Admin Verification)
                  </div>
                )}
                {utrFeedback && (
                  <div style={{ fontSize: '0.78rem', color: '#34D399', marginTop: '6px', fontWeight: 600 }}>
                    {utrFeedback}
                  </div>
                )}

                <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <label
                    className="btn btn-sm"
                    style={{
                      backgroundColor: 'rgba(245, 166, 35, 0.14)',
                      color: '#F5A623',
                      border: '1px solid rgba(245, 166, 35, 0.45)',
                      cursor: uploadingShot ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Upload size={14} />
                    <span>{uploadingShot ? 'Uploading Screenshot...' : order.paymentDetails?.screenshotUrl ? 'Replace Payment Screenshot' : 'Upload Payment Screenshot (Optional)'}</span>
                    <input type="file" accept="image/*" onChange={handleUploadScreenshot} style={{ display: 'none' }} disabled={uploadingShot} />
                  </label>
                  {order.paymentDetails?.screenshotUrl && (
                    <a
                      href={order.paymentDetails.screenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#34D399', fontSize: '0.78rem', textDecoration: 'underline' }}
                    >
                      Screenshot Attached ✓ (View)
                    </a>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Order Details Card */}
        <div className="card" style={{ padding: '32px', marginBottom: '32px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
          {/* Status Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #E5E7EB', paddingBottom: '20px', marginBottom: '24px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#6B7280', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Order Status</span>
              <StatusBadge type="order" status={order.orderStatus} style={{ fontSize: '0.82rem', padding: '5px 12px' }} />
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: '#6B7280', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Payment Status</span>
              <StatusBadge
                type="payment"
                status={order.paymentStatus}
                suffix={` (${formatPaymentMethodLabel(order.paymentMethod)})`}
                style={{ fontSize: '0.82rem', padding: '5px 12px' }}
              />
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', color: '#6B7280', display: 'block', marginBottom: '6px', fontWeight: 600 }}>Date Placed</span>
              <strong style={{ color: '#202124', fontSize: '0.9rem' }}>
                {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </strong>
            </div>
          </div>

          {/* Fulfilment & Pickup Details */}
          <div style={{ background: '#F9FAFB', padding: '20px', borderRadius: '10px', marginBottom: '28px', border: '1px solid #E5E7EB' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', color: '#202124' }}>
              {isPickup ? <MapPin size={20} color="var(--accent-orange)" /> : <Truck size={20} color="var(--accent-orange)" />}
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                {isPickup ? 'Workshop Pickup & Installation' : 'Doorstep Courier Delivery'}
              </h3>
            </div>

            {isPickup ? (
              <p style={{ color: '#4B5563', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Please bring your motorcycle to our workshop to collect your accessories or undergo professional fitting:
                <br />
                <strong style={{ color: '#202124' }}>{contact.address || 'Khan Bike Modification, Main Bike Market Road, India'}</strong>
              </p>
            ) : (
              <div style={{ color: '#4B5563', fontSize: '0.9rem', lineHeight: '1.5' }}>
                <strong style={{ color: '#202124' }}>Shipping Address:</strong><br />
                {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </div>
            )}
          </div>

          {/* Items Purchased */}
          <div style={{ marginBottom: '28px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>Ordered Accessories</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {order.items.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px',
                    background: '#FFFFFF',
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    {item.image && (
                      <img src={item.image} alt={item.name} style={{ width: '56px', height: '56px', borderRadius: '6px', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '3px', border: '1px solid #E5E7EB' }} />
                    )}
                    <div>
                      <strong style={{ color: '#202124', display: 'block', fontSize: '0.95rem' }}>{item.name}</strong>
                      <span className="badge badge-success" style={{ marginTop: '4px', fontSize: '0.72rem' }}>
                        ✓ Free Fitting Available
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.85rem', color: '#6B7280', display: 'block' }}>
                      ₹{item.unitPrice?.toLocaleString('en-IN')} × {item.quantity}
                    </span>
                    <strong style={{ color: '#202124', fontFamily: 'var(--font-heading)', fontSize: '1.15rem' }}>
                      ₹{item.lineTotal?.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span>Subtotal</span>
              <strong style={{ color: '#202124' }}>₹{order.subtotal?.toLocaleString('en-IN')}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
              <span>Delivery Charges</span>
              <strong style={{ color: order.deliveryCharges === 0 ? '#059669' : '#202124' }}>
                {order.deliveryCharges === 0 ? 'FREE' : `₹${order.deliveryCharges?.toLocaleString('en-IN')}`}
              </strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #E5E7EB', paddingTop: '14px' }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#202124' }}>Final Total</span>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 800, color: 'var(--accent-orange)' }}>
                ₹{order.finalTotal?.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={18} /> Print Receipt
          </button>

          <Link to={`/my-orders/${order.orderNumber}`} className="btn btn-secondary">
            Track Order Details &amp; Timeline
          </Link>

          <a href={orderWhatsAppUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={18} color="#25D366" />
            <span>Chat on WhatsApp about this Order</span>
          </a>

          <Link to="/my-orders" className="btn btn-primary">
            <span>View My Orders</span> <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default OrderConfirmationPage;
