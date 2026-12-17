import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, Truck, Banknote, AlertCircle, ArrowLeft, Lock, MessageSquare, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import api, { setCustomerToken } from '../services/api';
import { buildWhatsAppCheckoutUrl } from '../utils/whatsappPayment';

const CheckoutPage = () => {
  const { cartItems, subtotal, totalDeliveryCharges, clearCart, syncCartWithCatalogue } = useCart();
  const { siteContent, whatsappNumber } = useSite();
  const navigate = useNavigate();

  useEffect(() => {
    if (cartItems.length > 0) {
      syncCartWithCatalogue();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Form State
  const [customer, setCustomer] = useState({
    name: '',
    mobile: '',
    email: ''
  });

  const [fulfilmentType, setFulfilmentType] = useState('delivery'); // 'delivery' | 'pickup'
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [bikeDetails, setBikeDetails] = useState({
    brand: '',
    model: '',
    regNumber: ''
  });

  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('whatsapp_upi'); // 'whatsapp_upi' | 'cod'
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Stable per-checkout idempotency key to prevent duplicate orders on repeated Pay Now clicks
  const idempotencyKeyRef = useRef(`kbm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
  const createdOrderRef = useRef(null);

  // Product-wise Delivery Charge Calculation (sum of unit deliveryCharges * quantity for delivery)
  const deliveryCharge = fulfilmentType === 'delivery' ? totalDeliveryCharges : 0;
  const deliveryBreakdownItems = cartItems
    .map((item) => {
      const unitDelivery = Math.max(0, Number(item.deliveryCharges) || 0);
      return {
        name: item.name,
        quantity: item.quantity,
        unitDelivery,
        lineDelivery: unitDelivery * item.quantity
      };
    })
    .filter((entry) => entry.unitDelivery > 0);

  const finalTotal = subtotal + deliveryCharge;

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>No Items to Checkout</h2>
        <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px' }}>
          Please add motorcycle accessories to your cart before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Return to Shop
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setProcessing(true);

    try {
      // 1. Submit Order to Backend for Strict Server-Side Validation (reuses existing order if already created)
      let createdOrder = createdOrderRef.current;

      if (!createdOrder) {
        const orderPayload = {
          customer,
          items: cartItems,
          fulfilmentType,
          shippingAddress: fulfilmentType === 'delivery' ? shippingAddress : {},
          bikeDetails,
          orderNotes,
          paymentMethod,
          idempotencyKey: idempotencyKeyRef.current
        };

        const orderRes = await api.post('/orders', orderPayload);

        if (!orderRes.success || !orderRes.order) {
          throw new Error(orderRes.message || 'Failed to initialize order');
        }

        if (orderRes.customerToken) {
          setCustomerToken(orderRes.customerToken);
        }

        createdOrder = orderRes.order;
        createdOrderRef.current = createdOrder;
      }

      // 2. WhatsApp + UPI Payment Flow (Default)
      if (paymentMethod === 'whatsapp_upi') {
        const waUrl = buildWhatsAppCheckoutUrl({
          whatsappNumber,
          order: createdOrder,
          siteContent
        });

        window.open(waUrl, '_blank', 'noopener,noreferrer');
        clearCart();
        navigate(`/order-confirmation/${createdOrder.orderNumber}`, {
          state: { fromWhatsAppPay: true }
        });
        return;
      }

      // 3. Cash on Delivery / Pay at Shop
      clearCart();
      navigate(`/order-confirmation/${createdOrder.orderNumber}`);
    } catch (err) {
      console.error('Checkout error:', err);
      setErrorMsg(err.message || 'Failed to place order. Please review your details.');
      setProcessing(false);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container">
        <div style={{ marginBottom: '28px' }}>
          <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6B7280', fontSize: '0.9rem', fontWeight: 600 }} className="hover-orange">
            <ArrowLeft size={16} /> Back to Cart
          </Link>
          <h1 style={{ fontSize: '2.3rem', fontWeight: 800, color: '#202124', marginTop: '8px' }}>
            Guest Checkout
          </h1>
          <p style={{ color: '#6B7280' }}>
            No customer registration required. All order prices are validated securely on our server.
          </p>
        </div>

        {errorMsg && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: 'var(--accent-red)', padding: '16px', borderRadius: '8px', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '32px', alignItems: 'flex-start' }}>
            {/* Left Column: Guest Details & Fulfilment */}
            <div style={{ flex: '2', display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* 1. Customer Contact Details */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#202124', fontWeight: 700 }}>
                  <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-orange)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 800 }}>1</span>
                  Customer Information
                </h3>

                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Mobile Number (for Order Updates & WhatsApp) *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={customer.mobile}
                      onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address (Optional)</label>
                    <input
                      type="email"
                      placeholder="receipt@email.com"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Fulfilment Preference: Workshop Pickup vs Delivery */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#202124', fontWeight: 700 }}>
                  <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-orange)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 800 }}>2</span>
                  Fulfilment Method
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                  {/* Option A: Workshop Pickup */}
                  <div
                    onClick={() => setFulfilmentType('pickup')}
                    style={{
                      background: fulfilmentType === 'pickup' ? '#FFF5ED' : '#FFFFFF',
                      border: fulfilmentType === 'pickup' ? '2px solid var(--accent-orange)' : '1px solid #E5E7EB',
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <MapPin size={18} color="var(--accent-orange)" />
                      <strong style={{ color: '#202124' }}>Workshop Pickup</strong>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      Free • Collect or get fitted at Khan Bike Modification studio.
                    </p>
                  </div>

                  {/* Option B: Doorstep Delivery */}
                  <div
                    onClick={() => setFulfilmentType('delivery')}
                    style={{
                      background: fulfilmentType === 'delivery' ? '#FFF5ED' : '#FFFFFF',
                      border: fulfilmentType === 'delivery' ? '2px solid var(--accent-orange)' : '1px solid #E5E7EB',
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <Truck size={18} color="var(--accent-orange)" />
                      <strong style={{ color: '#202124' }}>Doorstep Delivery</strong>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      {totalDeliveryCharges === 0
                        ? 'FREE Shipping (₹0 across selected items)'
                        : `₹${totalDeliveryCharges.toLocaleString('en-IN')} calculated by product & qty`}
                    </p>
                  </div>
                </div>



                {/* Shipping Address Fields (If Delivery Selected) */}
                {fulfilmentType === 'delivery' && (
                  <div>
                    <div className="form-group">
                      <label className="form-label">Street Address *</label>
                      <input
                        type="text"
                        required
                        placeholder="House / Flat No., Road, Landmark"
                        value={shippingAddress.street}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                        className="form-input"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px' }}>
                      <div className="form-group">
                        <label className="form-label">City *</label>
                        <input
                          type="text"
                          required
                          placeholder="City"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">State *</label>
                        <input
                          type="text"
                          required
                          placeholder="State"
                          value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">PIN Code *</label>
                        <input
                          type="text"
                          required
                          placeholder="6-digit PIN"
                          value={shippingAddress.pincode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value })}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Motorcycle Information */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '10px', color: '#202124', fontWeight: 700 }}>
                  <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-orange)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 800 }}>3</span>
                  Motorcycle Information <span style={{ color: '#6B7280', fontSize: '0.85rem', fontWeight: 400 }}>(Optional - ensures perfect compatibility)</span>
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Bike Brand</label>
                    <input
                      type="text"
                      placeholder="e.g. Royal Enfield / Yamaha"
                      value={bikeDetails.brand}
                      onChange={(e) => setBikeDetails({ ...bikeDetails, brand: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Bike Model & Year</label>
                    <input
                      type="text"
                      placeholder="e.g. Hunter 350 (2024)"
                      value={bikeDetails.model}
                      onChange={(e) => setBikeDetails({ ...bikeDetails, model: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Reg. Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. DL 01 AB 1234"
                      value={bikeDetails.regNumber}
                      onChange={(e) => setBikeDetails({ ...bikeDetails, regNumber: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '16px', marginBottom: 0 }}>
                  <label className="form-label">Special Order Notes</label>
                  <textarea
                    placeholder="Any specific requests or instructions for our technicians..."
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    className="form-textarea"
                    style={{ minHeight: '80px' }}
                  />
                </div>
              </div>

              {/* 4. Payment Method Choice */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#202124', fontWeight: 700 }}>
                  <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-orange)', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 800 }}>4</span>
                  Payment Option
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {/* Primary: WhatsApp & UPI Payment */}
                  <div
                    onClick={() => setPaymentMethod('whatsapp_upi')}
                    style={{
                      background: paymentMethod === 'whatsapp_upi' ? '#FFF7ED' : '#FFFFFF',
                      border: paymentMethod === 'whatsapp_upi' ? '2px solid #E87524' : '1px solid #E5E7EB',
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <MessageSquare size={18} color="#25D366" />
                      <strong style={{ color: '#202124' }}>Pay via WhatsApp (UPI)</strong>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                      Send order on WhatsApp, receive KBM UPI ID / QR Code, and share payment screenshot
                    </span>
                  </div>

                  {/* Cash on Delivery / Pay at Workshop */}
                  <div
                    onClick={() => setPaymentMethod('cod')}
                    style={{
                      background: paymentMethod === 'cod' ? '#FFF5ED' : '#FFFFFF',
                      border: paymentMethod === 'cod' ? '2px solid var(--accent-orange)' : '1px solid #E5E7EB',
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <Banknote size={18} color="var(--accent-orange)" />
                      <strong style={{ color: '#202124' }}>Pay at Workshop / COD</strong>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                      Pay in cash or UPI when collecting parts or upon delivery
                    </span>
                  </div>
                </div>

                {paymentMethod === 'whatsapp_upi' && (
                  <div
                    style={{
                      marginTop: '16px',
                      padding: '14px 16px',
                      borderRadius: '10px',
                      backgroundColor: '#0A0B0E',
                      border: '1px solid rgba(245, 166, 35, 0.35)',
                      color: '#E2E8F0',
                      fontSize: '0.84rem',
                      lineHeight: 1.5
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#F5A623', fontWeight: 700, marginBottom: '4px' }}>
                      <ShieldCheck size={16} /> How WhatsApp Payment Works:
                    </div>
                    Clicking <strong>Pay Now</strong> creates your order with <em>Pending Payment</em> status and opens KBM&apos;s official WhatsApp with your complete order summary. Send the message to receive our UPI ID or QR Code, complete your payment, and share the payment screenshot or UTR number in the chat for manual verification.
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Order Review Breakdown */}
            <div style={{ flex: '1' }}>
              <div className="card" style={{ padding: '24px', position: 'sticky', top: '90px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', borderBottom: '1px solid #E5E7EB', paddingBottom: '12px', color: '#202124', fontWeight: 800 }}>
                  Items in Order ({cartItems.length})
                </h3>

                {/* Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '280px', overflowY: 'auto', marginBottom: '20px' }}>
                  {cartItems.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '42px', height: '42px', borderRadius: '6px', overflow: 'hidden', background: '#F3F4F6', flexShrink: 0, border: '1px solid #E5E7EB' }}>
                          <img
                            src={item.image || '/images/products/image-unavailable.svg'}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = '/images/products/image-unavailable.svg';
                            }}
                            style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '2px' }}
                          />
                        </div>
                        <div>
                          <strong style={{ color: '#202124', display: 'block' }}>{item.name}</strong>
                          <span style={{ fontSize: '0.78rem', color: '#6B7280' }}>
                            Qty: {item.quantity}
                            {fulfilmentType === 'delivery' && Number(item.deliveryCharges || 0) > 0 && (
                              <> • Delivery: ₹{Number(item.deliveryCharges).toLocaleString('en-IN')} × {item.quantity} = ₹{(Number(item.deliveryCharges) * item.quantity).toLocaleString('en-IN')}</>
                            )}
                          </span>
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, color: '#202124', whiteSpace: 'nowrap' }}>
                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Financial Breakdown */}
                <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', fontSize: '0.9rem' }}>
                    <span>Subtotal</span>
                    <strong style={{ color: '#202124' }}>₹{subtotal.toLocaleString('en-IN')}</strong>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280', fontSize: '0.9rem' }}>
                    <span>Delivery Charges</span>
                    <strong style={{ color: deliveryCharge === 0 ? '#059669' : '#202124' }}>
                      {deliveryCharge === 0 ? '₹0 (FREE)' : `₹${deliveryCharge.toLocaleString('en-IN')}`}
                    </strong>
                  </div>

                  {fulfilmentType === 'delivery' && deliveryBreakdownItems.length > 0 && (
                    <div
                      style={{
                        backgroundColor: '#F9FAFB',
                        border: '1px solid #E5E7EB',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                        Delivery Breakdown
                      </span>
                      {deliveryBreakdownItems.map((entry, idx) => (
                        <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#6B7280', gap: '8px' }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {entry.name} (₹{entry.unitDelivery.toLocaleString('en-IN')} × {entry.quantity})
                          </span>
                          <strong style={{ color: '#202124', whiteSpace: 'nowrap' }}>
                            ₹{entry.lineDelivery.toLocaleString('en-IN')}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #E5E7EB', paddingTop: '14px' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#202124' }}>Final Total Amount</span>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-orange)' }}>
                      ₹{finalTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Submit Order Button */}
                <button
                  type="submit"
                  disabled={processing}
                  className="btn btn-block btn-lg"
                  style={{
                    borderRadius: '10px',
                    background: paymentMethod === 'whatsapp_upi'
                      ? 'linear-gradient(135deg, #F5A623 0%, #E87524 100%)'
                      : 'var(--accent-orange)',
                    color: paymentMethod === 'whatsapp_upi' ? '#0A0B0E' : '#FFFFFF',
                    fontWeight: 800,
                    border: 'none',
                    boxShadow: '0 4px 14px rgba(232, 117, 36, 0.35)'
                  }}
                >
                  {paymentMethod === 'whatsapp_upi' ? <MessageSquare size={18} /> : <Lock size={18} />}
                  <span>
                    {processing
                      ? 'Initializing Order...'
                      : paymentMethod === 'whatsapp_upi'
                      ? 'Pay Now'
                      : 'Confirm Order'}
                  </span>
                </button>

                <p style={{ textAlign: 'center', color: '#9CA3AF', fontSize: '0.75rem', marginTop: '14px' }}>
                  By placing this order you agree to workshop terms & return policies.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
