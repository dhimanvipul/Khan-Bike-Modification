import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Wrench, Printer, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import WhatsAppButton from '../components/common/WhatsAppButton';

const BookingConfirmationPage = () => {
  const { reference } = useParams();
  const { siteContent, whatsappNumber } = useSite();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const res = await api.get(`/appointments/lookup/${reference}`);
        if (res.success && res.appointment) {
          setAppointment(res.appointment);
        }
      } catch (err) {
        console.error('Failed to load appointment', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [reference]);

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="pulse-orange" style={{ width: '48px', height: '48px', border: '3px solid var(--accent-orange)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 16px' }} />
          <p style={{ color: '#6B7280' }}>Retrieving appointment details...</p>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: '#202124' }}>Appointment Not Found</h2>
        <p style={{ color: '#6B7280', margin: '16px 0 24px' }}>
          We could not find an appointment with reference #{reference}.
        </p>
        <Link to="/book-appointment" className="btn btn-primary">
          Book New Appointment
        </Link>
      </div>
    );
  }

  const contact = siteContent?.contact || {};
  const appointmentWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi Khan Bike Modification, I have an inquiry about my Appointment Booking #${appointment.bookingReference}. Customer: ${appointment.customer.name}, Bike: ${appointment.bikeDetails.brand} ${appointment.bikeDetails.model}.`
  )}`;

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        {/* Success Banner */}
        <div
          className="card"
          style={{
            textAlign: 'center',
            padding: '40px 24px',
            marginBottom: '32px',
            borderTop: '4px solid var(--accent-orange)',
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.05)'
          }}
        >
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#FFF5ED',
              border: '2px solid var(--accent-orange)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}
          >
            <CheckCircle2 size={36} color="var(--accent-orange)" />
          </div>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#202124', marginBottom: '8px' }}>
            Workshop Slot Requested!
          </h1>
          <p style={{ color: '#4B5563', fontSize: '1.05rem', marginBottom: '16px' }}>
            We have reserved a bay slot for <strong style={{ color: '#202124' }}>{appointment.customer.name}</strong>.
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: '#F9FAFB', padding: '8px 18px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
            <span style={{ fontSize: '0.85rem', color: '#6B7280', textTransform: 'uppercase', fontWeight: 600 }}>Booking Reference:</span>
            <strong style={{ color: 'var(--accent-orange)', fontSize: '1.1rem', letterSpacing: '1px' }}>{appointment.bookingReference}</strong>
          </div>
        </div>

        {/* Appointment Summary Card */}
        <div className="card" style={{ padding: '32px', marginBottom: '32px', backgroundColor: '#FFFFFF', borderRadius: '14px' }}>
          {/* Status Badge */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #E5E7EB', paddingBottom: '16px', marginBottom: '24px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#6B7280', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Status</span>
              <span className={`badge ${appointment.status === 'approved' ? 'badge-success' : appointment.status === 'requested' ? 'badge-warning' : 'badge-neutral'}`}>
                {appointment.status.toUpperCase()}
              </span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.8rem', color: '#6B7280', display: 'block', marginBottom: '4px', fontWeight: 600 }}>Service</span>
              <strong style={{ color: '#202124' }}>{appointment.serviceName}</strong>
            </div>
          </div>

          {/* Date, Time & Motorcycle Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            <div style={{ background: '#F9FAFB', padding: '16px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-orange)', marginBottom: '4px' }}>
                <Calendar size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Appointment Date</span>
              </div>
              <strong style={{ fontSize: '1.1rem', color: '#202124' }}>{appointment.appointmentDate}</strong>
            </div>

            <div style={{ background: '#F9FAFB', padding: '16px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-orange)', marginBottom: '4px' }}>
                <Clock size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Scheduled Bay Slot</span>
              </div>
              <strong style={{ fontSize: '1.1rem', color: '#202124' }}>{appointment.timeSlot}</strong>
            </div>

            <div style={{ background: '#F9FAFB', padding: '16px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-orange)', marginBottom: '4px' }}>
                <Wrench size={18} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Motorcycle Model</span>
              </div>
              <strong style={{ fontSize: '1.1rem', color: '#202124' }}>
                {appointment.bikeDetails.brand} {appointment.bikeDetails.model}
              </strong>
            </div>
          </div>

          {/* Workshop Address */}
          <div style={{ background: '#FFF5ED', border: '1px solid rgba(232, 117, 36, 0.3)', padding: '20px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
            <MapPin size={22} color="var(--accent-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ color: '#202124', display: 'block', marginBottom: '4px' }}>Workshop Location & Instructions</strong>
              <p style={{ color: '#4B5563', fontSize: '0.9rem', lineHeight: '1.6' }}>
                {contact.address || 'Khan Bike Modification Workshop, Main Market Road, India'}
                <br />
                Please arrive 10-15 minutes prior to your allocated slot so our technician can perform the initial intake assessment.
              </p>
            </div>
          </div>

          {appointment.additionalRequirements && (
            <div style={{ fontSize: '0.88rem', color: '#6B7280' }}>
              <strong>Your Notes:</strong> {appointment.additionalRequirements}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => window.print()} className="btn btn-secondary">
            <Printer size={18} /> Print Appointment Pass
          </button>

          <a href={appointmentWhatsAppUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={18} color="#25D366" />
            <span>Chat on WhatsApp about this Booking</span>
          </a>

          <Link to="/" className="btn btn-primary">
            <span>Back to Home</span> <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default BookingConfirmationPage;
