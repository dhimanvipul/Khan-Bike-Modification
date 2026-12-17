import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, Calendar, Search, ChevronDown } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSite } from '../../context/SiteContext';

const Navbar = () => {
  const { totalCount } = useCart();
  const { siteContent } = useSite();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);

  const brandName = siteContent?.brandName || 'KHAN BIKE MODIFICATION';

  // Strictly the 6 Supported Motorcycles + Additional Accessories (Phase 1, Phase 15)
  const bikeCategories = [
    { name: 'Royal Enfield Bullet', slug: 'bullet' },
    { name: 'Hero Splendor', slug: 'splendor' },
    { name: 'Hero HF Deluxe', slug: 'hf-deluxe' },
    { name: 'Hero CD Deluxe', slug: 'cd-deluxe' },
    { name: 'Bajaj Platina', slug: 'platina' },
    { name: 'Bajaj Pulsar', slug: 'pulsar' },
    { name: 'Additional Accessories', slug: 'additional-accessories' }
  ];

  // Strictly the 4 Official Services (Phase 10, Phase 15)
  const officialServices = [
    { name: 'Denting', path: '/services' },
    { name: 'Painting', path: '/services' },
    { name: 'Chassis Repair', path: '/services' },
    { name: 'Accidental Repair', path: '/services' }
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      {/* 3. Promotional Free Fitting Banner */}
      <div
        style={{
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '8px 16px',
          textAlign: 'center',
          fontSize: '0.82rem',
          fontWeight: 700,
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <span
          style={{
            backgroundColor: '#E87524',
            color: '#FFFFFF',
            fontSize: '0.65rem',
            fontWeight: 800,
            padding: '2px 8px',
            borderRadius: '4px',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}
        >
          Offer
        </span>
        <span style={{ color: '#FCD34D', fontWeight: 800, letterSpacing: '0.3px' }}>
          FREE FITTING AVAILABLE ON ALL ACCESSORIES!
        </span>
      </div>

      <header
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
          minHeight: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          padding: '6px 0'
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '10px' }}>
          {/* Brand Logo & Identity */}
          <Link to="/" className="navbar-brand-link" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', minWidth: 0, flex: '0 1 auto' }}>
            <div
              className="navbar-logo-badge"
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                border: '2px solid #E87524',
                backgroundColor: '#0A0A0A',
                flexShrink: 0
              }}
            >
              <img
                src="/images/khan-logo.png"
                alt="Khan Bike Modification Logo"
                style={{
                  width: '100%',
                  height: 'auto',
                  transform: 'scale(1.52)',
                  transformOrigin: 'center center',
                  display: 'block'
                }}
              />
            </div>
            <div className="navbar-brand-text" style={{ minWidth: 0 }}>
              <div className="navbar-brand-title" style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.22rem', letterSpacing: '-0.02em', color: '#202124', lineHeight: 1.15, whiteSpace: 'nowrap' }}>
                {brandName.includes(' ') ? (
                  <>
                    {brandName.split(' ')[0]}{' '}
                    <span style={{ color: 'var(--accent-orange)' }}>
                      {brandName.split(' ').slice(1).join(' ')}
                    </span>
                  </>
                ) : (
                  brandName
                )}
              </div>
              <div className="navbar-brand-subtitle" style={{ fontSize: '0.68rem', letterSpacing: '1.4px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, whiteSpace: 'nowrap', marginTop: '2px' }}>
                MOTORCYCLE ACCESSORIES &amp; STUDIO
              </div>
            </div>
          </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'flex', gap: '28px', alignItems: 'center' }} className="desktop-nav">
          <NavLink
            to="/"
            style={({ isActive }) => ({
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--accent-orange)' : '#202124',
              padding: '8px 2px',
              borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent'
            })}
          >
            Home
          </NavLink>

          {/* Shop with Dropdown for the 6 Bikes + Additional Accessories */}
          <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setShopDropdownOpen(true)}
            onMouseLeave={() => setShopDropdownOpen(false)}
          >
            <NavLink
              to="/shop"
              style={({ isActive }) => ({
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--accent-orange)' : '#202124',
                padding: '8px 2px',
                borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              })}
            >
              Shop <ChevronDown size={14} />
            </NavLink>

            {shopDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  width: '240px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '10px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  border: '1px solid #E5E7EB',
                  padding: '8px 0',
                  zIndex: 110
                }}
              >
                <Link
                  to="/shop"
                  onClick={() => setShopDropdownOpen(false)}
                  style={{ display: 'block', padding: '8px 16px', fontSize: '0.9rem', color: '#202124', fontWeight: 700, borderBottom: '1px solid #F3F4F6' }}
                  className="hover-orange"
                >
                  All Accessories Catalogue
                </Link>
                {bikeCategories.map((bike) => (
                  <Link
                    key={bike.slug}
                    to={`/shop?bike=${encodeURIComponent(bike.slug)}`}
                    onClick={() => setShopDropdownOpen(false)}
                    style={{ display: 'block', padding: '8px 16px', fontSize: '0.88rem', color: '#4B5563' }}
                    className="hover-orange"
                  >
                    {bike.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Services with Dropdown for Denting, Painting, Chassis Repair, Accidental Repair */}
          <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setServicesDropdownOpen(true)}
            onMouseLeave={() => setServicesDropdownOpen(false)}
          >
            <NavLink
              to="/services"
              style={({ isActive }) => ({
                fontFamily: 'var(--font-heading)',
                fontSize: '1rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? 'var(--accent-orange)' : '#202124',
                padding: '8px 2px',
                borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              })}
            >
              Services <ChevronDown size={14} />
            </NavLink>

            {servicesDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  width: '220px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '10px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  border: '1px solid #E5E7EB',
                  padding: '8px 0',
                  zIndex: 110
                }}
              >
                <Link
                  to="/services"
                  onClick={() => setServicesDropdownOpen(false)}
                  style={{ display: 'block', padding: '8px 16px', fontSize: '0.9rem', color: '#202124', fontWeight: 700, borderBottom: '1px solid #F3F4F6' }}
                  className="hover-orange"
                >
                  All Workshop Services
                </Link>
                {officialServices.map((s, i) => (
                  <Link
                    key={i}
                    to={s.path}
                    onClick={() => setServicesDropdownOpen(false)}
                    style={{ display: 'block', padding: '8px 16px', fontSize: '0.88rem', color: '#4B5563' }}
                    className="hover-orange"
                  >
                    {s.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            style={({ isActive }) => ({
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--accent-orange)' : '#202124',
              padding: '8px 2px',
              borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent'
            })}
          >
            About
          </NavLink>

          <NavLink
            to="/contact"
            style={({ isActive }) => ({
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--accent-orange)' : '#202124',
              padding: '8px 2px',
              borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent'
            })}
          >
            Contact
          </NavLink>

          <NavLink
            to="/my-orders"
            style={({ isActive }) => ({
              fontFamily: 'var(--font-heading)',
              fontSize: '1rem',
              fontWeight: isActive ? 700 : 600,
              color: isActive ? 'var(--accent-orange)' : '#202124',
              padding: '8px 2px',
              borderBottom: isActive ? '2px solid var(--accent-orange)' : '2px solid transparent'
            })}
          >
            My Orders
          </NavLink>
        </nav>

        {/* Right CTA Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Search Trigger */}
          <div style={{ position: 'relative' }}>
            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Search bike parts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  style={{
                    padding: '8px 12px',
                    fontSize: '0.9rem',
                    border: '1px solid var(--accent-orange)',
                    borderRadius: '8px',
                    outline: 'none',
                    width: '180px'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  style={{ background: 'none', border: 'none', marginLeft: '6px', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label="Close Search"
                >
                  <X size={18} />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: '#FFFFFF',
                  border: '1px solid #E5E7EB',
                  color: '#202124',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                className="hover-orange"
                aria-label="Search Accessories"
                title="Search accessories"
              >
                <Search size={18} />
              </button>
            )}
          </div>

          {/* Book Appointment CTA Button */}
          <Link
            to="/book-appointment"
            className="btn btn-primary btn-sm desktop-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px', padding: '9px 18px' }}
          >
            <Calendar size={16} />
            <span>Book Appointment</span>
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              background: '#FFFFFF',
              border: '1px solid #E5E7EB',
              color: '#202124',
              transition: 'all 0.2s ease'
            }}
            aria-label="Shopping Cart"
          >
            <ShoppingCart size={19} />
            {totalCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  background: 'var(--accent-orange)',
                  color: '#FFFFFF',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 5px rgba(232, 117, 36, 0.4)'
                }}
              >
                {totalCount}
              </span>
            )}
          </Link>

          {/* Mobile Hamburger Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: '#202124',
              cursor: 'pointer',
              padding: '6px'
            }}
            className="mobile-toggle"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E5E7EB',
            padding: '20px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
            maxHeight: '80vh',
            overflowY: 'auto'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.05rem',
                fontWeight: 700,
                color: '#202124',
                padding: '8px 0',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              Home
            </Link>

            {/* Shop Section in Mobile */}
            <div style={{ padding: '6px 0', borderBottom: '1px solid #F3F4F6' }}>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: 'var(--accent-orange)',
                  display: 'block',
                  marginBottom: '6px'
                }}
              >
                Shop Catalogue →
              </Link>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', paddingLeft: '8px' }}>
                {bikeCategories.map((b) => (
                  <Link
                    key={b.slug}
                    to={`/shop?bike=${encodeURIComponent(b.slug)}`}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{ fontSize: '0.85rem', color: '#4B5563', padding: '4px 0' }}
                  >
                    • {b.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Services Section in Mobile */}
            <div style={{ padding: '6px 0', borderBottom: '1px solid #F3F4F6' }}>
              <Link
                to="/services"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: 'var(--accent-orange)',
                  display: 'block',
                  marginBottom: '6px'
                }}
              >
                Other Services →
              </Link>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', paddingLeft: '8px' }}>
                {officialServices.map((s, i) => (
                  <Link
                    key={i}
                    to={s.path}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{ fontSize: '0.85rem', color: '#4B5563', padding: '4px 0' }}
                  >
                    • {s.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.05rem',
                fontWeight: 700,
                color: '#202124',
                padding: '8px 0',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              About
            </Link>

            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.05rem',
                fontWeight: 700,
                color: '#202124',
                padding: '8px 0',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              Contact
            </Link>

            <Link
              to="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.05rem',
                fontWeight: 700,
                color: '#202124',
                padding: '8px 0',
                borderBottom: '1px solid #F3F4F6'
              }}
            >
              My Orders
            </Link>

            <Link
              to="/book-appointment"
              onClick={() => setMobileMenuOpen(false)}
              className="btn btn-primary"
              style={{ marginTop: '14px', justifyContent: 'center' }}
            >
              <Calendar size={18} /> Book Appointment
            </Link>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav, .desktop-btn {
            display: none !important;
          }
          .mobile-toggle {
            display: block !important;
          }
        }
        @media (max-width: 480px) {
          .navbar-logo-badge {
            width: 38px !important;
            height: 38px !important;
          }
          .navbar-brand-link {
            gap: 8px !important;
          }
          .navbar-brand-title {
            font-size: 0.96rem !important;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .navbar-brand-subtitle {
            font-size: 0.54rem !important;
            letter-spacing: 0.5px !important;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      `}</style>
      </header>
    </div>
  );
};

export default Navbar;
