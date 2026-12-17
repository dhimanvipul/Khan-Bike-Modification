import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  AlertCircle,
  Sparkles,
  Info,
  Phone,
  Clock,
  Share2,
  Edit2,
  X
} from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import ImageUploadField from '../../components/admin/ImageUploadField';
import { isValidHttpUrl, isValidGoogleMapsUrl } from '../../utils/mapUtils';

const DEFAULT_CONTENT = {
  brandName: 'Khan Bike Modification',
  tagline: 'Style. Performance. Perfection.',
  hero: {
    smallLabel: 'KHAN BIKE MODIFICATION',
    heading: 'Strong Protection. Lasting Performance.',
    subtitle: 'Premium bike accessories crafted using 304-grade stainless steel, designed for durability and dependable protection.',
    ctaShopText: 'Explore Accessories',
    ctaWhatsAppText: 'Contact on WhatsApp',
    bannerImages: []
  },
  about: {
    title: 'About Khan Bike Modification',
    story: 'Khan Bike Modification has been delivering precision fabrication, custom body kits, heavy-duty crash protection, and bespoke styling for riders across India.',
    experienceYears: '8+ Years Crafting Custom Rides',
    workshopDescription: 'Equipped with specialized motorcycle tools, diagnostic gear, and clean wiring harnesses to ensure safe installations.',
    images: ['/images/workshop-about.jpg']
  },
  gallery: [],
  contact: {
    phone: '+91 98765 43210',
    whatsappNumber: '919416256788',
    email: 'support@khanbikemodification.com',
    address: 'Khan Bike Modification Workshop, Main Market Road',
    googleMapsUrl: ''
  },
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
    whatsapp: '',
    showFacebook: true,
    showInstagram: true,
    showYoutube: true,
    showWhatsApp: true
  },
  businessHours: {
    weekdays: '10:00 AM - 08:30 PM',
    weekends: '10:00 AM - 09:00 PM',
    closedDay: 'Tuesday'
  }
};

const SOCIAL_PLATFORMS = [
  {
    name: 'Facebook',
    urlKey: 'facebook',
    toggleKey: 'showFacebook',
    placeholder: 'https://facebook.com/yourpage'
  },
  {
    name: 'Instagram',
    urlKey: 'instagram',
    toggleKey: 'showInstagram',
    placeholder: 'https://instagram.com/yourhandle'
  },
  {
    name: 'YouTube',
    urlKey: 'youtube',
    toggleKey: 'showYoutube',
    placeholder: 'https://youtube.com/@yourchannel'
  },
  {
    name: 'WhatsApp',
    urlKey: 'whatsapp',
    toggleKey: 'showWhatsApp',
    placeholder: 'https://wa.me/919416256788 (optional — uses business WhatsApp if blank)'
  }
];

const normalizeMergedContent = (raw = {}) => {
  const rawSocial = raw.socialLinks || {};
  return {
    ...DEFAULT_CONTENT,
    ...raw,
    hero: { ...DEFAULT_CONTENT.hero, ...(raw.hero || {}) },
    about: { ...DEFAULT_CONTENT.about, ...(raw.about || {}) },
    gallery: Array.isArray(raw.gallery) ? raw.gallery : DEFAULT_CONTENT.gallery,
    contact: { ...DEFAULT_CONTENT.contact, ...(raw.contact || {}) },
    socialLinks: {
      ...DEFAULT_CONTENT.socialLinks,
      ...rawSocial,
      showFacebook: rawSocial.showFacebook !== false,
      showInstagram: rawSocial.showInstagram !== false,
      showYoutube: rawSocial.showYoutube !== false,
      showWhatsApp: rawSocial.showWhatsApp !== false
    },
    businessHours: { ...DEFAULT_CONTENT.businessHours, ...(raw.businessHours || {}) }
  };
};

