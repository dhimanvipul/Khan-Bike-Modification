import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, PackageX, ShieldCheck, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/common/ProductCard';
import WhatsAppButton from '../components/common/WhatsAppButton';
import { useSite } from '../context/SiteContext';

const ITEMS_PER_PAGE = 12;

// Strictly the 6 Supported Motorcycles + Additional Accessories (Phase 1, Phase 5, Phase 6)
const OFFICIAL_CATEGORIES = [
  { label: 'All Accessories', slug: 'all', count: '46' },
  { label: 'Bullet', slug: 'bullet', count: '6' },
  { label: 'Splendor', slug: 'splendor', count: '10' },
  { label: 'HF Deluxe', slug: 'hf-deluxe', count: '10' },
  { label: 'CD Deluxe', slug: 'cd-deluxe', count: '10' },
  { label: 'Platina', slug: 'platina', count: '2' },
  { label: 'Pulsar', slug: 'pulsar', count: '2' },
  { label: 'Additional Accessories', slug: 'additional-accessories', count: '6' }
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { whatsappNumber } = useSite();
  const productsSectionRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters from URL
  const selectedBike = searchParams.get('bike') || searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('search') || '';
  const sortOption = searchParams.get('sort') || 'newest';
  const inStock = searchParams.get('inStock') || 'false';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  // Local immediate input state so rapid typing never drops characters during URL sync
  const [searchInput, setSearchInput] = useState(searchQuery);

  // Keep local input synced only when URL search param changes externally (e.g. Reset Filters)
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  // Debounce pushing local searchInput into URL searchParams and reset to page 1 on new search
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    if (trimmedInput === searchQuery.trim()) return undefined;
    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev);
        if (trimmedInput) {
          newParams.set('search', trimmedInput);
        } else {
          newParams.delete('search');
        }
        newParams.set('page', '1');
        return newParams;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, searchQuery, setSearchParams]);

  // Fetch products whenever filters change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedBike && selectedBike !== 'all') {
          // If selectedBike matches one of the slugs or names
          const match = OFFICIAL_CATEGORIES.find(
            c => c.slug.toLowerCase() === selectedBike.toLowerCase() || c.label.toLowerCase() === selectedBike.toLowerCase()
          );
          if (match && match.slug !== 'all') {
            params.append('category', match.slug);
          } else {
            params.append('category', selectedBike);
          }
        }
        if (searchQuery) params.append('search', searchQuery);
        if (sortOption) params.append('sort', sortOption);
        if (inStock === 'true') params.append('inStock', 'true');
        params.append('page', page);
        params.append('limit', ITEMS_PER_PAGE);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.success) {
          setProducts(res.products || []);
          setTotalPages(Math.max(1, res.totalPages || 1));
          setTotalCount(res.total || 0);
        }
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedBike, searchQuery, sortOption, inStock, page]);

  const updateCategoryFilter = (slug) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      if (slug && slug !== 'all') {
        newParams.set('category', slug);
        newParams.delete('bike');
      } else {
        newParams.delete('category');
        newParams.delete('bike');
      }
      newParams.set('page', '1');
      return newParams;
    });
  };

  const updateParam = (key, value) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      if (value && value !== 'all' && value !== '') {
        newParams.set(key, String(value));
      } else {
        newParams.delete(key);
      }
      newParams.set('page', '1');
      return newParams;
    });
  };

  const handlePageChange = (targetPage) => {
    const nextPage = Math.min(Math.max(1, Number(targetPage) || 1), totalPages);
    if (nextPage === page) return;

    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set('page', String(nextPage));
      return newParams;
    });

    if (productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const activeCategoryObj = OFFICIAL_CATEGORIES.find(
    c => c.slug.toLowerCase() === selectedBike.toLowerCase() || c.label.toLowerCase() === selectedBike.toLowerCase()
  ) || OFFICIAL_CATEGORIES[0];

  const customOrderWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hi Khan Bike Modification, I am looking for parts for another motorcycle model. Could you please check availability and arrange it on order?'
  )}`;

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: '#F7F8FA', minHeight: '100vh' }}>
      <div className="container">
        {/* Page Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#E87524', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '8px' }}>
            <ShieldCheck size={16} /> Genuine 304-Grade Stainless Steel & Dedicated Motorcycle Parts
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.7rem)', fontWeight: 900, color: '#202124', marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>
            Motorcycle Accessories Catalogue
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1.05rem', maxWidth: '800px', lineHeight: 1.6 }}>
            Precision-engineered 304-grade stainless steel engine covers, leg guards, mud guards, and stands tailored specifically for Royal Enfield Bullet, Hero Splendor, HF Deluxe, CD Deluxe, Bajaj Platina, and Pulsar.
          </p>
        </div>

        {/* Promotional Free Fitting Banner */}
        <div
          style={{
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            borderRadius: '10px',
            padding: '12px 20px',
            marginBottom: '28px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 2px 6px rgba(5, 150, 105, 0.06)'
          }}
        >
          <span style={{ backgroundColor: '#059669', color: '#FFFFFF', padding: '3px 8px', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 800 }}>
            NOTICE
          </span>
          <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#065F46' }}>
            FREE FITTING AVAILABLE ON ALL ACCESSORIES!
          </span>
        </div>

        {/* Filter Controls Card */}
        <div
          className="card"
          style={{
            padding: '24px',
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E5E7EB',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
            marginBottom: '32px'
          }}
        >
          {/* Top Row: Search & Sort */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '20px' }}>
            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <Search size={18} color="#9CA3AF" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              <input
                type="text"
                placeholder="Search accessories (e.g. Engine Cover, Leg Guard, Stand)..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '42px', backgroundColor: '#F9FAFB' }}
              />
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortOption}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="form-input"
              style={{ backgroundColor: '#F9FAFB' }}
            >
              <option value="newest">Sort By: Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>

          {/* Motorcycle Category Tabs (Phase 1: Strictly Bullet, Splendor, HF Deluxe, CD Deluxe, Platina, Pulsar, Additional) */}
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#4B5563', textTransform: 'uppercase', marginBottom: '10px' }}>
              Select Motorcycle Model:
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {OFFICIAL_CATEGORIES.map((cat) => {
                const isActive =
                  selectedBike.toLowerCase() === cat.slug.toLowerCase() ||
                  selectedBike.toLowerCase() === cat.label.toLowerCase();

                return (
                  <button
                    key={cat.slug}
                    onClick={() => updateCategoryFilter(cat.slug)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: isActive ? '1px solid #E87524' : '1px solid #E5E7EB',
                      backgroundColor: isActive ? '#E87524' : '#F9FAFB',
                      color: isActive ? '#FFFFFF' : '#202124',
                      fontSize: '0.85rem',
                      fontWeight: isActive ? 700 : 500,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span>{cat.label}</span>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        padding: '1px 6px',
                        borderRadius: '10px',
                        backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#E5E7EB',
                        color: isActive ? '#FFFFFF' : '#4B5563',
                        fontWeight: 700
                      }}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Filter Indicators & Reset */}
          {(selectedBike !== 'all' || searchQuery) && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '18px', paddingTop: '16px', borderTop: '1px solid #E5E7EB' }}>
              <div style={{ fontSize: '0.85rem', color: '#4B5563' }}>
                Active Filter: <strong style={{ color: '#E87524' }}>{activeCategoryObj.label}</strong>
                {searchQuery && <> • Keyword: <strong>"{searchQuery}"</strong></>}
              </div>

              <button
                onClick={handleResetFilters}
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', padding: '6px 12px' }}
              >
                <RotateCcw size={14} /> Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Products Count Indicator & Scroll Anchor */}
        <div
          ref={productsSectionRef}
          style={{
            scrollMarginTop: '128px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '20px'
          }}
        >
          <span style={{ fontSize: '0.92rem', color: '#6B7280' }}>
            {totalCount > 0 ? (
              <>
                Showing{' '}
                <strong style={{ color: '#202124' }}>
                  {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min((page - 1) * ITEMS_PER_PAGE + products.length, totalCount)}
                </strong>{' '}
                of <strong style={{ color: '#202124' }}>{totalCount}</strong> verified accessories
              </>
            ) : (
              <>
                Showing <strong style={{ color: '#202124' }}>0</strong> accessories
              </>
            )}
          </span>
          {totalPages > 1 && (
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4B5563' }}>
              Page <strong style={{ color: '#D97706' }}>{page}</strong> of {totalPages}
            </span>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div style={{ padding: '80px', textAlign: 'center', color: '#6B7280' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Loading verified accessories catalogue...</div>
          </div>
        ) : products.length === 0 ? (
          <div
            className="card"
            style={{
              padding: '60px 24px',
              textAlign: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px solid #E5E7EB'
            }}
          >
            <PackageX size={48} color="#9CA3AF" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#202124', marginBottom: '8px' }}>
              No accessories found matching your filter
            </h3>
            <p style={{ color: '#6B7280', fontSize: '0.92rem', maxWidth: '480px', margin: '0 auto 20px' }}>
              Try clearing your search keyword or selecting one of our supported motorcycle models above.
            </p>
            <button onClick={handleResetFilters} className="btn btn-primary btn-sm">
              View All Catalogue
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '24px'
            }}
          >
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <nav
            aria-label="Catalogue pagination"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '48px'
            }}
          >
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page <= 1}
              aria-label="Previous page"
              style={{
                height: '40px',
                padding: '0 14px',
                borderRadius: '8px',
                border: '1px solid #E5E7EB',
                backgroundColor: page <= 1 ? '#F3F4F6' : '#0A0B0E',
                color: page <= 1 ? '#9CA3AF' : '#F5A623',
                fontWeight: 700,
                fontSize: '0.88rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: page <= 1 ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <ChevronLeft size={16} /> Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => {
              const isCurrent = page === pNum;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => handlePageChange(pNum)}
                  aria-current={isCurrent ? 'page' : undefined}
                  aria-label={`Page ${pNum}`}
                  style={{
                    minWidth: '40px',
                    height: '40px',
                    padding: '0 10px',
                    borderRadius: '8px',
                    border: isCurrent ? '2px solid #F5A623' : '1px solid #E5E7EB',
                    backgroundColor: isCurrent ? '#0A0B0E' : '#FFFFFF',
                    color: isCurrent ? '#F5A623' : '#202124',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    cursor: isCurrent ? 'default' : 'pointer',
                    boxShadow: isCurrent ? '0 4px 12px rgba(10, 11, 14, 0.16)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages}
              aria-label="Next page"
              style={{
                height: '40px',
                padding: '0 14px',
                borderRadius: '8px',
                border: '1px solid #E5E7EB',
                backgroundColor: page >= totalPages ? '#F3F4F6' : '#0A0B0E',
                color: page >= totalPages ? '#9CA3AF' : '#F5A623',
                fontWeight: 700,
                fontSize: '0.88rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              Next <ChevronRight size={16} />
            </button>
          </nav>
        )}

        {/* "Looking for Parts for Another Bike?" Inquiry Callout (Phase 11) */}
        <div
          style={{
            marginTop: '64px',
            backgroundColor: '#FFFFFF',
            border: '2px dashed #E87524',
            borderRadius: '16px',
            padding: '36px',
            textAlign: 'center',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
          }}
        >
          <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#202124', marginBottom: '10px' }}>
            Looking for Parts for Another Bike?
          </h3>
          <p style={{ color: '#4B5563', fontSize: '0.95rem', maxWidth: '640px', margin: '0 auto 20px', lineHeight: 1.6 }}>
            Don't see your required bike part in our catalogue? Contact us with your motorcycle model and required accessory. We can check availability and arrange the item on order.
          </p>
          <a
            href={customOrderWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={{
              padding: '11px 24px',
              fontSize: '0.92rem',
              backgroundColor: '#25D366',
              borderColor: '#25D366',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <MessageCircle size={18} /> WhatsApp Enquiry for Other Models
          </a>
        </div>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default ShopPage;
