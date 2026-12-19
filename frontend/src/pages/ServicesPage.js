import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, Calendar, MessageSquare, Wrench } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';
import { resolveServiceImage, FALLBACK_SERVICE_PLACEHOLDER } from '../utils/serviceImageHelper';

// Exact 4 Official Services (Phase 10)
const DEFAULT_SERVICES = [
  {
    name: 'Denting',
    slug: 'denting',
    description: 'Expert metal dent removal and contour restoration for motorcycle fuel tanks, mudguards, and side panels. Specialized tools used to maintain metal gauge and factory symmetry.',
    price: 0,
    priceNote: 'Contact us for pricing',
    estimatedDuration: '1 - 3 Hours',
    image: '/images/services/denting.jpg',
    features: [
      'Paintless dent repair techniques where applicable',
      'Fuel tank internal inspection & flush',
      'Contour matching to original OEM curvature'
    ]
  },
  {
    name: 'Painting',
    slug: 'painting',
    description: 'Professional high-gloss, matte, or custom multi-stage paint jobs. Multi-coat primer, color matching, and UV-resistant clear coat baked in clean conditions.',
    price: 0,
    priceNote: 'Contact us for pricing',
    estimatedDuration: '1 - 2 Days',
    image: '/images/services/painting.jpg',
    features: [
      'High-grade polyurethane & epoxy primers',
      'Exact factory color code formulation',
      'Scratch-resistant clear coat buffing'
    ]
  },
  {
    name: 'Chassis Repair',
    slug: 'chassis-repair',
    description: 'Heavy motorcycle frame alignment, swingarm truing, fork straightening, and high-tensile TIG/MIG welding for accident recovery or vibration damping.',
    price: 0,
    priceNote: 'Contact us for pricing',
    estimatedDuration: '2 - 4 Hours',
    image: '/images/services/chassis-repair.jpg',
    features: [
      'Precision jig laser measurement',
      'High-tensile structural weld reinforcements',
      'Headstock bearing and swingarm pivot check'
    ]
  },
  {
    name: 'Accidental Repair',
    slug: 'accidental-repair',
    description: 'Complete end-to-end accident damage rehabilitation. From front fork rebuilds, wheel truing, handlebar swaps, engine casing checks to full cosmetic restoration.',
    price: 0,
    priceNote: 'Contact us for pricing',
    estimatedDuration: 'Quote after inspection',
    image: '/images/services/accidental-repair.jpg',
    features: [
      'Complete insurance claim assistance & estimation',
      'Full chassis, electrical, and steering inspection',
      'Authentic replacement parts and custom fitting'
    ]
  }
];

const ServicesPage = () => {
  const { whatsappNumber } = useSite();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.get('/services');
        if (res.success && res.services && res.services.length > 0) {
          setServices(res.services);
        } else {
          setServices(DEFAULT_SERVICES);
        }
      } catch (err) {
        console.error('Failed to load services', err);
        setServices(DEFAULT_SERVICES);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const displayServices = services.length > 0 ? services : DEFAULT_SERVICES;

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: '#F7F8FA', minHeight: '100vh' }}>
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: 'left', marginBottom: '44px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#E87524', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '8px' }}>
            <Wrench size={16} /> Workshop Studio Craftsmanship
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.7rem)', fontWeight: 900, color: '#202124', marginBottom: '12px', fontFamily: 'var(--font-heading)' }}>
            Other Services
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1.05rem', maxWidth: '780px', lineHeight: 1.6 }}>
            In addition to our ready-stock stainless steel accessories catalogue, our certified motorcycle technicians provide specialised in-workshop Denting, Painting, Chassis Repair, and Accidental Repair.
          </p>
        </div>

        {/* Services List */}
        {loading ? (
          <div style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="pulse-orange" style={{ width: '40px', height: '40px', border: '3px solid #E87524', borderTopColor: 'transparent', borderRadius: '50%' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '30px' }}>
            {displayServices.map((service, index) => {
              // Context-aware WhatsApp message for services (Phase 14)
              const serviceWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                `Hi Khan Bike Modification, I would like to inquire about the "${service.name}" service for my motorcycle. Please share pricing and workshop appointment availability.`
              )}`;

              const hasCustomPrice = service.price && service.price > 0;
              const serviceImg = resolveServiceImage(service);
              const isFallbackImg = serviceImg === FALLBACK_SERVICE_PLACEHOLDER;

              return (
                <div
                  key={service._id || index}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    padding: '0',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E5E7EB',
                    overflow: 'hidden',
                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)'
                  }}
                >
                  {/* Service Image (Consistent 3:2 Workshop Frame) */}
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '3 / 2',
                      position: 'relative',
                      overflow: 'hidden',
                      backgroundColor: isFallbackImg ? '#F3F4F6' : '#111418',
                      borderBottom: '2px solid rgba(245, 166, 35, 0.35)'
                    }}
                  >
                    <img
                      src={serviceImg}
                      alt={`${service.name} workshop service`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_SERVICE_PLACEHOLDER;
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: isFallbackImg ? 'contain' : 'cover',
                        objectPosition: 'center',
                        display: 'block',
                        padding: isFallbackImg ? '12px' : 0
                      }}
                    />
                    <div style={{ position: 'absolute', top: '14px', right: '14px' }}>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: '#FFFFFF',
                          color: '#E87524',
                          border: '1px solid #E5E7EB',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
                        }}
                      >
                        {hasCustomPrice ? `FROM ₹${service.price?.toLocaleString('en-IN')}` : 'Contact us for pricing'}
                      </span>
                    </div>
                  </div>

                  {/* Service Body */}
                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <h2 style={{ fontSize: '1.35rem', marginBottom: '8px', color: '#202124', fontWeight: 800 }}>
                        {service.name}
                      </h2>

                      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', color: '#6B7280', fontSize: '0.85rem', marginBottom: '14px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Clock size={15} color="#E87524" /> Est. Duration: {service.estimatedDuration || '1 - 2 Hours'}
                        </span>
                      </div>

                      <p style={{ color: '#4B5563', fontSize: '0.92rem', marginBottom: '18px', lineHeight: 1.6 }}>
                        {service.description}
                      </p>

                      {/* Feature Bullet Points */}
                      {service.features && service.features.length > 0 && (
                        <div style={{ marginBottom: '24px' }}>
                          <span style={{ fontSize: '0.8rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                            Service Highlights:
                          </span>
                          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {service.features.map((feat, idx) => (
                              <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem', color: '#4B5563' }}>
                                <CheckCircle size={15} color="#E87524" style={{ flexShrink: 0, marginTop: '3px' }} />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                      <Link
                        to={`/book-appointment?service=${service._id || service.slug}`}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                      >
                        <Calendar size={16} />
                        <span>Book Appointment</span>
                      </Link>

                      <a
                        href={serviceWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '12px 16px', borderRadius: '8px', color: '#25D366' }}
                        title="Chat about this service on WhatsApp"
                      >
                        <MessageSquare size={16} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default ServicesPage;
