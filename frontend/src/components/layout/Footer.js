import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, ShieldCheck, Mail, MessageCircle, ExternalLink } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { resolveGoogleMapsLinks } from '../../utils/mapUtils';

const InstagramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const FacebookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const YoutubeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
  </svg>
);

const Footer = () => {
  const { siteContent, whatsappNumber, whatsappDefaultMessage } = useSite();

  const currentYear = new Date().getFullYear();
  const contact = siteContent?.contact || {};
  const businessHours = siteContent?.businessHours || {};
  const socialLinks = siteContent?.socialLinks || {};
  const { googleMapsLink: googleMapsUrl } = resolveGoogleMapsLinks(contact);

  const instagramUrl = (socialLinks.instagram || '').trim();
  const facebookUrl = (socialLinks.facebook || '').trim();
  const youtubeUrl = (socialLinks.youtube || '').trim();
  const whatsappSocialUrl =
    (socialLinks.whatsapp || '').trim() ||
    (whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappDefaultMessage)}` : '');

  const showInstagram = socialLinks.showInstagram !== false && Boolean(instagramUrl);
  const showFacebook = socialLinks.showFacebook !== false && Boolean(facebookUrl);
  const showYoutube = socialLinks.showYoutube !== false && Boolean(youtubeUrl);
  const showWhatsApp = socialLinks.showWhatsApp !== false && Boolean(whatsappSocialUrl);
  const hasVisibleSocials = showInstagram || showFacebook || showYoutube || showWhatsApp;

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

  return (
    <footer style={{ backgroundColor: '#202124', color: '#FFFFFF', paddingTop: '64px', paddingBottom: '28px', borderTop: '3px solid var(--accent-orange)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '36px', marginBottom: '48px' }}>
          {/* Column 1: Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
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
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.25rem', color: '#FFFFFF' }}>
                KHAN <span style={{ color: 'var(--accent-orange)' }}>BIKE</span> MODIFICATION
              </span>
            </div>
            <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '20px', lineHeight: '1.6' }}>
              Premier 304-grade stainless steel bike accessories showroom and custom modification studio. Professional fitting, lifetime rusting guarantee, and free fitting available on all accessories.
            </p>
            {hasVisibleSocials && (
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
                {showInstagram && (
                  <a href={instagramUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#9CA3AF' }} className="hover-orange" aria-label="Instagram">
                    <InstagramIcon />
                  </a>
                )}
                {showWhatsApp && (
                  <a href={whatsappSocialUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#9CA3AF' }} className="hover-orange" aria-label="WhatsApp">
                    <MessageCircle size={20} />
                  </a>
                )}
                {showFacebook && (
                  <a href={facebookUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#9CA3AF' }} className="hover-orange" aria-label="Facebook">
                    <FacebookIcon />
                  </a>
                )}
                {showYoutube && (
                  <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#9CA3AF' }} className="hover-orange" aria-label="YouTube">
                    <YoutubeIcon />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', padding: 0, margin: 0 }}>
              <li>
                <Link to="/" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  Shop Catalogue
                </Link>
              </li>
              <li>
                <Link to="/my-orders" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/services" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  Other Services
                </Link>
              </li>
              <li>
                <Link to="/book-appointment" style={{ color: 'var(--accent-orange)', fontSize: '0.88rem', fontWeight: 600 }} className="hover-orange">
                  Book Workshop Appointment
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  About Workshop
                </Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: '#9CA3AF', fontSize: '0.88rem' }} className="hover-orange">
                  Contact & Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Shop by Bike */}
          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Shop by Motorcycle
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', padding: 0, margin: 0 }}>
              {bikeCategories.map((bike) => (
                <li key={bike.slug}>
                  <Link
                    to={`/shop?bike=${encodeURIComponent(bike.slug)}`}
                    style={{ color: '#9CA3AF', fontSize: '0.88rem' }}
                    className="hover-orange"
                  >
                    {bike.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Workshop Location & Contact */}
          <div>
            <h4 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '1.05rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Workshop Location
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem', color: '#9CA3AF' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MapPin size={18} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <span style={{ display: 'block', marginBottom: '6px' }}>
                    {contact.address || 'Khan Bike Modification Workshop, Main Bike Market Road, Opposite Royal Enfield Service, Delhi NCR'}
                  </span>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: '#F5A623',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                    className="hover-orange"
                  >
                    View Location on Google Maps <ExternalLink size={13} />
                  </a>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Phone size={18} color="var(--accent-orange)" style={{ flexShrink: 0 }} />
                <a href={`tel:${contact.phone || '+919416256788'}`} style={{ color: '#9CA3AF' }} className="hover-orange">
                  {contact.phone || '+91 94162-56788'}
                </a>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Mail size={18} color="var(--accent-orange)" style={{ flexShrink: 0 }} />
                <a href={`mailto:${contact.email || 'info@khanbikemodification.com'}`} style={{ color: '#9CA3AF' }} className="hover-orange">
                  {contact.email || 'info@khanbikemodification.com'}
                </a>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Clock size={18} color="var(--accent-orange)" style={{ flexShrink: 0 }} />
                <span>
                  Mon - Sat: {businessHours.weekdays || '10:00 AM - 08:30 PM'} (Closed: {businessHours.closedDay || 'Tuesday'})
                </span>
              </div>
            </div>

            {/* Quality Standards Badge */}
            <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-orange)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>
                <ShieldCheck size={16} /> 304 Stainless Steel Standard
              </div>
              <p style={{ fontSize: '0.76rem', color: '#9CA3AF', margin: 0, lineHeight: '1.4' }}>
                Free workshop installation & direct door delivery available nationwide.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Admin Portal */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.82rem',
            color: '#6B7280'
          }}
        >
          <div>
            © {currentYear} Khan Bike Modification. All rights reserved. 304-Grade Stainless Steel Specialists.
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <Link to="/admin/login" style={{ color: '#6B7280' }} className="hover-orange">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
