import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Wrench, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import WhatsAppButton from '../components/common/WhatsAppButton';

const CartPage = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    syncCartWithCatalogue,
    subtotal,
    totalDeliveryCharges,
    totalCount
  } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (cartItems.length > 0) {
      syncCartWithCatalogue();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
          }}
        >
          <ShoppingBag size={36} color="var(--accent-orange)" />
        </div>
        <h2 style={{ fontSize: '2rem', marginBottom: '12px', color: '#202124', fontWeight: 800 }}>Your Cart is Empty</h2>
        <p style={{ color: '#6B7280', marginBottom: '28px', maxWidth: '460px', margin: '0 auto 28px' }}>
          Explore our motorcycle accessories catalogue. Enjoy free fitting on all accessories at our workshop or direct door delivery.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Explore Accessories Catalogue <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#202124', marginBottom: '6px' }}>
              Shopping Cart
            </h1>
            <p style={{ color: '#6B7280' }}>
              {totalCount} item{totalCount !== 1 ? 's' : ''} ready for review
            </p>
          </div>

          <button onClick={clearCart} className="btn btn-secondary btn-sm" style={{ color: 'var(--accent-red)' }}>
            Clear Entire Cart
          </button>
        </div>

        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            borderRadius: '10px',
            padding: '12px 18px',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <Wrench size={16} color="#059669" />
          <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#065F46' }}>
            FREE FITTING AVAILABLE ON ALL ACCESSORIES!
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', alignItems: 'flex-start' }}>
          {/* Left Column: Cart Items Table/Cards */}
          <div style={{ flex: '2' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cartItems.map((item) => {
                return (
                  <div
                    key={`${item.productId}-${item.selectedOption}`}
                    className="card"
                    style={{
                      padding: '20px',
                      display: 'flex',
                      gap: '20px',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      borderLeft: '4px solid var(--accent-orange)'
                    }}
                  >
                    {/* Item Thumbnail */}
                    <div style={{ width: '90px', height: '90px', borderRadius: '8px', overflow: 'hidden', background: '#F3F4F6', flexShrink: 0, border: '1px solid #E5E7EB' }}>
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '4px' }} />
                    </div>

                    {/* Item Info */}
                    <div style={{ flex: '1', minWidth: '200px' }}>
                      <h4 style={{ fontSize: '1.05rem', marginBottom: '6px', fontWeight: 700 }}>
                        <Link to={`/shop/${item.slug}`} style={{ color: '#202124' }} className="hover-orange">
                          {item.name}
                        </Link>
                      </h4>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <span className="badge badge-success" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                          ✓ Free Fitting Available
                        </span>
                      </div>

                      <div style={{ fontSize: '0.9rem', color: '#6B7280' }}>
                        Price: <strong style={{ color: 'var(--accent-orange)' }}>₹{item.unitPrice.toLocaleString('en-IN')}</strong>
                        {' • '}
                        {Number(item.deliveryCharges || 0) > 0 ? (
                          <span style={{ color: '#D97706', fontWeight: 600 }}>
                            Delivery: ₹{Number(item.deliveryCharges).toLocaleString('en-IN')} × {item.quantity} = ₹{(Number(item.deliveryCharges) * item.quantity).toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span style={{ color: '#059669', fontWeight: 600 }}>Free Delivery (₹0)</span>
                        )}
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: '#FFFFFF',
                        border: '1px solid #E5E7EB',
                        borderRadius: '6px'
                      }}
                    >
                      <button
                        onClick={() => updateQuantity(item.productId, item.selectedOption, item.quantity - 1)}
                        style={{ background: 'none', border: 'none', color: '#202124', width: '32px', height: '36px', cursor: 'pointer', fontSize: '1.1rem' }}
                      >
                        -
                      </button>
                      <span style={{ width: '30px', textAlign: 'center', fontWeight: 700, color: '#202124' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.selectedOption, item.quantity + 1)}
                        style={{ background: 'none', border: 'none', color: '#202124', width: '32px', height: '36px', cursor: 'pointer', fontSize: '1.1rem' }}
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>

                    {/* Line Total */}
                    <div style={{ textAlign: 'right', minWidth: '90px' }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem', fontWeight: 800, color: '#202124' }}>
                        ₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}
                      </div>
                    </div>

                    {/* Remove Item */}
                    <button
                      onClick={() => removeFromCart(item.productId, item.selectedOption)}
                      style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: '6px' }}
                      title="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Order Summary Card */}
          <div style={{ flex: '1' }}>
            <div className="card" style={{ padding: '28px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', borderBottom: '1px solid #E5E7EB', paddingBottom: '14px', color: '#202124', fontWeight: 800 }}>
                Order Summary
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Subtotal</span>
                  <strong style={{ color: '#202124' }}>₹{subtotal.toLocaleString('en-IN')}</strong>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Delivery Charges</span>
                  <strong style={{ color: totalDeliveryCharges === 0 ? '#059669' : '#202124' }}>
                    {totalDeliveryCharges === 0 ? '₹0 (FREE)' : `₹${totalDeliveryCharges.toLocaleString('en-IN')}`}
                  </strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #E5E7EB', paddingTop: '16px', marginBottom: '24px' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#202124' }}>Estimated Total</span>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-orange)' }}>
                  ₹{(subtotal + totalDeliveryCharges).toLocaleString('en-IN')}
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px', marginBottom: '14px' }}
              >
                Proceed to Checkout <ArrowRight size={18} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#6B7280', fontSize: '0.82rem' }}>
                <ShieldCheck size={16} color="var(--accent-orange)" />
                <span>Verified Price Protection & Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Button */}
      <WhatsAppButton />
    </div>
  );
};

export default CartPage;
