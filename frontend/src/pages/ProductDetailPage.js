import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Wrench, ShoppingBag, Check, ShieldCheck, MessageSquare, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useSite } from '../context/SiteContext';
import ProductCard from '../components/common/ProductCard';
import WhatsAppButton from '../components/common/WhatsAppButton';

const ProductDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { whatsappNumber } = useSite();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/products/${slug}`);
        if (res.success && res.product) {
          setProduct(res.product);
          setRelatedProducts(res.relatedProducts || []);
          setActiveImageIndex(0);
        }
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FA' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="pulse-orange" style={{ width: '48px', height: '48px', border: '3px solid #E87524', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px' }} />
          <p style={{ color: '#6B7280' }}>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: '#202124' }}>Product Not Found</h2>
        <p style={{ color: '#6B7280', margin: '16px 0 24px' }}>
          The motorcycle accessory you are looking for is either unavailable or has been moved.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Return to Catalogue
        </Link>
      </div>
    );
  }

  const isUnpriced = Boolean(product.priceUnconfigured) || !product.withoutFittingPrice || product.withoutFittingPrice <= 0;
  const isOutOfStock = product.stock <= 0 && !isUnpriced;

  // Strikethrough Reference Discount Check
  const hasDiscount = Boolean(
    product.compareAtPrice &&
    product.withoutFittingPrice &&
    product.compareAtPrice > product.withoutFittingPrice
  );
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.withoutFittingPrice) / product.compareAtPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    if (isOutOfStock || isUnpriced) return;

    addToCart(product, 'without_fitting', quantity, {
      brand: product.bikeCategory || '',
      model: ''
    });
    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 3000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock || isUnpriced) return;

    addToCart(product, 'without_fitting', quantity, {
      brand: product.bikeCategory || '',
      model: ''
    });
    navigate('/checkout');
  };

  // Phase 14: Context-aware WhatsApp message
  const whatsappMessage = `Hi Khan Bike Modification, I am interested in "${product.name}" for ${product.bikeCategory || 'motorcycle'}.${
    isUnpriced
      ? ' Please share price & availability.'
      : ` Fixed Price: ₹${product.withoutFittingPrice?.toLocaleString('en-IN')}. Free fitting available.`
  } Product Link: ${window.location.href}`;

  const productWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: '#F7F8FA', minHeight: '100vh' }}>
      <div className="container">
        {/* Breadcrumb / Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <Link
            to="/shop"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6B7280', fontSize: '0.9rem', fontWeight: 600 }}
            className="hover-orange"
          >
            <ArrowLeft size={16} /> Back to Accessories Catalogue
          </Link>
        </div>

        {/* Product Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', marginBottom: '60px' }}>
          {/* Left Column: Image Gallery */}
          <div>
            <div
              style={{
                position: 'relative',
                height: 'clamp(300px, 52vw, 440px)',
                borderRadius: '16px',
                overflow: 'hidden',
                backgroundColor: '#F3F4F6',
                border: '1px solid #E5E7EB',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
                marginBottom: '16px'
              }}
            >
              <img
                src={product.images?.[activeImageIndex] || product.images?.[0] || '/images/products/image-unavailable.svg'}
                alt={activeImageIndex === 0 ? product.name : `${product.name} — More Image ${activeImageIndex}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/products/image-unavailable.svg';
                }}
                style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '16px' }}
              />

              <span
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  backgroundColor: activeImageIndex === 0 ? 'rgba(17, 17, 17, 0.85)' : 'rgba(232, 117, 36, 0.94)',
                  color: activeImageIndex === 0 ? '#FBBF24' : '#FFFFFF',
                  border: activeImageIndex === 0 ? '1px solid rgba(251, 191, 36, 0.35)' : '1px solid rgba(255, 255, 255, 0.2)',
                  padding: '5px 11px',
                  borderRadius: '999px',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  letterSpacing: '0.3px',
                  backdropFilter: 'blur(4px)'
                }}
              >
                {activeImageIndex === 0
                  ? 'Main Image'
                  : `More Image ${activeImageIndex} of ${product.images.length - 1}`}
              </span>

              {hasDiscount && (
                <span
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    backgroundColor: '#E87524',
                    color: '#FFFFFF',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    letterSpacing: '0.5px'
                  }}
                >
                  SAVE {discountPercent}%
                </span>
              )}
            </div>

            {/* More Images Gallery Section */}
            {product.images && product.images.length > 1 && (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  borderRadius: '14px',
                  padding: '14px 16px'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    flexWrap: 'wrap',
                    gap: '8px'
                  }}
                >
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#202124', letterSpacing: '0.2px' }}>
                    More Images ({product.images.length - 1})
                  </span>
                  <span style={{ fontSize: '0.76rem', color: '#6B7280', fontWeight: 500 }}>
                    Click a thumbnail to preview
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {product.images.map((img, i) => {
                    const isSelected = activeImageIndex === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImageIndex(i)}
                        aria-label={i === 0 ? 'View Main Product Image' : `View More Image ${i}`}
                        style={{
                          position: 'relative',
                          width: '74px',
                          height: '74px',
                          borderRadius: '10px',
                          overflow: 'hidden',
                          border: isSelected ? '2px solid #E87524' : '1px solid #E5E7EB',
                          boxShadow: isSelected ? '0 0 0 2px rgba(232, 117, 36, 0.18)' : 'none',
                          backgroundColor: '#F3F4F6',
                          padding: '4px',
                          cursor: 'pointer',
                          flexShrink: 0,
                          transition: 'border-color 0.15s ease, transform 0.15s ease'
                        }}
                      >
                        <img
                          src={img}
                          alt={i === 0 ? `${product.name} main view` : `${product.name} photo ${i}`}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/images/products/image-unavailable.svg';
                          }}
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                        {i === 0 && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              backgroundColor: 'rgba(17, 17, 17, 0.82)',
                              color: '#FBBF24',
                              fontSize: '0.62rem',
                              fontWeight: 800,
                              textAlign: 'center',
                              padding: '2px 0',
                              letterSpacing: '0.4px'
                            }}
                          >
                            MAIN
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Information, Pricing & Order Action */}
          <div>
            {/* Category & Guarantee Badges */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '12px' }}>
              <span className="badge" style={{ backgroundColor: '#FFFFFF', color: '#202124', border: '1px solid #E5E7EB', fontWeight: 700 }}>
                {product.bikeCategory || product.categoryName || 'Accessory'}
              </span>

              {product.is304Steel && (
                <span className="badge" style={{ backgroundColor: '#202124', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ShieldCheck size={13} color="#E87524" /> 304 Stainless Steel
                </span>
              )}

              {product.hasRustingGuarantee && (
                <span className="badge" style={{ backgroundColor: 'rgba(232, 117, 36, 0.1)', color: '#E87524', border: '1px solid rgba(232, 117, 36, 0.3)', fontWeight: 700 }}>
                  Lifetime Rusting Guarantee
                </span>
              )}

              {isOutOfStock ? (
                <span className="badge badge-danger">Out of Stock</span>
              ) : !isUnpriced && (
                <span className="badge badge-success">In Stock ({product.stock} available)</span>
              )}
            </div>

            {/* Product Title */}
            <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.3rem)', marginBottom: '14px', lineHeight: 1.25, color: '#202124', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
              {product.name}
            </h1>

            {/* Compatible Bike Models */}
            <div style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '0.85rem', color: '#6B7280', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                Compatible Motorcycles:
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {(product.compatibleModels || product.compatibleBrands || ['Universal']).map((model, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: '#FFFFFF',
                      border: '1px solid #E5E7EB',
                      color: '#202124',
                      fontWeight: 600
                    }}
                  >
                    {model}
                  </span>
                ))}
              </div>
            </div>

            {/* ========================================================
                SINGLE FIXED PRICE DISPLAY & FREE FITTING PROMOTION
                ======================================================== */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ background: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)' }}>
                <span style={{ fontSize: '0.8rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  Product Price:
                </span>

                {isUnpriced ? (
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#E87524', margin: '4px 0' }}>
                    Price on Request
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', margin: '4px 0 10px' }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-orange)' }}>
                      ₹{product.withoutFittingPrice?.toLocaleString('en-IN')}
                    </span>
                    {hasDiscount && (
                      <>
                        <span style={{ fontSize: '1.2rem', color: '#9CA3AF', textDecoration: 'line-through' }}>
                          ₹{product.compareAtPrice?.toLocaleString('en-IN')}
                        </span>
                        <span className="badge badge-success" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                          {discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Free Fitting Promotional Banner */}
                <div
                  style={{
                    backgroundColor: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '10px'
                  }}
                >
                  <Wrench size={16} color="#059669" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#065F46', letterSpacing: '0.3px' }}>
                    FREE FITTING AVAILABLE ON ALL ACCESSORIES!
                  </span>
                </div>
              </div>
            </div>

            {/* Quantity & Action Buttons */}
            {isUnpriced ? (
              <div style={{ marginBottom: '28px' }}>
                <p style={{ fontSize: '0.9rem', color: '#6B7280', marginBottom: '12px' }}>
                  Price for this accessory is available on request. Please contact our shop team directly via WhatsApp to inquire about current rates and order placement.
                </p>
                <a
                  href={productWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{
                    padding: '14px 28px',
                    fontSize: '1rem',
                    backgroundColor: '#25D366',
                    borderColor: '#25D366',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <MessageSquare size={18} /> Inquire About Price on WhatsApp
                </a>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '28px' }}>
                {/* Quantity */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    background: '#FFFFFF',
                    overflow: 'hidden'
                  }}
                >
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{ width: '40px', height: '44px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#202124' }}
                  >
                    -
                  </button>
                  <span style={{ width: '44px', textAlign: 'center', fontWeight: 700, color: '#202124' }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock || 10, quantity + 1))}
                    style={{ width: '40px', height: '44px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#202124' }}
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className="btn btn-secondary"
                  style={{
                    padding: '14px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    color: addedSuccess ? '#059669' : '#202124',
                    borderColor: addedSuccess ? '#059669' : '#E5E7EB'
                  }}
                >
                  {addedSuccess ? <Check size={18} /> : <ShoppingBag size={18} />}
                  {addedSuccess ? 'Added to Cart!' : 'Add to Cart'}
                </button>

                {/* Buy Now */}
                <button
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="btn btn-primary"
                  style={{ padding: '14px 32px', fontWeight: 700 }}
                >
                  Buy Now
                </button>
              </div>
            )}

            {/* Direct WhatsApp Consultation */}
            <a
              href={productWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{
                width: '100%',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: '#25D366',
                borderColor: '#E5E7EB',
                marginBottom: '32px'
              }}
            >
              <MessageSquare size={18} /> Inquire About This Accessory on WhatsApp
            </a>

            {/* Description & Specifications */}
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '24px', border: '1px solid #E5E7EB' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#202124', marginBottom: '12px' }}>
                Product Description
              </h3>
              <p style={{ color: '#4B5563', lineHeight: 1.65, fontSize: '0.94rem', marginBottom: '20px' }}>
                {product.description}
              </p>

              {product.specifications && product.specifications.length > 0 && (
                <>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#202124', marginBottom: '10px' }}>
                    Specifications & Technical Details
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                    {product.specifications.map((spec, i) => (
                      <div key={i} style={{ background: '#F9FAFB', padding: '8px 12px', borderRadius: '6px', border: '1px solid #E5E7EB' }}>
                        <span style={{ fontSize: '0.75rem', color: '#6B7280', display: 'block' }}>{spec.key}</span>
                        <strong style={{ fontSize: '0.85rem', color: '#202124' }}>{spec.value}</strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '40px' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#202124', marginBottom: '20px' }}>
              Related Accessories for {product.bikeCategory || 'Your Motorcycle'}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {relatedProducts.slice(0, 4).map((rp) => (
                <ProductCard key={rp._id} product={rp} />
              ))}
            </div>
          </div>
        )}
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default ProductDetailPage;
