import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Search,
  Lock,
  MessageSquare,
  ArrowRight,
  Truck,
  MapPin,
  ShieldCheck,
  RefreshCw,
  LogOut
} from 'lucide-react';
import api, { getCustomerToken, setCustomerToken } from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';
import StatusBadge from '../components/common/StatusBadge';
import { formatPaymentMethodLabel } from '../utils/orderStatus';
import { buildWhatsAppCheckoutUrl, buildWhatsAppOrderSupportUrl } from '../utils/whatsappPayment';

const MyOrdersPage = () => {
  const { siteContent, whatsappNumber } = useSite();
  const [orders, setOrders] = useState([]);
  const [scope, setScope] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lookupOrderNumber, setLookupOrderNumber] = useState('');
  const [lookupMobile, setLookupMobile] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupSuccess, setLookupSuccess] = useState('');

  const fetchMyOrders = useCallback(async () => {
    const token = getCustomerToken();
    if (!token) {
      setOrders([]);
      setScope(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get('/orders/my-orders');
      if (res.success) {
        setOrders(res.orders || []);
        setScope(res.scope || null);
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setOrders([]);
        setScope(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  const handleVerifyLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupSuccess('');

    if (!lookupOrderNumber.trim() || !lookupMobile.trim()) {
      setLookupError('Please enter both your Order ID and 10-digit mobile number.');
      return;
    }

    setLookupLoading(true);
    try {
      const res = await api.post('/orders/customer/verify-lookup', {
        orderNumber: lookupOrderNumber.trim(),
        mobile: lookupMobile.trim()
      });

      if (res.success && res.customerToken) {
        setCustomerToken(res.customerToken);
        setOrders(res.orders || []);
        setScope('verified_phone');
        setLookupSuccess(
          `Verified! Showing ${(res.orders || []).length} order${(res.orders || []).length === 1 ? '' : 's'} linked to your mobile number.`
        );
        setLookupOrderNumber('');
        setLookupMobile('');
      }
    } catch (err) {
      setLookupError(err.message || 'Could not verify Order ID and mobile number.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleClearSession = () => {
    setCustomerToken(null);
    setOrders([]);
    setScope(null);
    setLookupSuccess('');
    setLookupError('');
  };

  return (
    <div style={{ backgroundColor: '#F7F8FA', minHeight: '78vh', paddingBottom: '72px' }}>
      {/* Premium Black & Gold Header Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0A0B0E 0%, #17191F 60%, #1F1B12 100%)',
          borderBottom: '2px solid rgba(245, 166, 35, 0.35)',
          padding: '44px 0 38px',
          color: '#FFFFFF'
        }}
      >
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(245, 166, 35, 0.14)',
                  border: '1px solid rgba(245, 166, 35, 0.45)',
                  color: '#F5A623',
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  padding: '4px 12px',
                  borderRadius: '99px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  marginBottom: '12px'
                }}
              >
                <Package size={14} /> Customer Order Tracker
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.85rem, 3.2vw, 2.5rem)',
                  fontWeight: 800,
                  margin: '0 0 8px',
                  color: '#FFFFFF',
                  letterSpacing: '0.5px'
                }}
              >
                MY ORDERS &amp; PAYMENT STATUS
              </h1>
              <p style={{ color: '#CBD5E1', maxWidth: '640px', margin: 0, fontSize: '0.96rem', lineHeight: 1.55 }}>
                Track your Khan Bike Modification orders, inspect payment verification status, or connect directly on WhatsApp for quick support.
              </p>
            </div>

            {orders.length > 0 && (
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  onClick={fetchMyOrders}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.2)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RefreshCw size={14} /> Refresh Status
                </button>
                <button
                  onClick={handleClearSession}
                  className="btn btn-sm"
                  style={{
                    backgroundColor: 'transparent',
                    color: '#F5A623',
                    border: '1px solid rgba(245, 166, 35, 0.45)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <LogOut size={14} /> Switch Account / Lock
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: '28px' }}>
        {/* Secure Order Verification / Lookup Panel */}
        <div
          className="card"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            padding: '22px 24px',
            marginBottom: '28px',
            border: '1px solid #E5E7EB',
            borderLeft: '4px solid #F5A623',
            boxShadow: '0 4px 16px rgba(10, 11, 14, 0.05)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0A0B0E', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} color="#F5A623" />
                {orders.length > 0 ? 'Find All Orders by Order ID & Mobile Verification' : 'Verify Your Order to View History'}
              </h2>
              <p style={{ fontSize: '0.86rem', color: '#6B7280', margin: 0 }}>
                Enter any of your Order IDs (e.g. <strong>KBM-123456-7890</strong>) and the mobile number used at checkout. Only your verified orders are shown.
              </p>
            </div>
            {scope === 'verified_phone' && (
              <span
                style={{
                  backgroundColor: '#ECFDF5',
                  color: '#047857',
                  border: '1px solid #A7F3D0',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '99px'
                }}
              >
                Phone Verified Session
              </span>
            )}
          </div>

          {lookupError && (
            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.86rem', fontWeight: 600 }}>
              {lookupError}
            </div>
          )}

          {lookupSuccess && (
            <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', color: '#047857', padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.86rem', fontWeight: 600 }}>
              {lookupSuccess}
            </div>
          )}

          <form
            onSubmit={handleVerifyLookup}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', alignItems: 'end' }}
          >
            <div>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Order ID</label>
              <input
                type="text"
                placeholder="e.g. KBM-123456-7890"
                value={lookupOrderNumber}
                onChange={(e) => setLookupOrderNumber(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Mobile Number</label>
              <input
                type="tel"
                placeholder="10-digit mobile number"
                value={lookupMobile}
                onChange={(e) => setLookupMobile(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={lookupLoading}
                className="btn"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  backgroundColor: '#0A0B0E',
                  color: '#F5A623',
                  border: '1px solid #F5A623',
                  fontWeight: 800,
                  height: '44px'
                }}
              >
                <Search size={16} />
                <span>{lookupLoading ? 'Verifying...' : 'Verify & Load My Orders'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Orders Listing */}
        {loading ? (
          <div className="card" style={{ padding: '60px 20px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
            <p style={{ color: '#6B7280', margin: 0 }}>Loading your verified orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="card" style={{ padding: '56px 24px', textAlign: 'center', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#0A0B0E', color: '#F5A623', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Lock size={28} />
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0A0B0E', marginBottom: '8px' }}>
              No Orders Loaded Yet
            </h3>
            <p style={{ color: '#6B7280', maxWidth: '460px', margin: '0 auto 22px', fontSize: '0.92rem' }}>
              Orders you place on this browser appear here automatically. Visiting from another device? Verify any Order ID and your phone number above to unlock all your orders securely.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Browse Motorcycle Accessories <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {orders.map((order) => {
              const isPendingWhatsApp = order.paymentMethod === 'whatsapp_upi' && order.paymentStatus === 'pending';
              const waHref = isPendingWhatsApp
                ? buildWhatsAppCheckoutUrl({ whatsappNumber, order, siteContent })
                : buildWhatsAppOrderSupportUrl({ whatsappNumber, order });

              return (
                <div
                  key={order._id}
                  className="card"
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E5E7EB',
                    overflow: 'hidden',
                    boxShadow: '0 4px 16px rgba(10, 11, 14, 0.04)'
                  }}
                >
                  {/* Order Card Header (Black & Gold Bar) */}
                  <div
                    style={{
                      backgroundColor: '#0A0B0E',
                      color: '#FFFFFF',
                      padding: '16px 22px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      borderBottom: '2px solid rgba(245, 166, 35, 0.35)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
                      <div>
                        <span style={{ fontSize: '0.72rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.7px', display: 'block' }}>
                          Order ID
                        </span>
                        <strong style={{ fontFamily: 'monospace', fontSize: '1.08rem', color: '#F5A623', letterSpacing: '0.5px' }}>
                          {order.orderNumber}
                        </strong>
                      </div>

                      <div style={{ borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: '16px' }}>
                        <span style={{ fontSize: '0.72rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.7px', display: 'block' }}>
                          Order Date
                        </span>
                        <strong style={{ fontSize: '0.88rem', color: '#F8FAFC' }}>
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </strong>
                      </div>

                      <div style={{ borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: '16px' }}>
                        <span style={{ fontSize: '0.72rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.7px', display: 'block' }}>
                          Payment Method
                        </span>
                        <strong style={{ fontSize: '0.88rem', color: '#F8FAFC' }}>
                          {formatPaymentMethodLabel(order.paymentMethod)}
                        </strong>
                      </div>
                    </div>

                    {/* Separate Payment & Order Status Badges */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <StatusBadge type="payment" status={order.paymentStatus} prefix="Payment: " />
                      <StatusBadge type="order" status={order.orderStatus} prefix="Order: " />
                    </div>
                  </div>

                  {/* Card Body: Products + Price Summary */}
                  <div style={{ padding: '20px 22px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '14px',
                            padding: '10px 14px',
                            backgroundColor: '#F9FAFB',
                            borderRadius: '10px',
                            border: '1px solid #E5E7EB',
                            flexWrap: 'wrap'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '200px' }}>
                            <img
                              src={item.image || '/logo.png'}
                              alt={item.name}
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
                            <div>
                              <strong style={{ color: '#0A0B0E', fontSize: '0.94rem', display: 'block' }}>{item.name}</strong>
                              <span style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                                ₹{Number(item.unitPrice || 0).toLocaleString('en-IN')} × {item.quantity} qty
                              </span>
                            </div>
                          </div>

                          <strong style={{ color: '#0A0B0E', fontSize: '1rem', fontWeight: 800 }}>
                            ₹{Number(item.lineTotal || 0).toLocaleString('en-IN')}
                          </strong>
                        </div>
                      ))}
                    </div>

                    {/* Footer Strip: Breakdown + Actions */}
                    <div
                      style={{
                        borderTop: '1px solid #E5E7EB',
                        paddingTop: '16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.88rem', color: '#4B5563' }}>
                        <span>
                          Subtotal: <strong style={{ color: '#0A0B0E' }}>₹{Number(order.subtotal || 0).toLocaleString('en-IN')}</strong>
                        </span>
                        <span>
                          Delivery:{' '}
                          <strong style={{ color: order.deliveryCharges === 0 ? '#059669' : '#0A0B0E' }}>
                            {order.deliveryCharges === 0 ? 'FREE' : `₹${Number(order.deliveryCharges || 0).toLocaleString('en-IN')}`}
                          </strong>
                        </span>
                        <span>
                          Final Total:{' '}
                          <strong style={{ color: '#D97706', fontSize: '1.15rem', fontWeight: 800 }}>
                            ₹{Number(order.finalTotal || 0).toLocaleString('en-IN')}
                          </strong>
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#6B7280' }}>
                          {order.fulfilmentType === 'pickup' ? <MapPin size={14} color="#F5A623" /> : <Truck size={14} color="#F5A623" />}
                          {order.fulfilmentType === 'pickup' ? 'Workshop Pickup' : 'Courier Delivery'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm"
                          style={{
                            backgroundColor: '#25D366',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            border: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          <MessageSquare size={15} /> Contact on WhatsApp
                        </a>

                        <Link
                          to={`/my-orders/${order.orderNumber}`}
                          className="btn btn-sm"
                          style={{
                            backgroundColor: '#0A0B0E',
                            color: '#F5A623',
                            border: '1px solid #F5A623',
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          View Details <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default MyOrdersPage;
