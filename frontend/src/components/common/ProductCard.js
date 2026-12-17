import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, ShoppingCart, Check, ShieldCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { useCart } from '../../context/CartContext';

const ProductCard = ({ product }) => {
  const { whatsappNumber } = useSite();
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const isUnpriced = Boolean(product.priceUnconfigured) || !product.withoutFittingPrice || product.withoutFittingPrice <= 0;
  const isOutOfStock = product.stock <= 0 && !isUnpriced;

  // Strikethrough Discount Calculation (Only when valid compareAtPrice exists and > sellingPrice)
  const hasDiscount = Boolean(
    product.compareAtPrice &&
    product.withoutFittingPrice &&
    product.compareAtPrice > product.withoutFittingPrice
  );
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.withoutFittingPrice) / product.compareAtPrice) * 100)
    : 0;

  const primaryImage = product.images && product.images.length > 0
    ? product.images[0]
    : '/images/products/image-unavailable.svg';

  const productWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi Khan Bike Modification, I am interested in "${product.name}" for ${product.bikeCategory || 'motorcycle'}.${isUnpriced ? ' Please share pricing & availability.' : ` Actual Selling Price: ₹${product.withoutFittingPrice?.toLocaleString('en-IN')}. Please confirm availability.`}`
  )}`;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (isOutOfStock || isUnpriced) return;
    addToCart(product, 'without_fitting', 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div
      className="card product-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '0',
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E5E7EB',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
        transition: 'all 0.25s ease'
      }}
    >
      {/* Product Image & Badges */}
      <div style={{ position: 'relative', height: '220px', background: '#F3F4F6', overflow: 'hidden' }}>
        <Link to={`/shop/${product.slug}`}>
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/products/image-unavailable.svg';
            }}
            style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '8px', transition: 'transform 0.4s ease' }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        </Link>

        {/* Gallery Photos Count Pill */}
        {product.images && product.images.length > 1 && (
          <span
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              backgroundColor: 'rgba(32, 33, 36, 0.78)',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '12px',
              backdropFilter: 'blur(4px)',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            📸 {product.images.length} photos
          </span>
        )}

        {/* Category Badge */}
        <span
          className="badge"
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            color: '#202124',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.06)',
            fontWeight: 700
          }}
        >
          {product.bikeCategory || product.categoryName || 'Accessory'}
        </span>

        {/* 304 Steel / Guarantee Badge */}
        {product.is304Steel && (
          <span
            className="badge"
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '12px',
              backgroundColor: '#202124',
              color: '#FFFFFF',
              fontSize: '0.68rem',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px'
            }}
          >
            <ShieldCheck size={12} color="#E87524" /> 304 Steel
          </span>
        )}

        {/* Discount Badge */}
        {hasDiscount && (
          <span
            className="badge"
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              backgroundColor: '#E87524',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.72rem',
              letterSpacing: '0.5px'
            }}
          >
            SAVE {discountPercent}%
          </span>
        )}

        {/* Out of Stock Badge */}
        {isOutOfStock && (
          <span
            className="badge badge-danger"
            style={{ position: 'absolute', top: '12px', right: '12px' }}
          >
            Out of Stock
          </span>
        )}
      </div>

      {/* Card Body */}
      <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
        <div>
          {/* Compatible Bike Brands Tags */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
            {(product.compatibleBrands || ['Universal']).slice(0, 3).map((brand, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: '0.72rem',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  background: '#F3F4F6',
                  color: '#4B5563',
                  fontWeight: 600,
                  border: '1px solid #E5E7EB'
                }}
              >
                {brand}
              </span>
            ))}
          </div>

          {/* Product Title */}
          <h3 style={{ fontSize: '1.05rem', marginBottom: '12px', lineHeight: '1.35', fontWeight: 700 }}>
            <Link to={`/shop/${product.slug}`} style={{ color: '#202124' }} className="hover-orange">
              {product.name}
            </Link>
          </h3>
        </div>

        <div>
          {/* Single Fixed Product Price */}
          <div
            style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '14px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.74rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>
                Price:
              </span>
              <div>
                {isUnpriced ? (
                  <span style={{ fontSize: '0.85rem', color: '#E87524', fontWeight: 700 }}>
                    Price on Request
                  </span>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {hasDiscount && (
                      <span style={{ fontSize: '0.82rem', color: '#9CA3AF', textDecoration: 'line-through' }}>
                        ₹{product.compareAtPrice?.toLocaleString('en-IN')}
                      </span>
                    )}
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: '800', fontSize: '1.2rem', color: 'var(--accent-orange)' }}>
                      ₹{product.withoutFittingPrice?.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 700, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ✓ Free Fitting Available
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link
              to={`/shop/${product.slug}`}
              className="btn btn-primary btn-sm"
              style={{ flex: 1, padding: '9px 12px', fontSize: '0.85rem' }}
            >
              View Details
            </Link>

            {!isOutOfStock && !isUnpriced && (
              <button
                onClick={handleQuickAdd}
                className="btn btn-secondary btn-sm"
                style={{
                  padding: '9px 12px',
                  color: justAdded ? '#059669' : '#202124',
                  borderColor: justAdded ? '#059669' : '#E5E7EB'
                }}
                title="Add to Cart"
                aria-label="Add to Cart"
              >
                {justAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
              </button>
            )}

            <a
              href={productWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ padding: '9px 12px', color: '#25D366' }}
              title="Inquire on WhatsApp"
              aria-label="Inquire on WhatsApp"
            >
              <MessageSquare size={16} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
