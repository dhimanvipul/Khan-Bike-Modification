import React, { useState } from 'react';
import { Phone, MapPin, Clock, MessageSquare, Send, CheckCircle, AlertCircle, Navigation, ExternalLink } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';

const ContactPage = () => {
  const { siteContent, whatsappNumber, whatsappDefaultMessage } = useSite();

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    bikeModel: '',
    subject: 'General Customization Enquiry',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const contact = siteContent?.contact || {};
  const businessHours = siteContent?.businessHours || {};

  const exactEmbedMapUrl = 'https://www.google.com/maps?q=29.2343139,77.0145548&hl=en&z=16&output=embed';
  const exactDirectionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=29.2343139,77.0145548';
  const exactGoogleMapsLink = contact.googleMapsUrl && contact.googleMapsUrl !== 'https://maps.google.com'
    ? contact.googleMapsUrl
    : 'https://maps.app.goo.gl/hyZHp9JRRnLN1kKk9';
  const mapSrc = contact.embedMapUrl && !contact.embedMapUrl.includes('Delhi')
    ? contact.embedMapUrl
    : exactEmbedMapUrl;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.post('/enquiries', formData);
      if (res.success) {
        setSuccessMsg(res.message || 'Thank you! Your enquiry has been received.');
        setFormData({
          name: '',
          mobile: '',
          email: '',
          bikeModel: '',
          subject: 'General Customization Enquiry',
          message: ''
        });
      } else {
        setErrorMsg(res.message || 'Could not submit enquiry. Please try again.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '32px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '800px', marginBottom: '24px' }}>
          <span className="section-badge">Get in Touch</span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.5rem)', fontWeight: 800, color: '#202124', marginBottom: '8px' }}>
            Contact Khan Bike Modification
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1.02rem', margin: 0 }}>
            Visit our workshop, get live directions below, or send us an enquiry directly.
          </p>
        </div>

        {/* 1. Immediate Full-Width Interactive Google Map Section (Above the Fold) */}
        <div
          className="card"
          style={{
            padding: 0,
            overflow: 'hidden',
            borderRadius: '14px',
            border: '1px solid rgba(245, 166, 35, 0.35)',
            boxShadow: '0 8px 28px rgba(10, 11, 14, 0.1)',
            marginBottom: '44px',
            backgroundColor: '#0A0B0E'
          }}
        >
          {/* Black & Gold Map Action Header Bar */}
          <div
            style={{
              backgroundColor: '#0A0B0E',
              padding: '14px 22px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid rgba(245, 166, 35, 0.25)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(245, 166, 35, 0.14)',
                  border: '1px solid rgba(245, 166, 35, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <MapPin size={18} color="#F5A623" />
              </div>
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-heading)', letterSpacing: '0.3px' }}>
                  Khan Bike Modification — Workshop Location
                </div>
                <div style={{ color: '#94A3B8', fontSize: '0.8rem' }}>
                  Interactive Google Map • Pin at 29.2343° N, 77.0146° E
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <a
                href={exactGoogleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#E2E8F0',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  padding: '9px 14px',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ExternalLink size={14} /> Open in Maps
              </a>
              <a
                href={exactDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{
                  background: 'linear-gradient(135deg, #F5A623 0%, #E87524 100%)',
                  color: '#0A0B0E',
                  border: 'none',
                  padding: '9px 18px',
                  borderRadius: '8px',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  boxShadow: '0 4px 14px rgba(232, 117, 36, 0.35)'
                }}
              >
                <Navigation size={15} /> Get Directions
              </a>
            </div>
          </div>

          {/* Interactive Map Frame (430px Desktop / 320px Mobile) */}
          <div className="kbm-contact-map-wrapper" style={{ width: '100%', backgroundColor: '#E5E7EB' }}>
            <iframe
              title="Khan Bike Modification Workshop Exact Location"
              src={mapSrc}
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block' }}
              allowFullScreen=""
              loading="eager"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Contact Grid: Form & Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', marginBottom: '60px' }}>
          {/* Left Column: Contact Form */}
          <div className="card" style={{ padding: '36px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', color: '#202124', fontWeight: 700 }}>Send Us a Message</h3>
            <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '24px' }}>
              Fill in your details and bike information. Our modification team will reply promptly.
            </p>

            {successMsg && (
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#059669', padding: '14px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={18} />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: 'var(--accent-red)', padding: '14px', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={18} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit mobile"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="you@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Your Motorcycle Brand & Model</label>
                <input
                  type="text"
                  placeholder="e.g. Royal Enfield Hunter 350 / Yamaha R15 V4"
                  value={formData.bikeModel}
                  onChange={(e) => setFormData({ ...formData, bikeModel: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Enquiry Message *</label>
                <textarea
                  required
                  placeholder="Describe the accessories or custom modification you need..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary btn-block"
                style={{ borderRadius: '10px' }}
              >
                <Send size={18} />
                <span>{submitting ? 'Submitting...' : 'Send Message'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Workshop Info & Direct WhatsApp */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Quick Contact Card */}
            <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', color: '#202124', fontWeight: 700 }}>Workshop Details</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <MapPin size={22} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#202124', display: 'block', marginBottom: '2px' }}>Workshop Address</strong>
                    <span style={{ color: '#6B7280', fontSize: '0.9rem' }}>
                      {contact.address || 'Khan Bike Modification Workshop, Main Market Road, Near City Center, India'}
                    </span>
                  </div>
                </li>

                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <Phone size={20} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#202124', display: 'block', marginBottom: '2px' }}>Phone Support</strong>
                    <span style={{ color: '#6B7280', fontSize: '0.9rem' }}>
                      {contact.phone || '+91 98765 43210'}
                    </span>
                  </div>
                </li>

                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <Clock size={20} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ color: '#202124', display: 'block', marginBottom: '2px' }}>Workshop Hours</strong>
                    <span style={{ color: '#6B7280', fontSize: '0.9rem', display: 'block' }}>
                      Weekdays: {businessHours.weekdays || '10:00 AM - 08:30 PM'}
                    </span>
                    <span style={{ color: '#6B7280', fontSize: '0.9rem', display: 'block' }}>
                      Weekends: {businessHours.weekends || '10:00 AM - 09:00 PM'}
                    </span>
                    <span style={{ color: '#B45309', fontSize: '0.85rem', fontWeight: 600 }}>
                      Weekly Holiday: {businessHours.closedDay || 'Tuesday'}
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Direct WhatsApp Card */}
            <div className="card" style={{ border: '1px solid #A7F3D0', background: '#ECFDF5', borderRadius: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MessageSquare size={22} color="#FFFFFF" />
                </div>
                <div>
                  <h4 style={{ color: '#065F46', fontWeight: 700 }}>Instant WhatsApp Support</h4>
                  <span style={{ fontSize: '0.82rem', color: '#047857' }}>Typically replies within minutes</span>
                </div>
              </div>
              <p style={{ color: '#047857', fontSize: '0.9rem', marginBottom: '16px' }}>
                Share bike photos or ask immediate technical questions regarding parts compatibility and fitting schedules.
              </p>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappDefaultMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-block"
                style={{ background: '#25D366', color: '#FFFFFF', fontWeight: 700, borderRadius: '8px' }}
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      <WhatsAppButton />

      <style>{`
        .kbm-contact-map-wrapper {
          height: 430px;
        }
        @media (max-width: 768px) {
          .kbm-contact-map-wrapper {
            height: 320px;
          }
        }
      `}</style>
    </div>
  );
};

export default ContactPage;