const AdminContentPage = () => {
  const { refreshContent } = useSite();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [draft, setDraft] = useState(DEFAULT_CONTENT);
  const [activeSection, setActiveSection] = useState(null); // 'homepage' | 'about' | 'contact' | 'store' | 'social'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      try {
        const res = await api.get('/content');
        if (res.success && res.content) {
          const merged = normalizeMergedContent(res.content);
          setContent(merged);
          setDraft(merged);
        }
      } catch (err) {
        console.error('Failed to load website content', err);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const openEditor = (sectionKey) => {
    setDraft(JSON.parse(JSON.stringify(content)));
    setErrorMsg('');
    setSuccessMsg('');
    setActiveSection(sectionKey);
  };

  const handleSaveSection = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Validate Contact Info Google Maps Link if provided
    if (activeSection === 'contact') {
      const mapUrl = (draft.contact?.googleMapsUrl || '').trim();
      if (mapUrl && !isValidGoogleMapsUrl(mapUrl)) {
        setErrorMsg('Please enter a valid Google Maps URL (e.g. https://maps.app.goo.gl/... or https://www.google.com/maps/...).');
        return;
      }
    }

    // Validate Social Media URLs if provided (preserve saved URLs when hidden)
    if (activeSection === 'social') {
      for (const platform of SOCIAL_PLATFORMS) {
        const linkVal = (draft.socialLinks?.[platform.urlKey] || '').trim();
        if (linkVal && !isValidHttpUrl(linkVal)) {
          setErrorMsg(`Please enter a valid ${platform.name} URL starting with https:// or http://.`);
          return;
        }
      }
    }

    setSaving(true);

    try {
      const cleanWa = String(draft.contact?.whatsappNumber || '').replace(/[^0-9]/g, '');
      const normalizedWa = cleanWa.length === 10 ? `91${cleanWa}` : cleanWa;

      const payload = {
        ...draft,
        contact: {
          ...draft.contact,
          whatsappNumber: normalizedWa || draft.contact?.whatsappNumber,
          googleMapsUrl: (draft.contact?.googleMapsUrl || '').trim()
        },
        socialLinks: {
          ...draft.socialLinks,
          facebook: (draft.socialLinks?.facebook || '').trim(),
          instagram: (draft.socialLinks?.instagram || '').trim(),
          youtube: (draft.socialLinks?.youtube || '').trim(),
          whatsapp: (draft.socialLinks?.whatsapp || '').trim(),
          showFacebook: draft.socialLinks?.showFacebook !== false,
          showInstagram: draft.socialLinks?.showInstagram !== false,
          showYoutube: draft.socialLinks?.showYoutube !== false,
          showWhatsApp: draft.socialLinks?.showWhatsApp !== false
        },
        whatsappSettings: normalizedWa
          ? {
              ...(draft.whatsappSettings || {}),
              phoneNumber: normalizedWa
            }
          : draft.whatsappSettings
      };

      const res = await api.put('/content', payload);
      if (res.success) {
        const updated = normalizeMergedContent(res.content || payload);
        setContent(updated);
        setDraft(updated);
        setActiveSection(null);
        setSuccessMsg('Website updated successfully. Changes are live on your website.');
        refreshContent();
      } else {
        setErrorMsg(res.message || 'Could not save website changes.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error saving website changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="kbm-admin-page">
        <div className="kbm-empty-card">Loading website settings...</div>
      </div>
    );
  }

  const sections = [
    {
      key: 'homepage',
      title: 'Homepage',
      icon: Sparkles,
      summary: `${content.hero?.heading || 'No heading set'} • ${(content.gallery || []).length} showcase photo(s)`,
      extra: content.hero?.bannerImages?.[0] ? 'Banner image uploaded' : 'Using brand logo hero'
    },
    {
      key: 'about',
      title: 'About Us',
      icon: Info,
      summary: `${content.about?.title || 'About Khan Bike Modification'} • ${content.about?.experienceYears || ''}`,
      extra: content.about?.images?.[0] ? 'Workshop photo uploaded' : 'No photo uploaded'
    },
    {
      key: 'contact',
      title: 'Contact Information',
      icon: Phone,
      summary: `${content.contact?.phone || 'Phone not set'} • WhatsApp: ${content.contact?.whatsappNumber || 'Not set'}`,
      extra: `${content.contact?.address || 'Address not set'}${
        content.contact?.googleMapsUrl && content.contact.googleMapsUrl !== 'https://maps.google.com'
          ? ' • Google Maps link configured'
          : ''
      }`
    },
    {
      key: 'store',
      title: 'Store Details',
      icon: Clock,
      summary: `Weekdays: ${content.businessHours?.weekdays || '—'} • Closed: ${content.businessHours?.closedDay || '—'}`,
      extra: `Weekends: ${content.businessHours?.weekends || '—'}`
    },
    {
      key: 'social',
      title: 'Social Media',
      icon: Share2,
      summary: SOCIAL_PLATFORMS.map((p) => {
        const hasUrl = Boolean(content.socialLinks?.[p.urlKey]) || p.urlKey === 'whatsapp';
        if (!hasUrl) return null;
        const shown = content.socialLinks?.[p.toggleKey] !== false;
        return `${p.name} (${shown ? 'Shown' : 'Hidden'})`;
      })
        .filter(Boolean)
        .join(' • ') || 'No social media links added yet',
      extra: 'Control social links and hide/show icons across footer'
    }
  ];

  const activeTitleMap = {
    homepage: 'Edit Homepage',
    about: 'Edit About Us',
    contact: 'Edit Contact Information',
    store: 'Edit Store Details',
    social: 'Edit Social Media'
  };

  return (
    <div className="kbm-admin-page">
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Website Management</h1>
          <p className="kbm-admin-subtitle">
            Choose any section below and click Edit to update website text, photos, hours, or contact info.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="kbm-alert-success">
          <CheckCircle size={17} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 5 Clean Website Section Cards */}
      <div className="kbm-list-stack">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <article key={sec.key} className="kbm-row-card">
              <div className="kbm-row-main" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: '#FFF7ED',
                    border: '1px solid #FED7AA',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#E87524',
                    flexShrink: 0
                  }}
                >
                  <Icon size={19} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h2 style={{ fontSize: '1.04rem', fontWeight: 800, color: '#111827', margin: '0 0 3px' }}>
                    {sec.title}
                  </h2>
                  <div style={{ fontSize: '0.86rem', color: '#374151', marginBottom: '2px', wordBreak: 'break-word' }}>
                    {sec.summary}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#6B7280' }}>{sec.extra}</div>
                </div>
              </div>

              <div className="kbm-row-actions">
                <button
                  type="button"
                  onClick={() => openEditor(sec.key)}
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: '40px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Edit2 size={14} /> Edit
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Focused Section Edit Modal */}
      {activeSection && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel">
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#E87524', fontWeight: 700, textTransform: 'uppercase' }}>
                  Website Management
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#111827', margin: '2px 0 0' }}>
                  {activeTitleMap[activeSection]}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection(null)}
                className="kbm-modal-close"
                aria-label="Close editor"
              >
                <X size={18} />
              </button>
            </div>

            {errorMsg && (
              <div className="kbm-alert-error">
                <AlertCircle size={17} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveSection}>
              {activeSection === 'homepage' && (
                <>
                  <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Top Promotional Label</label>
                      <input
                        type="text"
                        value={draft.hero?.smallLabel || ''}
                        onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, smallLabel: e.target.value } })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Main Heading *</label>
                      <input
                        type="text"
                        required
                        value={draft.hero?.heading || ''}
                        onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, heading: e.target.value } })}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Short Description</label>
                    <textarea
                      rows={2}
                      value={draft.hero?.subtitle || ''}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, subtitle: e.target.value } })}
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Shop Button Text</label>
                    <input
                      type="text"
                      value={draft.hero?.ctaShopText || ''}
                      onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, ctaShopText: e.target.value } })}
                      className="form-input"
                    />
                  </div>

                  <ImageUploadField
                    label="Homepage Banner Image (Optional)"
                    value={draft.hero?.bannerImages?.[0] || ''}
                    onChange={(url) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, bannerImages: url ? [url] : [] }
                      })
                    }
                    emptyValue=""
                    uploadButtonLabel="Upload Banner Image"
                    replaceButtonLabel="Replace Banner"
                    removeButtonLabel="Remove Banner"
                    helperText="Upload a banner image directly from your device."
                  />

                  <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid #E5E7EB' }}>
                    <strong style={{ display: 'block', marginBottom: '10px', fontSize: '0.94rem' }}>
                      Homepage Showcase Photos ({(draft.gallery || []).length})
                    </strong>
                    {(draft.gallery || []).length > 0 && (
                      <div className="kbm-modal-grid" style={{ marginBottom: '12px' }}>
                        {(draft.gallery || []).map((g, gIdx) => (
                          <div key={gIdx} className="kbm-info-box">
                            <img
                              src={g.imageUrl || '/images/products/image-unavailable.svg'}
                              alt={g.title || 'Workshop photo'}
                              style={{ width: '100%', height: '95px', objectFit: 'contain', backgroundColor: '#F3F4F6', borderRadius: '6px', marginBottom: '8px' }}
                            />
                            <input
                              type="text"
                              placeholder="Title"
                              value={g.title || ''}
                              onChange={(e) => {
                                const updated = [...(draft.gallery || [])];
                                updated[gIdx] = { ...updated[gIdx], title: e.target.value };
                                setDraft({ ...draft, gallery: updated });
                              }}
                              className="form-input"
                              style={{ marginBottom: '6px', padding: '6px 8px', fontSize: '0.82rem' }}
                            />
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <input
                                type="text"
                                placeholder="Bike model"
                                value={g.bikeModel || ''}
                                onChange={(e) => {
                                  const updated = [...(draft.gallery || [])];
                                  updated[gIdx] = { ...updated[gIdx], bikeModel: e.target.value };
                                  setDraft({ ...draft, gallery: updated });
                                }}
                                className="form-input"
                                style={{ flex: 1, padding: '6px 8px', fontSize: '0.82rem' }}
                              />
                              <button
                                type="button"
                                onClick={() => setDraft({ ...draft, gallery: (draft.gallery || []).filter((_, i) => i !== gIdx) })}
                                className="btn btn-danger btn-sm"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <ImageUploadField
                      label="Add Showcase Photo"
                      value=""
                      onChange={(url) => {
                        if (!url) return;
                        setDraft({
                          ...draft,
                          gallery: [
                            ...(draft.gallery || []),
                            { title: 'KBM Workshop Custom Build', bikeModel: 'Royal Enfield Bullet', imageUrl: url, category: 'Modification' }
                          ]
                        });
                      }}
                      emptyValue=""
                      uploadButtonLabel="Upload Showcase Photo"
                      helperText="Add a bike modification photo to your homepage gallery."
                    />
                  </div>
                </>
              )}

              {activeSection === 'about' && (
                <>
                  <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">About Us Heading</label>
                      <input
                        type="text"
                        value={draft.about?.title || ''}
                        onChange={(e) => setDraft({ ...draft, about: { ...draft.about, title: e.target.value } })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Experience Highlight</label>
                      <input
                        type="text"
                        value={draft.about?.experienceYears || ''}
                        onChange={(e) => setDraft({ ...draft, about: { ...draft.about, experienceYears: e.target.value } })}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">About Your Shop</label>
                    <textarea
                      rows={3}
                      value={draft.about?.story || ''}
                      onChange={(e) => setDraft({ ...draft, about: { ...draft.about, story: e.target.value } })}
                      className="form-textarea"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Workshop Description</label>
                    <textarea
                      rows={2}
                      value={draft.about?.workshopDescription || ''}
                      onChange={(e) => setDraft({ ...draft, about: { ...draft.about, workshopDescription: e.target.value } })}
                      className="form-textarea"
                    />
                  </div>

                  <ImageUploadField
                    label="About Us Workshop Image"
                    value={draft.about?.images?.[0] || ''}
                    onChange={(url) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, images: url ? [url] : [] }
                      })
                    }
                    emptyValue=""
                    uploadButtonLabel="Upload About Image"
                    replaceButtonLabel="Replace Image"
                    removeButtonLabel="Remove Image"
                    helperText="Shown on your About Us page."
                  />
                </>
              )}

              {activeSection === 'contact' && (
                <>
                  <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Phone Number</label>
                      <input
                        type="text"
                        value={draft.contact?.phone || ''}
                        onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, phone: e.target.value } })}
                        className="form-input"
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">WhatsApp Number</label>
                      <input
                        type="text"
                        value={draft.contact?.whatsappNumber || ''}
                        onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, whatsappNumber: e.target.value } })}
                        className="form-input"
                        placeholder="e.g. 911234567890"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      value={draft.contact?.email || ''}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="kbm-admin-google-maps-url">
                      Google Maps Link
                    </label>
                    <input
                      id="kbm-admin-google-maps-url"
                      type="url"
                      value={draft.contact?.googleMapsUrl || ''}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, googleMapsUrl: e.target.value } })}
                      className="form-input"
                      placeholder="https://maps.app.goo.gl/... or https://www.google.com/maps/..."
                    />
                    <p style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: '6px', marginBottom: 0 }}>
                      Paste your official Google Maps location or share link. Updates the public Contact map, Directions, and Footer link automatically.
                    </p>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Shop Address</label>
                    <textarea
                      rows={2}
                      value={draft.contact?.address || ''}
                      onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, address: e.target.value } })}
                      className="form-textarea"
                    />
                  </div>
                </>
              )}

              {activeSection === 'store' && (
                <div className="kbm-modal-grid">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Weekday Hours</label>
                    <input
                      type="text"
                      value={draft.businessHours?.weekdays || ''}
                      onChange={(e) => setDraft({ ...draft, businessHours: { ...draft.businessHours, weekdays: e.target.value } })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Weekend Hours</label>
                    <input
                      type="text"
                      value={draft.businessHours?.weekends || ''}
                      onChange={(e) => setDraft({ ...draft, businessHours: { ...draft.businessHours, weekends: e.target.value } })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Weekly Closed Day</label>
                    <input
                      type="text"
                      value={draft.businessHours?.closedDay || ''}
                      onChange={(e) => setDraft({ ...draft, businessHours: { ...draft.businessHours, closedDay: e.target.value } })}
                      className="form-input"
                    />
                  </div>
                </div>
              )}

              {activeSection === 'social' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {SOCIAL_PLATFORMS.map((platform) => {
                    const isShown = draft.socialLinks?.[platform.toggleKey] !== false;
                    return (
                      <div
                        key={platform.urlKey}
                        style={{
                          padding: '14px',
                          borderRadius: '10px',
                          border: isShown ? '1px solid #FDE68A' : '1px solid #E5E7EB',
                          backgroundColor: isShown ? '#FFFDF7' : '#F9FAFB'
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '10px',
                            flexWrap: 'wrap',
                            marginBottom: '10px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong style={{ color: '#111827', fontSize: '0.95rem' }}>{platform.name}</strong>
                            <span
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '999px',
                                backgroundColor: isShown ? '#ECFDF5' : '#F3F4F6',
                                color: isShown ? '#059669' : '#6B7280',
                                border: isShown ? '1px solid #A7F3D0' : '1px solid #D1D5DB'
                              }}
                            >
                              {isShown ? 'Shown' : 'Hidden'}
                            </span>
                          </div>

                          <label
                            htmlFor={`kbm-social-show-${platform.urlKey}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '8px',
                              cursor: 'pointer',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              color: '#374151',
                              userSelect: 'none'
                            }}
                          >
                            <input
                              id={`kbm-social-show-${platform.urlKey}`}
                              type="checkbox"
                              checked={isShown}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  socialLinks: {
                                    ...draft.socialLinks,
                                    [platform.toggleKey]: e.target.checked
                                  }
                                })
                              }
                              style={{
                                width: '17px',
                                height: '17px',
                                accentColor: '#E87524',
                                cursor: 'pointer'
                              }}
                            />
                            <span>Show Icon</span>
                          </label>
                        </div>

                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label className="form-label" htmlFor={`kbm-social-url-${platform.urlKey}`}>
                            {platform.name} URL
                          </label>
                          <input
                            id={`kbm-social-url-${platform.urlKey}`}
                            type="url"
                            value={draft.socialLinks?.[platform.urlKey] || ''}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                socialLinks: {
                                  ...draft.socialLinks,
                                  [platform.urlKey]: e.target.value
                                }
                              })
                            }
                            className="form-input"
                            placeholder={platform.placeholder}
                          />
                        </div>

                        {!isShown && (
                          <p style={{ fontSize: '0.76rem', color: '#6B7280', marginTop: '6px', marginBottom: 0 }}>
                            Icon hidden on website — saved URL is preserved and will reappear when enabled.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setActiveSection(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContentPage;
