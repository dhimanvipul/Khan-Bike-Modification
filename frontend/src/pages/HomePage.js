import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Calendar,
  MessageCircle,
  Clock,
  Sparkles,
  ChevronRight,
  PhoneCall,
  Search,
  MapPin,
  Navigation
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import ProductCard from '../components/common/ProductCard';
import WhatsAppButton from '../components/common/WhatsAppButton';

const HomePage = () => {
  const { siteContent, whatsappNumber, whatsappDefaultMessage } = useSite();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featRes, servRes] = await Promise.all([
          api.get('/products/featured'),
          api.get('/services')
        ]);

        if (featRes.success) setFeaturedProducts(featRes.products || []);
        if (servRes.success) setServices(servRes.services || []);
      } catch (err) {
        console.error('Failed to load home page content', err);
      }
    };

    loadHomeData();
  }, []);

  const gallery = siteContent?.gallery || [];
  const steelGuarantee = siteContent?.steelGuarantee || {};
  const contactInfo = siteContent?.contact || {};
  const businessHours = siteContent?.businessHours || {};
  const mapPreviewSrc =
    contactInfo.embedMapUrl && !contactInfo.embedMapUrl.includes('Delhi')
      ? contactInfo.embedMapUrl
      : 'https://www.google.com/maps?q=29.2343139,77.0145548&hl=en&z=16&output=embed';
  const directionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=29.2343139,77.0145548';

  // Exact 6 Motorcycle Categories (Phase 1 & Phase 5)
  const bikeCategories = [
    {
      name: 'Bullet',
      fullName: 'Royal Enfield Bullet',
      slug: 'bullet',
      models: 'Bullet 350, Electra, Standard 350',
      description: 'Heavy-duty 304-grade stainless steel engine covers, 32mm leg guards, and reinforced stands.',
      image: '/images/bikes/kbm-bike-bullet.jpg',
      itemCount: '6 Accessories'
    },
    {
      name: 'Splendor',
      fullName: 'Hero Splendor',
      slug: 'splendor',
      models: 'Splendor Plus, Splendor Pro, Super Splendor',
      description: 'Mirror-finish stainless steel half & full engine covers, leg guards, mud guards, and chain covers.',
      image: '/images/bikes/kbm-bike-splendor.jpg',
      itemCount: '10 Accessories'
    },
    {
      name: 'HF Deluxe',
      fullName: 'Hero HF Deluxe',
      slug: 'hf-deluxe',
      models: 'HF Deluxe BS6, HF 100, i3S Editions',
      description: 'Dedicated engine crankcase protectors, stainless steel mud guards, tail covers, and stands.',
      image: '/images/bikes/kbm-bike-hf-deluxe.jpg',
      itemCount: '10 Accessories'
    },
    {
      name: 'CD Deluxe',
      fullName: 'Hero CD Deluxe',
      slug: 'cd-deluxe',
      models: 'CD Deluxe, CD Dawn Generations',
      description: 'Precision-formed stainless steel protection covers and high-tensile crash guards for CD Deluxe.',
      image: '/images/bikes/kbm-bike-cd-deluxe.jpg',
      itemCount: '10 Accessories'
    },
    {
      name: 'Platina',
      fullName: 'Bajaj Platina',
      slug: 'platina',
      models: 'Platina 100, Platina 110 H-Gear',
      description: 'Old & New Model stainless steel underbelly engine shields and crankcase protective plates.',
      image: '/images/bikes/kbm-bike-platina.jpg',
      itemCount: '2 Accessories'
    },
    {
      name: 'Pulsar',
      fullName: 'Bajaj Pulsar',
      slug: 'pulsar',
      models: 'Pulsar 125, Pulsar 150, Pulsar 180, BS6',
      description: 'Modern BS6 and Classic DTS-i engine covers designed for robust heat and rust resistance.',
      image: '/images/bikes/kbm-bike-pulsar.jpg',
      itemCount: '2 Accessories'
    }
  ];

  // Popular Accessories Highlights (Matching Shop Inventory)
  const popularAccessories = [
    {
      title: 'Engine Covers',
      subtitle: 'Old & New Model Covers',
      description: '304-grade stainless steel engine armor for Bullet, Splendor, HF Deluxe, CD Deluxe, Platina & Pulsar.',
      image: '/images/products/kbm-bullet-old-model-engine-cover.jpg',
      link: '/shop?search=Engine Cover'
    },
    {
      title: 'Crash Leg Guards',
      subtitle: 'Heavy-Duty 32mm Steel',
      description: 'Rigid chassis-bolted leg protectors for Bullet, Splendor, HF Deluxe & CD Deluxe.',
      image: '/images/products/kbm-bullet-new-model-leg-guard.jpg',
      link: '/shop?search=Leg Guard'
    },
    {
      title: 'Stands (Side & Main)',
      subtitle: 'Reinforced 304 Stainless Steel',
      description: 'Heavy gauge side stands and dual-foot main center stands that will never bend or corrode.',
      image: '/images/products/kbm-bullet-main-stand.jpg',
      link: '/shop?search=Stand'
    },
    {
      title: 'Mud Guards',
      subtitle: 'Silver Mirror & Black Finish',
      description: 'Stainless steel silver and coated black front mud guards tailored for Splendor, HF Deluxe & CD Deluxe.',
      image: '/images/products/image-unavailable.svg',
      link: '/shop?search=Mud Guard'
    },
    {
      title: 'Tail & Chain Covers',
      subtitle: 'Precision Stamped Stainless Steel',
      description: 'New & Old model tail cowls and full-protection chain enclosures for commuter motorcycles.',
      image: '/images/products/image-unavailable.svg',
      link: '/shop?search=Cover'
    },
    {
      title: 'Additional Accessories',
      subtitle: 'Universal Bike & Car Parts',
      description: 'Ladies footrests, V-type footrests, and premium number plate covers in black and silver.',
      image: '/images/products/kbm-additional-bike-number-plate-cover-black.jpg',
      link: '/shop?bike=Additional Accessories'
    }
  ];

  // Official 4 Services (Phase 10)
  const defaultServices = [
    {
      name: 'Denting',
      slug: 'denting',
      description: 'Professional metal reshaping and dent removal for fuel tanks, mud guards, and body panels.',
      priceNote: 'Free consultation',
      estimatedDuration: '1 - 3 Hours',
      image: '/images/products/image-unavailable.svg'
    },
    {
      name: 'Painting',
      slug: 'painting',
      description: 'High-gloss, matte, and custom spray refinishing with scratch-resistant clear coat.',
      priceNote: 'Free consultation',
      estimatedDuration: '1 - 2 Days',
      image: '/images/products/image-unavailable.svg'
    },
    {
      name: 'Chassis Repair',
      slug: 'chassis-repair',
      description: 'Precision frame alignment, swingarm truing, and high-tensile TIG/MIG welding.',
      priceNote: 'Free consultation',
      estimatedDuration: '2 - 4 Hours',
      image: '/images/products/image-unavailable.svg'
    },
    {
      name: 'Accidental Repair',
      slug: 'accidental-repair',
      description: 'Full motorcycle accident rehabilitation, fork overhaul, chassis inspection, and cosmetic restoration.',
      priceNote: 'Quote after inspection',
      estimatedDuration: 'Quote after inspection',
      image: '/images/products/image-unavailable.svg'
    }
  ];

  const activeServices = services.length > 0 ? services : defaultServices;

  const heroWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappDefaultMessage)}`;

  const orderPartsWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hi Khan Bike Modification, I am looking for parts for another motorcycle model. Could you please check availability and arrange it on order?'
  )}`;

  return (
    <div style={{ backgroundColor: '#F7F8FA', minHeight: '100vh' }}>
      {/* =========================================================================
          2. HOMEPAGE HERO BANNER - PREMIUM KBM BRAND CENTERPIECE
          ========================================================================= */}
      <section
        className="kbm-hero-section"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '620px',
          backgroundColor: '#0A0B0E',
          backgroundImage: `
            radial-gradient(circle at 50% 30%, rgba(245, 166, 35, 0.16) 0%, rgba(232, 117, 36, 0.08) 32%, rgba(10, 11, 14, 0.96) 68%, #060709 100%),
            repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.012) 0px, rgba(255, 255, 255, 0.012) 1px, transparent 1px, transparent 14px),
            linear-gradient(180deg, rgba(10, 11, 14, 0.5) 0%, #0A0B0E 100%)
          `,
          borderBottom: '1px solid rgba(245, 166, 35, 0.22)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '70px 20px 60px',
          boxShadow: 'inset 0 -25px 40px rgba(0, 0, 0, 0.7)'
        }}
      >
        {/* Abstract Architectural Automotive Backplate Elements */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 1,
            overflow: 'hidden'
          }}
        >
          {/* Subtle Ambient Radial Backlight Glow Behind Logo */}
          <div
            style={{
              position: 'absolute',
              top: '32%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'clamp(340px, 45vw, 560px)',
              height: 'clamp(340px, 45vw, 560px)',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245, 166, 35, 0.22) 0%, rgba(232, 117, 36, 0.12) 40%, transparent 70%)',
              filter: 'blur(35px)',
              animation: 'kbmAmbientPulse 6s ease-in-out infinite'
            }}
          />

          {/* Precision Concentric Rings (Automotive Gauges / Speed Ring Motif) */}
          <div
            style={{
              position: 'absolute',
              top: '32%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'clamp(280px, 36vw, 420px)',
              height: 'clamp(280px, 36vw, 420px)',
              borderRadius: '50%',
              border: '1px solid rgba(245, 166, 35, 0.14)',
              boxShadow: '0 0 30px rgba(232, 117, 36, 0.05)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '32%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 'clamp(360px, 48vw, 580px)',
              height: 'clamp(360px, 48vw, 580px)',
              borderRadius: '50%',
              border: '1px dashed rgba(255, 255, 255, 0.04)'
            }}
          />

          {/* Subtle Dynamic Light Rays from Top */}
          <div
            style={{
              position: 'absolute',
              top: '-10%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '100%',
              maxWidth: '900px',
              height: '100%',
              background: 'radial-gradient(ellipse at 50% 0%, rgba(245, 166, 35, 0.08) 0%, transparent 60%)',
              filter: 'blur(40px)'
            }}
          />

          {/* Vignette Edge Shading */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at center, transparent 40%, rgba(5, 6, 8, 0.85) 100%)'
            }}
          />
        </div>

        {/* Foreground Content Container */}
        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '940px',
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            animation: 'kbmHeroFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          {/* Eyebrow Studio Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: '50px',
              backgroundColor: 'rgba(245, 166, 35, 0.08)',
              border: '1px solid rgba(245, 166, 35, 0.3)',
              color: '#F5A623',
              fontSize: '0.74rem',
              fontWeight: 800,
              letterSpacing: '2px',
              marginBottom: '26px',
              textTransform: 'uppercase',
              boxShadow: '0 2px 12px rgba(0, 0, 0, 0.4), inset 0 0 10px rgba(245, 166, 35, 0.05)'
            }}
          >
            <Sparkles size={13} color="#F5A623" />
            <span>CUSTOM MOTORCYCLE STUDIO & ACCESSORIES</span>
          </div>

          {/* Central Prominent Logo Presentation */}
          <div
            className="kbm-hero-logo-wrapper"
            style={{
              position: 'relative',
              marginBottom: '28px'
            }}
          >
            {/* Ambient Halo Behind Frame */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '120%',
                height: '120%',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(232, 117, 36, 0.4) 0%, rgba(245, 166, 35, 0.15) 50%, transparent 75%)',
                filter: 'blur(22px)',
                zIndex: 0
              }}
            />

            {/* Outer Metallic Bezel Ring */}
            <div
              className="kbm-hero-logo-frame"
              style={{
                position: 'relative',
                zIndex: 1,
                width: 'clamp(180px, 25vw, 240px)',
                height: 'clamp(180px, 25vw, 240px)',
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #2a2c36 0%, #121319 60%, #090a0d 100%)',
                padding: '4px',
                border: '2px solid rgba(245, 166, 35, 0.75)',
                outline: '4px solid rgba(212, 160, 23, 0.25)',
                outlineOffset: '4px',
                boxShadow: `
                  0 0 45px rgba(232, 117, 36, 0.35),
                  0 20px 45px rgba(0, 0, 0, 0.9),
                  inset 0 0 25px rgba(0, 0, 0, 0.85)
                `,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease'
              }}
            >
              {/* Inner Circular Emblem Container */}
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#000000'
                }}
              >
                <img
                  src="/images/khan-logo.png"
                  alt="Khan Bike Modification Official Logo"
                  style={{
                    width: '100%',
                    height: 'auto',
                    transform: 'scale(1.505)',
                    transformOrigin: 'center center',
                    display: 'block',
                    userSelect: 'none',
                    pointerEvents: 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Brand Name Typography */}
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 900,
              fontSize: 'clamp(2.1rem, 5vw, 3.4rem)',
              lineHeight: 1.15,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
              margin: '0 0 10px',
              textShadow: '0 4px 20px rgba(0, 0, 0, 0.8)'
            }}
          >
            KHAN <span style={{ color: 'var(--accent-orange)', textShadow: '0 0 25px rgba(232, 117, 36, 0.5)' }}>BIKE</span> MODIFICATION
          </h1>

          {/* Tagline */}
          <div
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(0.85rem, 1.8vw, 1.15rem)',
              fontWeight: 800,
              letterSpacing: 'clamp(3px, 0.7vw, 6px)',
              textTransform: 'uppercase',
              color: '#F5A623',
              marginBottom: '18px',
              textShadow: '0 2px 10px rgba(245, 166, 35, 0.3)'
            }}
          >
            STYLE. PERFORMANCE. PERFECTION.
          </div>

          {/* Short Description */}
          <p
            style={{
              fontSize: 'clamp(0.92rem, 1.4vw, 1.05rem)',
              color: '#94A3B8',
              lineHeight: 1.6,
              maxWidth: '640px',
              margin: '0 auto 28px',
              fontWeight: 400
            }}
          >
            High-grade 304 stainless steel accessories, custom denting & painting, and precision workshop fitting for Royal Enfield Bullet, Hero Splendor, HF Deluxe, CD Deluxe, Bajaj Platina & Pulsar.
          </p>

          {/* Action CTAs */}
          <div
            style={{
              display: 'flex',
              gap: '14px',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '32px'
            }}
          >
            <Link
              to="/shop"
              className="btn"
              style={{
                padding: '14px 32px',
                fontSize: '0.98rem',
                fontWeight: 800,
                color: '#FFFFFF',
                background: 'linear-gradient(135deg, #E87524 0%, #C45F12 100%)',
                border: 'none',
                borderRadius: '8px',
                boxShadow: '0 6px 24px rgba(232, 117, 36, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.25s ease'
              }}
            >
              Shop Accessories
              <ArrowRight size={18} />
            </Link>

            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{
                padding: '14px 26px',
                fontSize: '0.98rem',
                fontWeight: 700,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                color: '#25D366',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px',
                backdropFilter: 'blur(8px)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.25s ease'
              }}
            >
              <MessageCircle size={18} color="#25D366" />
              Contact on WhatsApp
            </a>
          </div>

          {/* Refined Assurance Badges */}
          <div
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            {[
              '304-Grade Stainless Steel',
              'Lifetime Rusting Guarantee',
              'Free Workshop Fitting'
            ].map((badge, idx) => (
              <div
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(245, 166, 35, 0.2)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#E2E8F0',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
                }}
              >
                <ShieldCheck size={14} color="#F5A623" />
                <span>{badge}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Embedded Keyframe Animations & Hover Effects */}
        <style>{`
          @keyframes kbmAmbientPulse {
            0%, 100% {
              transform: translate(-50%, -50%) scale(1);
              opacity: 0.7;
            }
            50% {
              transform: translate(-50%, -50%) scale(1.08);
              opacity: 0.95;
            }
          }
          @keyframes kbmHeroFadeIn {
            from {
              opacity: 0;
              transform: translateY(16px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .kbm-hero-logo-frame:hover {
            transform: scale(1.035);
            box-shadow: 0 0 65px rgba(232, 117, 36, 0.5), 0 25px 50px rgba(0, 0, 0, 0.95), inset 0 0 25px rgba(0, 0, 0, 0.85) !important;
            border-color: rgba(245, 166, 35, 1) !important;
          }
        `}</style>
      </section>

      {/* Promotional Free Fitting Banner */}
      <section
        style={{
          backgroundColor: '#FFF7ED',
          borderBottom: '1px solid #FFEDD5',
          padding: '14px 20px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.02)'
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', textAlign: 'center' }}>
          <div
            style={{
              backgroundColor: '#E87524',
              color: '#FFFFFF',
              padding: '3px 10px',
              borderRadius: '4px',
              fontSize: '0.72rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}
          >
            Special Promotion
          </div>
          <span style={{ fontSize: '1rem', fontWeight: 800, color: '#9A3412', letterSpacing: '0.5px' }}>
            FREE FITTING AVAILABLE ON ALL ACCESSORIES!
          </span>
          <span style={{ fontSize: '0.85rem', color: '#B45309', fontWeight: 600 }}>
            • Professional in-person installation at our workshop
          </span>
        </div>
      </section>

      {/* =========================================================================
          3. SHOP BY BIKE (PHASE 5: Exactly 6 Named Motorcycle Categories)
          ========================================================================= */}
      <section style={{ padding: '70px 0', backgroundColor: '#F7F8FA' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 48px' }}>
            <span
              style={{
                fontSize: '0.82rem',
                fontWeight: 800,
                color: '#E87524',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}
            >
              Dedicated Compatibility
            </span>
            <h2
              style={{
                fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)',
                fontWeight: 900,
                color: '#202124',
                marginTop: '8px',
                marginBottom: '12px',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Shop Accessories by Motorcycle
            </h2>
            <p style={{ color: '#6B7280', fontSize: '1rem', lineHeight: 1.6 }}>
              Select your motorcycle model below to view exact-fit stainless steel engine covers, leg guards, mud guards, and stands with zero modification required.
            </p>
          </div>

          {/* 6 Named Motorcycle Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px'
            }}
          >
            {bikeCategories.map((bike) => (
              <div
                key={bike.name}
                className="card"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E5E7EB',
                  overflow: 'hidden',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)'
                }}
              >
                {/* Image */}
                <div style={{ position: 'relative', height: '210px', overflow: 'hidden', background: '#E5E7EB' }}>
                  <img
                    src={bike.image}
                    alt={bike.fullName}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center center', transition: 'transform 0.4s ease' }}
                    onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.04)')}
                    onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  <span
                    className="badge"
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(32, 33, 36, 0.9)',
                      color: '#FFFFFF',
                      fontSize: '0.74rem',
                      fontWeight: 700
                    }}
                  >
                    {bike.itemCount}
                  </span>
                </div>

                {/* Card Body */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#202124', marginBottom: '4px' }}>
                      {bike.name}
                    </h3>
                    <div style={{ fontSize: '0.82rem', color: '#E87524', fontWeight: 600, marginBottom: '10px' }}>
                      {bike.models}
                    </div>
                    <p style={{ fontSize: '0.88rem', color: '#6B7280', lineHeight: 1.5, marginBottom: '20px' }}>
                      {bike.description}
                    </p>
                  </div>

                  <Link
                    to={`/shop?bike=${encodeURIComponent(bike.name)}`}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      padding: '11px',
                      fontSize: '0.92rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    View Accessories
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. POPULAR ACCESSORIES
          ========================================================================= */}
      <section style={{ padding: '60px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#E87524', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Inventory Highlights
              </span>
              <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)', fontWeight: 900, color: '#202124', marginTop: '6px', fontFamily: 'var(--font-heading)' }}>
                Popular Accessories
              </h2>
            </div>
            <Link to="/shop" className="btn btn-secondary btn-sm hover-orange" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              View All Catalogue <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
            {popularAccessories.map((cat, idx) => (
              <Link
                key={idx}
                to={cat.link}
                className="card"
                style={{
                  padding: 0,
                  backgroundColor: '#F9FAFB',
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  overflow: 'hidden',
                  textDecoration: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.25s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#E87524';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#E5E7EB';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ height: '160px', overflow: 'hidden', background: '#E5E7EB' }}>
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '8px' }}
                  />
                </div>
                <div style={{ padding: '16px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#E87524', fontWeight: 700, textTransform: 'uppercase' }}>
                    {cat.subtitle}
                  </span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#202124', margin: '4px 0 8px' }}>
                    {cat.title}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: '#6B7280', lineHeight: 1.45, marginBottom: '12px' }}>
                    {cat.description}
                  </p>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#E87524', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    Browse Category <ChevronRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. FEATURED PRODUCTS (Real Products with Exact Selling Prices)
          ========================================================================= */}
      <section style={{ padding: '70px 0', backgroundColor: '#F7F8FA' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#E87524', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Verified Performance & Protection
              </span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.3rem)', fontWeight: 900, color: '#202124', marginTop: '6px', fontFamily: 'var(--font-heading)' }}>
                Featured Accessories
              </h2>
              <p style={{ color: '#6B7280', fontSize: '0.95rem', marginTop: '4px' }}>
                Handcrafted 304-grade stainless steel components with free workshop fitting available on all accessories.
              </p>
            </div>
            <Link to="/shop" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              Explore Full Shop <ArrowRight size={16} />
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '24px'
            }}
          >
            {featuredProducts.length > 0 ? (
              featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center', color: '#6B7280' }}>
                Loading verified accessories catalog...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. 304-GRADE STEEL & LIFETIME RUSTING GUARANTEE SECTION (PHASE 3 & 4)
          ========================================================================= */}
      <section
        style={{
          padding: '80px 0',
          backgroundColor: '#FFFFFF',
          borderTop: '1px solid #E5E7EB',
          borderBottom: '1px solid #E5E7EB'
        }}
      >
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'center' }}>
            {/* Left Column: Steel Claims & Guarantee Details */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 14px',
                  borderRadius: '50px',
                  backgroundColor: 'rgba(232, 117, 36, 0.1)',
                  color: '#E87524',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  marginBottom: '16px'
                }}
              >
                <ShieldCheck size={16} />
                Craftsmanship & Material Guarantee
              </div>

              <h2
                style={{
                  fontSize: 'clamp(1.9rem, 3.5vw, 2.6rem)',
                  fontWeight: 900,
                  color: '#202124',
                  lineHeight: 1.2,
                  marginBottom: '18px',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                {steelGuarantee.title || '304-Grade Stainless Steel & Lifetime Rusting Guarantee'}
              </h2>

              <p style={{ color: '#4B5563', fontSize: '1.02rem', lineHeight: 1.65, marginBottom: '20px' }}>
                {steelGuarantee.description ||
                  'Our handcrafted stainless steel accessories are engineered from genuine high-tensile 304-grade alloy, offering maximum structural rigidity, premium mirror finish, and complete protection against all weather rust.'}
              </p>

              {/* Terms Callout Card */}
              <div
                style={{
                  backgroundColor: '#F7F8FA',
                  borderLeft: '4px solid #E87524',
                  borderRadius: '8px',
                  padding: '16px 20px',
                  marginBottom: '28px'
                }}
              >
                <strong style={{ display: 'block', color: '#202124', fontSize: '0.95rem', marginBottom: '6px' }}>
                  Guarantee Terms & Scope:
                </strong>
                <p style={{ fontSize: '0.88rem', color: '#6B7280', lineHeight: 1.5, margin: 0 }}>
                  {steelGuarantee.guaranteeTerms ||
                    'Lifetime Rusting Guarantee applies specifically to all our 304-grade stainless steel crash guards, engine covers, and mounting stands. Free replacement or servicing if corrosion occurs under normal riding conditions.'}
                </p>
              </div>

              {/* 4 Feature Points */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '32px' }}>
                {(steelGuarantee.features || [
                  'High Nickel-Chromium 304 Alloy',
                  'Zero-Flake Mirror Polish Finish',
                  'Heavy Wall-Thickness Tubes & Plates',
                  'Direct Workshop Fitting Guarantee'
                ]).map((feat, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle size={16} color="#E87524" />
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#202124' }}>
                      {feat}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <Link to="/shop" className="btn btn-primary">
                  Explore Stainless Steel Accessories
                </Link>
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ color: '#25D366' }}
                >
                  <MessageCircle size={18} /> Inquire About Guarantee
                </a>
              </div>
            </div>

            {/* Right Column: Visual Presentation */}
            <div
              style={{
                backgroundColor: '#F9FAFB',
                border: '1px solid #E5E7EB',
                borderRadius: '16px',
                padding: '32px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
              }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E5E7EB', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#E87524', fontFamily: 'var(--font-heading)' }}>
                    304
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#202124', marginTop: '4px' }}>
                    Grade Steel
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Genuine Alloy Spec</span>
                </div>

                <div style={{ background: '#FFFFFF', padding: '20px', borderRadius: '12px', border: '1px solid #E5E7EB', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#25D366', fontFamily: 'var(--font-heading)' }}>
                    100%
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#202124', marginTop: '4px' }}>
                    Rust Proof
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>Lifetime Coverage</span>
                </div>
              </div>

              <div style={{ background: '#FFFFFF', borderRadius: '12px', padding: '20px', border: '1px solid #E5E7EB' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#202124', marginBottom: '8px' }}>
                  Why 304 Stainless Steel Outperforms Chrome Plating:
                </h4>
                <ul style={{ paddingLeft: '18px', margin: 0, color: '#6B7280', fontSize: '0.86rem', lineHeight: 1.6 }}>
                  <li>Solid alloy throughout — no thin surface chrome plating that peels off or flakes.</li>
                  <li>Exceptional tensile strength resists dents from stone chips and speed bumps.</li>
                  <li>Mirror polish can be easily buffed back to showroom luster after years of riding.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. OTHER SERVICES (PHASE 10: Denting, Painting, Chassis Repair, Accidental Repair)
          ========================================================================= */}
      <section style={{ padding: '70px 0', backgroundColor: '#F7F8FA' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 48px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#E87524', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Workshop Studio Services
            </span>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.3rem)', fontWeight: 900, color: '#202124', marginTop: '6px', fontFamily: 'var(--font-heading)' }}>
              Other Services
            </h2>
            <p style={{ color: '#6B7280', fontSize: '0.96rem', lineHeight: 1.6 }}>
              In addition to our ready-stock stainless steel accessories, our master mechanics provide in-person metal restoration, painting, and chassis repair at the workshop.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '24px'
            }}
          >
            {activeServices.map((service, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: 0,
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E5E7EB',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                }}
              >
                <div>
                  <div style={{ height: '170px', overflow: 'hidden', background: '#F3F4F6' }}>
                    <img
                      src={service.image || '/images/products/image-unavailable.svg'}
                      alt={service.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/products/image-unavailable.svg';
                      }}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '8px' }}
                    />
                  </div>
                  <div style={{ padding: '20px 20px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#202124' }}>
                        {service.name}
                      </h3>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'rgba(232, 117, 36, 0.1)',
                          color: '#E87524',
                          fontWeight: 700,
                          fontSize: '0.72rem'
                        }}
                      >
                        {service.price && service.price > 0 ? `FROM ₹${service.price}` : 'Quote on Request'}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.86rem', color: '#6B7280', lineHeight: 1.5, marginBottom: '14px' }}>
                      {service.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#4B5563', marginBottom: '16px' }}>
                      <Clock size={14} color="#E87524" />
                      <span>Est. Duration: {service.estimatedDuration || '1 - 2 Hours'}</span>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '0 20px 20px' }}>
                  <Link
                    to="/book-appointment"
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      padding: '10px',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <Calendar size={16} /> Book Service Appointment
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          8. WORKSHOP GALLERY
          ========================================================================= */}
      {gallery.length > 0 && (
        <section style={{ padding: '70px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid #E5E7EB', borderBottom: '1px solid #E5E7EB' }}>
          <div className="container">
            <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#E87524', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Workshop Showcase
              </span>
              <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)', fontWeight: 900, color: '#202124', marginTop: '6px', fontFamily: 'var(--font-heading)' }}>
                Real Custom Builds & Fitting
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '16px'
              }}
            >
              {gallery.slice(0, 4).map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    position: 'relative',
                    height: '220px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                  }}
                >
                  <img
                    src={item.imageUrl || '/images/products/image-unavailable.svg'}
                    alt={item.title || 'Modified Motorcycle'}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/products/image-unavailable.svg';
                    }}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#F3F4F6', padding: '8px' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'linear-gradient(transparent, rgba(32, 33, 36, 0.9))',
                      padding: '16px',
                      color: '#FFFFFF'
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem', display: 'block' }}>{item.title}</strong>
                    <span style={{ fontSize: '0.74rem', color: '#E5E7EB' }}>{item.bikeModel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          9. LOOKING FOR PARTS FOR ANOTHER BIKE? (PHASE 11) & CONTACT / WHATSAPP CTA
          ========================================================================= */}
      <section style={{ padding: '80px 0', backgroundColor: '#F7F8FA' }}>
        <div className="container">
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '2px dashed #E87524',
              borderRadius: '18px',
              padding: '48px 36px',
              textAlign: 'center',
              maxWidth: '820px',
              margin: '0 auto',
              boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: 'rgba(232, 117, 36, 0.1)',
                color: '#E87524',
                marginBottom: '18px'
              }}
            >
              <Search size={26} />
            </div>

            <h2
              style={{
                fontSize: 'clamp(1.7rem, 3.2vw, 2.3rem)',
                fontWeight: 900,
                color: '#202124',
                marginBottom: '16px',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Looking for Parts for Another Bike?
            </h2>

            {/* Exact Required Text per Phase 11 */}
            <p
              style={{
                fontSize: 'clamp(1rem, 1.8vw, 1.1rem)',
                color: '#4B5563',
                lineHeight: 1.65,
                maxWidth: '680px',
                margin: '0 auto 28px'
              }}
            >
              Don't see your required bike part in our catalogue? Contact us with your motorcycle model and required accessory. We can check availability and arrange the item on order.
            </p>

            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href={orderPartsWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{
                  padding: '13px 26px',
                  fontSize: '0.96rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#25D366',
                  borderColor: '#25D366'
                }}
              >
                <MessageCircle size={18} />
                WhatsApp Enquiry
              </a>

              <Link
                to="/contact"
                className="btn btn-secondary"
                style={{
                  padding: '13px 26px',
                  fontSize: '0.96rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <PhoneCall size={18} />
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          10. WORKSHOP LOCATION & INTERACTIVE MAP PREVIEW
          ========================================================================= */}
      <section style={{ padding: '70px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid #E5E7EB' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '32px',
              alignItems: 'center',
              backgroundColor: '#0A0B0E',
              borderRadius: '18px',
              padding: 'clamp(24px, 4vw, 40px)',
              border: '1px solid rgba(245, 166, 35, 0.3)',
              boxShadow: '0 12px 32px rgba(10, 11, 14, 0.14)'
            }}
          >
            {/* Left: Business Location Info & Actions */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '5px 12px',
                  borderRadius: '50px',
                  backgroundColor: 'rgba(245, 166, 35, 0.12)',
                  border: '1px solid rgba(245, 166, 35, 0.3)',
                  color: '#F5A623',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  marginBottom: '14px'
                }}
              >
                <MapPin size={13} /> Visit Our Workshop
              </div>

              <h2
                style={{
                  fontSize: 'clamp(1.6rem, 3vw, 2.1rem)',
                  fontWeight: 900,
                  color: '#FFFFFF',
                  marginBottom: '12px',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Khan Bike Modification Location
              </h2>

              <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '20px' }}>
                Drop by our workshop for free accessory fitting, 304-grade stainless steel parts inspection, or custom denting & painting consultations.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '26px', color: '#E2E8F0', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <MapPin size={18} color="#F5A623" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{contactInfo.address || 'Khan Bike Modification Workshop'}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <PhoneCall size={16} color="#F5A623" style={{ flexShrink: 0 }} />
                  <span>{contactInfo.phone || '+91 94162-56788'}</span>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <Clock size={16} color="#F5A623" style={{ flexShrink: 0 }} />
                  <span>
                    {businessHours.weekdays || '10:00 AM - 08:30 PM'} (Closed: {businessHours.closedDay || 'Tuesday'})
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link
                  to="/contact"
                  className="btn"
                  style={{
                    background: 'linear-gradient(135deg, #F5A623 0%, #E87524 100%)',
                    color: '#0A0B0E',
                    fontWeight: 800,
                    padding: '12px 22px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  View Location <ArrowRight size={16} />
                </Link>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    color: '#FFFFFF',
                    border: '1px solid rgba(255, 255, 255, 0.18)',
                    fontWeight: 700,
                    padding: '12px 20px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Navigation size={15} color="#F5A623" /> Get Directions
                </a>
              </div>
            </div>

            {/* Right: Small Interactive Map Preview */}
            <div
              style={{
                height: '280px',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(245, 166, 35, 0.35)',
                backgroundColor: '#1E293B'
              }}
            >
              <iframe
                title="Khan Bike Modification Location Preview"
                src={mapPreviewSrc}
                width="100%"
                height="100%"
                style={{ border: 0, display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Floating Green WhatsApp Button */}
      <WhatsAppButton />
    </div>
  );
};

export default HomePage;
