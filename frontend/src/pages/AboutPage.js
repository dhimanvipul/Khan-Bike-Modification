import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Shield, CheckCircle, Award, ArrowRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';

const AboutPage = () => {
  const { siteContent } = useSite();
  const about = siteContent?.about || {};

  return (
    <div style={{ padding: '50px 0 90px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '850px', marginBottom: '48px' }}>
          <span className="section-badge">Master Customizers</span>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, color: '#202124', marginBottom: '16px' }}>
            {about.title || 'About Khan Bike Modification'}
          </h1>
          <p style={{ color: '#4B5563', fontSize: '1.15rem', lineHeight: 1.65 }}>
            {about.story ||
              'Khan Bike Modification is your dedicated motorcycle performance and visual styling destination. We specialize in precision accessory fitting, custom lighting, crash protection, and bespoke motorcycle aesthetics with zero compromise on safety and durability.'}
          </p>
        </div>

        {/* Experience & Highlights Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '50px' }}>
          <div className="card" style={{ borderLeft: '4px solid var(--accent-orange)', backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
            <Award size={32} color="var(--accent-orange)" style={{ marginBottom: '12px' }} />
            <h3 style={{ marginBottom: '8px', color: '#202124', fontWeight: 700 }}>{about.experienceYears || '8+ Years Crafting Custom Rides'}</h3>
            <p style={{ color: '#6B7280', fontSize: '0.92rem' }}>
              Years of practical workshop experience with Royal Enfield, Yamaha, Honda, Hero, KTM, and modern superbikes.
            </p>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #0284C7', backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
            <Shield size={32} color="#0284C7" style={{ marginBottom: '12px' }} />
            <h3 style={{ marginBottom: '8px', color: '#202124', fontWeight: 700 }}>Zero Wire-Cutting Standard</h3>
            <p style={{ color: '#6B7280', fontSize: '0.92rem' }}>
              We preserve factory warranty and electrical integrity using high-grade coupler adapters and fuse relay kits.
            </p>
          </div>

          <div className="card" style={{ borderLeft: '4px solid var(--accent-orange)', backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
            <Wrench size={32} color="var(--accent-orange)" style={{ marginBottom: '12px' }} />
            <h3 style={{ marginBottom: '8px', color: '#202124', fontWeight: 700 }}>The Two-Price Promise</h3>
            <p style={{ color: '#6B7280', fontSize: '0.92rem' }}>
              Full transparency on every part. Know exactly what the part costs alone, and what professional installation costs.
            </p>
          </div>
        </div>

        {/* Workshop Philosophy & Details */}
        <div className="card" style={{ padding: '40px', marginBottom: '50px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '16px', color: '#202124', fontWeight: 800 }}>Our Workshop Equipment & Philosophy</h2>
              <p style={{ color: '#4B5563', fontSize: '1rem', lineHeight: 1.7, marginBottom: '24px' }}>
                {about.workshopDescription ||
                  'Equipped with specialized motorcycle tools, diagnostic gear, and genuine wiring harnesses to ensure safe and clean installations.'}
              </p>

              <h4 style={{ color: '#202124', marginBottom: '14px', fontWeight: 700 }}>Why Riders Choose Khan Bike Modification:</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(
                  about.highlights || [
                    'Professional installation with zero wiring cut policy',
                    'Compatible accessories for Hero, Honda, Royal Enfield, Yamaha & more',
                    'Free workshop fitting available on all accessories',
                    'Experienced technicians specializing in performance styling'
                  ]
                ).map((hl, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#4B5563', fontSize: '0.95rem' }}>
                    <CheckCircle size={18} color="var(--accent-orange)" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Workshop Image Preview */}
            <div
              style={{
                borderRadius: '12px',
                overflow: 'hidden',
                height: 'clamp(240px, 38vw, 360px)',
                backgroundColor: '#111111',
                border: '1px solid rgba(232, 117, 36, 0.25)',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)'
              }}
            >
              <img
                src={
                  about.images && about.images.length > 0 && !about.images[0].includes('image-unavailable')
                    ? about.images[0]
                    : '/images/workshop-about.jpg'
                }
                alt="Khan Bike Modification Workshop"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/images/workshop-about.jpg';
                }}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', display: 'block' }}
              />
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ marginBottom: '16px', color: '#202124', fontWeight: 800 }}>Ready to Transform Your Motorcycle?</h3>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-primary">
              Browse Catalogue <ArrowRight size={18} />
            </Link>
            <Link to="/book-appointment" className="btn btn-secondary">
              Book Workshop Bay
            </Link>
          </div>
        </div>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default AboutPage;
