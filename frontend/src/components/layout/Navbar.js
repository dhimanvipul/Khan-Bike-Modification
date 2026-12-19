import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart,
  Menu,
  X,
  Calendar,
  Search,
  ChevronDown,
  ChevronRight,
  Home,
  ShoppingBag,
  Wrench,
  Info,
  Phone,
  Package
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useSite } from '../../context/SiteContext';

const Navbar = () => {
  const { totalCount } = useCart();
  const { siteContent } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [mobileShopExpanded, setMobileShopExpanded] = useState(false);
  const [mobileServicesExpanded, setMobileServicesExpanded] = useState(false);

  const currentPath = location.pathname;
  const isHomeActive = currentPath === '/';
  const isShopActive = currentPath.startsWith('/shop') || currentPath.startsWith('/product');
  const isServicesActive = currentPath.startsWith('/services');
  const isAboutActive = currentPath.startsWith('/about');
  const isContactActive = currentPath.startsWith('/contact');
  const isOrdersActive = currentPath.startsWith('/my-orders') || currentPath.startsWith('/order');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setMobileShopExpanded(isShopActive);
        setMobileServicesExpanded(isServicesActive);
      }
      return next;
    });
  };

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
            type="button"
            onClick={toggleMobileMenu}
            style={{
              display: 'none',
              background: mobileMenuOpen ? '#0F1115' : '#F8FAFC',
              border: mobileMenuOpen ? '1px solid #F5A623' : '1px solid #E5E7EB',
              borderRadius: '8px',
              color: mobileMenuOpen ? '#F5A623' : '#202124',
              cursor: 'pointer',
              padding: '7px 8px',
              transition: 'all 0.2s ease'
            }}
            className="mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="kbm-mobile-drawer"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: '100%',
            backgroundColor: '#F7F8FA',
            borderTop: '2px solid #F5A623',
            borderBottom: '1px solid #E5E7EB',
            padding: '14px',
            boxShadow: '0 16px 36px rgba(10, 11, 14, 0.16)',
            maxHeight: '82vh',
            overflowY: 'auto'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '540px', margin: '0 auto' }}>
            {/* Home Card */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`kbm-mob-card ${isHomeActive ? 'is-active' : ''}`}
            >
              <span className="kbm-mob-card-left">
                <span className={`kbm-mob-icon ${isHomeActive ? 'is-active' : ''}`}>
                  <Home size={16} />
                </span>
                <span className="kbm-mob-title">Home</span>
              </span>
              <span className="kbm-mob-right">
                {isHomeActive && <span className="kbm-mob-active-dot" />}
                <ChevronRight size={17} color={isHomeActive ? '#E87524' : '#9CA3AF'} />
              </span>
            </Link>

            {/* Shop Catalogue Expandable Accordion Card */}
            <div className={`kbm-mob-accordion ${isShopActive ? 'is-active' : ''} ${mobileShopExpanded ? 'is-open' : ''}`}>
              <button
                type="button"
                onClick={() => setMobileShopExpanded((prev) => !prev)}
                aria-expanded={mobileShopExpanded}
                className="kbm-mob-accordion-trigger"
              >
                <span className="kbm-mob-card-left">
                  <span className={`kbm-mob-icon ${isShopActive ? 'is-active' : ''}`}>
                    <ShoppingBag size={16} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                    <span className="kbm-mob-title">Shop Catalogue</span>
                    <span className="kbm-mob-subtitle">7 Bike Models &amp; Accessories</span>
                  </span>
                </span>
                <span className="kbm-mob-right">
                  {isShopActive && <span className="kbm-mob-active-dot" />}
                  <span className={`kbm-mob-chevron-pill ${mobileShopExpanded ? 'is-rotated' : ''}`}>
                    <ChevronDown size={17} />
                  </span>
                </span>
              </button>

              <div className={`kbm-mob-accordion-body ${mobileShopExpanded ? 'is-open' : ''}`}>
                <div className="kbm-mob-accordion-inner">
                  <div className="kbm-mob-sub-wrap">
                    <Link
                      to="/shop"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`kbm-mob-sub-all ${currentPath === '/shop' && !location.search ? 'is-selected' : ''}`}
                    >
                      <span>View All Accessories Catalogue</span>
                      <ChevronRight size={15} />
                    </Link>

                    <div className="kbm-mob-sub-grid">
                      {bikeCategories.map((b) => {
                        const isCatSelected = location.search === `?bike=${encodeURIComponent(b.slug)}`;
                        return (
                          <Link
                            key={b.slug}
                            to={`/shop?bike=${encodeURIComponent(b.slug)}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`kbm-mob-sub-item ${isCatSelected ? 'is-selected' : ''}`}
                          >
                            {b.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Other Services Expandable Accordion Card */}
            <div className={`kbm-mob-accordion ${isServicesActive ? 'is-active' : ''} ${mobileServicesExpanded ? 'is-open' : ''}`}>
              <button
                type="button"
                onClick={() => setMobileServicesExpanded((prev) => !prev)}
                aria-expanded={mobileServicesExpanded}
                className="kbm-mob-accordion-trigger"
              >
                <span className="kbm-mob-card-left">
                  <span className={`kbm-mob-icon ${isServicesActive ? 'is-active' : ''}`}>
                    <Wrench size={16} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
                    <span className="kbm-mob-title">Other Services</span>
                    <span className="kbm-mob-subtitle">Denting, Painting, Chassis &amp; Repair</span>
                  </span>
                </span>
                <span className="kbm-mob-right">
                  {isServicesActive && <span className="kbm-mob-active-dot" />}
                  <span className={`kbm-mob-chevron-pill ${mobileServicesExpanded ? 'is-rotated' : ''}`}>
                    <ChevronDown size={17} />
                  </span>
                </span>
              </button>

              <div className={`kbm-mob-accordion-body ${mobileServicesExpanded ? 'is-open' : ''}`}>
                <div className="kbm-mob-accordion-inner">
                  <div className="kbm-mob-sub-wrap">
                    <Link
                      to="/services"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`kbm-mob-sub-all ${isServicesActive ? 'is-selected' : ''}`}
                    >
                      <span>View All Workshop Services</span>
                      <ChevronRight size={15} />
                    </Link>

                    <div className="kbm-mob-sub-grid">
                      {officialServices.map((s, i) => (
                        <Link
                          key={i}
                          to={s.path}
                          onClick={() => setMobileMenuOpen(false)}
                          className="kbm-mob-sub-item"
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Pages Card Group (Visually Separated Sections) */}
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={`kbm-mob-card ${isAboutActive ? 'is-active' : ''}`}
            >
              <span className="kbm-mob-card-left">
                <span className={`kbm-mob-icon ${isAboutActive ? 'is-active' : ''}`}>
                  <Info size={16} />
                </span>
                <span className="kbm-mob-title">About</span>
              </span>
              <span className="kbm-mob-right">
                {isAboutActive && <span className="kbm-mob-active-dot" />}
                <ChevronRight size={17} color={isAboutActive ? '#E87524' : '#9CA3AF'} />
              </span>
            </Link>

            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className={`kbm-mob-card ${isContactActive ? 'is-active' : ''}`}
            >
              <span className="kbm-mob-card-left">
                <span className={`kbm-mob-icon ${isContactActive ? 'is-active' : ''}`}>
                  <Phone size={16} />
                </span>
                <span className="kbm-mob-title">Contact</span>
              </span>
              <span className="kbm-mob-right">
                {isContactActive && <span className="kbm-mob-active-dot" />}
                <ChevronRight size={17} color={isContactActive ? '#E87524' : '#9CA3AF'} />
              </span>
            </Link>

            <Link
              to="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              className={`kbm-mob-card ${isOrdersActive ? 'is-active' : ''}`}
            >
              <span className="kbm-mob-card-left">
                <span className={`kbm-mob-icon ${isOrdersActive ? 'is-active' : ''}`}>
                  <Package size={16} />
                </span>
                <span className="kbm-mob-title">My Orders</span>
              </span>
              <span className="kbm-mob-right">
                {isOrdersActive && <span className="kbm-mob-active-dot" />}
                <ChevronRight size={17} color={isOrdersActive ? '#E87524' : '#9CA3AF'} />
              </span>
            </Link>

            {/* Prominent Bottom CTA */}
            <div style={{ paddingTop: '6px', borderTop: '1px solid #E5E7EB', marginTop: '2px' }}>
              <Link
                to="/book-appointment"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  minHeight: '48px',
                  borderRadius: '12px',
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #0F1115 0%, #1E2128 100%)',
                  color: '#F5A623',
                  border: '1.5px solid #F5A623',
                  boxShadow: '0 6px 18px rgba(15, 17, 21, 0.18)'
                }}
              >
                <Calendar size={18} color="#E87524" /> Book Appointment
              </Link>
            </div>
          </div>
        </nav>
      )}

      <style>{`
        .kbm-mob-card,
        .kbm-mob-accordion {
          background-color: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(15, 17, 21, 0.04);
          transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          overflow: hidden;
        }
        .kbm-mob-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          min-height: 50px;
          text-decoration: none;
        }
        .kbm-mob-card:hover,
        .kbm-mob-accordion:hover {
          background-color: #FFFDF9;
          border-color: rgba(245, 166, 35, 0.5);
        }
        .kbm-mob-card.is-active,
        .kbm-mob-accordion.is-active {
          background-color: #FFF8EE;
          border-color: #E87524;
          box-shadow: 0 3px 10px rgba(232, 117, 36, 0.12);
        }
        .kbm-mob-accordion-trigger {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 12px 14px;
          min-height: 52px;
          background: transparent;
          border: none;
          cursor: pointer;
          text-align: left;
        }
        .kbm-mob-accordion.is-open .kbm-mob-accordion-trigger {
          background-color: #FAFAFC;
          border-bottom: 1px solid #F1F5F9;
        }
        .kbm-mob-accordion.is-active.is-open .kbm-mob-accordion-trigger {
          background-color: #FFF4E5;
          border-bottom-color: rgba(232, 117, 36, 0.18);
        }
        .kbm-mob-card-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .kbm-mob-icon {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background-color: #0F1115;
          color: #F5A623;
          border: 1px solid rgba(245, 166, 35, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }
        .kbm-mob-icon.is-active {
          background: linear-gradient(135deg, #E87524 0%, #F5A623 100%);
          color: #0F1115;
          border-color: #E87524;
        }
        .kbm-mob-title {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: #111827;
          line-height: 1.2;
        }
        .kbm-mob-card.is-active .kbm-mob-title,
        .kbm-mob-accordion.is-active .kbm-mob-title {
          color: #C2410C;
          font-weight: 800;
        }
        .kbm-mob-subtitle {
          font-size: 0.74rem;
          color: #6B7280;
          margin-top: 2px;
          font-weight: 500;
        }
        .kbm-mob-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .kbm-mob-active-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background-color: #E87524;
          box-shadow: 0 0 0 3px rgba(232, 117, 36, 0.2);
        }
        .kbm-mob-chevron-pill {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background-color: #F3F4F6;
          color: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.25s ease, background-color 0.2s ease, color 0.2s ease;
        }
        .kbm-mob-chevron-pill.is-rotated {
          transform: rotate(180deg);
          background-color: #FFF0E0;
          color: #E87524;
        }
        .kbm-mob-accordion-body {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition: grid-template-rows 0.26s ease, opacity 0.22s ease;
        }
        .kbm-mob-accordion-body.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .kbm-mob-accordion-inner {
          overflow: hidden;
        }
        .kbm-mob-sub-wrap {
          padding: 10px 12px 12px;
          background-color: #F9FAFB;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .kbm-mob-sub-all {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 9px 12px;
          border-radius: 8px;
          background-color: #FFFFFF;
          border: 1px solid rgba(232, 117, 36, 0.3);
          color: #C2410C;
          font-size: 0.85rem;
          font-weight: 700;
          text-decoration: none;
        }
        .kbm-mob-sub-all.is-selected {
          background-color: #FFF5EB;
          border-color: #E87524;
        }
        .kbm-mob-sub-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(128px, 1fr));
          gap: 7px;
        }
        .kbm-mob-sub-item {
          display: flex;
          align-items: center;
          padding: 9px 11px;
          border-radius: 8px;
          background-color: #FFFFFF;
          border: 1px solid #E5E7EB;
          color: #374151;
          font-size: 0.82rem;
          font-weight: 600;
          line-height: 1.25;
          text-decoration: none;
          min-width: 0;
          transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
        }
        .kbm-mob-sub-item:hover,
        .kbm-mob-sub-item.is-selected {
          background-color: #FFF7ED;
          border-color: #E87524;
          color: #C2410C;
        }
        @media (max-width: 900px) {
          .desktop-nav, .desktop-btn {
            display: none !important;
          }
          .mobile-toggle {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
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
