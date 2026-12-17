import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, Clock, Shield, AlertCircle } from 'lucide-react';
import api from '../services/api';
import WhatsAppButton from '../components/common/WhatsAppButton';

const BookAppointmentPage = () => {
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('service');
  const navigate = useNavigate();

  const [services, setServices] = useState([]);

  // Form State
  const [customer, setCustomer] = useState({
    name: '',
    mobile: '',
    email: ''
  });

  const [bikeDetails, setBikeDetails] = useState({
    brand: '',
    model: '',
    regNumber: ''
  });

  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId || '');
  const [appointmentDate, setAppointmentDate] = useState(() => {
    // Tomorrow's date as default
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });

  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [referenceImage, setReferenceImage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch active services
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.get('/services');
        if (res.success && res.services) {
          setServices(res.services);
          if (!preselectedServiceId && res.services.length > 0) {
            setSelectedServiceId(res.services[0]._id);
          }
        }
      } catch (err) {
        console.error('Failed to load services', err);
      }
    };

    fetchServices();
  }, [preselectedServiceId]);

  // Fetch real-time available slots for selected date
  useEffect(() => {
    if (!appointmentDate) return;

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot('');
      try {
        const res = await api.get(`/appointments/available-slots?date=${appointmentDate}`);
        if (res.success) {
          setAvailableSlots(res.slots || []);
          // Pick first available slot
          const firstAvailable = res.slots.find((s) => s.isAvailable);
          if (firstAvailable) {
            setSelectedSlot(firstAvailable.slot);
          }
        }
      } catch (err) {
        console.error('Failed to load slots', err);
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [appointmentDate]);

  // Today's minimum date string
  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        customer,
        bikeDetails,
        serviceId: selectedServiceId,
        appointmentDate,
        timeSlot: selectedSlot,
        additionalRequirements,
        referenceImage
      };

      const res = await api.post('/appointments', payload);
      if (res.success && res.bookingReference) {
        navigate(`/booking-confirmation/${res.bookingReference}`);
      } else {
        setErrorMsg(res.message || 'Failed to submit appointment request.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit appointment request');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedServiceObj = services.find((s) => s._id === selectedServiceId);

  return (
    <div style={{ padding: '40px 0 80px', backgroundColor: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* Header */}
        <div style={{ marginBottom: '36px', textAlign: 'center' }}>
          <span className="section-badge">
            <Calendar size={14} /> Workshop Bay Scheduling
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#202124', marginBottom: '12px' }}>
            Book Motorcycle Modification Slot
          </h1>
          <p style={{ color: '#6B7280', fontSize: '1.05rem', maxWidth: '680px', margin: '0 auto' }}>
            Schedule an appointment for accessory installation, lighting upgrades, or a custom modification consultation. We prevent overbooking to give your ride our undivided attention.
          </p>
        </div>

        {errorMsg && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: 'var(--accent-red)', padding: '16px', borderRadius: '8px', marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
            {/* Left Column: Customer & Bike Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Customer Contact */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>1. Contact Details</h3>

                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={customer.name}
                    onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                    className="form-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile"
                      value={customer.mobile}
                      onChange={(e) => setCustomer({ ...customer, mobile: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Email (Optional)</label>
                    <input
                      type="email"
                      placeholder="you@email.com"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>
              </div>

              {/* Motorcycle Information */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>2. Motorcycle Details</h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Brand *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Enfield / Yamaha"
                      value={bikeDetails.brand}
                      onChange={(e) => setBikeDetails({ ...bikeDetails, brand: e.target.value })}
                      className="form-input"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Model & Year *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Classic 350 / R15 V4"
                      value={bikeDetails.model}
                      onChange={(e) => setBikeDetails({ ...bikeDetails, model: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Registration Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. DL 01 AB 1234"
                    value={bikeDetails.regNumber}
                    onChange={(e) => setBikeDetails({ ...bikeDetails, regNumber: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Additional Requirements */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>Additional Requirements</h3>
                <div className="form-group">
                  <label className="form-label">Custom Styling or Part Notes</label>
                  <textarea
                    placeholder="Tell us any specific parts you already have or custom requirements..."
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    className="form-textarea"
                    style={{ minHeight: '90px' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Reference Image URL (Optional)</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={referenceImage}
                    onChange={(e) => setReferenceImage(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Service Selection, Date & Slot */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Service Selection */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>3. Select Service</h3>

                <div className="form-group">
                  <label className="form-label">Modification / Installation Service *</label>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="form-select"
                    required
                  >
                    {services.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} (Starting ₹{s.price})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedServiceObj && (
                  <div style={{ background: '#F9FAFB', padding: '14px', borderRadius: '8px', border: '1px solid #E5E7EB', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ color: 'var(--accent-orange)', fontWeight: 700 }}>Duration: {selectedServiceObj.estimatedDuration}</span>
                      <strong style={{ color: '#202124' }}>Starting ₹{selectedServiceObj.price}</strong>
                    </div>
                    <p style={{ color: '#4B5563' }}>{selectedServiceObj.description}</p>
                  </div>
                )}
              </div>

              {/* Date & Slot Picker */}
              <div className="card" style={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', color: '#202124', fontWeight: 700 }}>4. Choose Date & Time Slot</h3>

                <div className="form-group">
                  <label className="form-label">Preferred Date *</label>
                  <input
                    type="date"
                    min={todayStr}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="form-input"
                    required
                  />
                </div>

                {/* Slots Grid with Anti-Collision Check */}
                <div>
                  <label className="form-label" style={{ marginBottom: '10px' }}>
                    Available Bay Time Slots (Real-Time Availability) *
                  </label>

                  {loadingSlots ? (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#6B7280' }}>
                      Checking workshop bay availability...
                    </div>
                  ) : availableSlots.length === 0 ? (
                    <div style={{ padding: '16px', background: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A', borderRadius: '8px', fontSize: '0.85rem' }}>
                      Workshop is closed or no slots are configured for this date.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                      {availableSlots.map((slotObj, idx) => {
                        const isSelected = selectedSlot === slotObj.slot;
                        const isAvailable = slotObj.isAvailable;

                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              if (isAvailable) setSelectedSlot(slotObj.slot);
                            }}
                            style={{
                              padding: '12px 16px',
                              borderRadius: '8px',
                              border: isSelected
                                ? '2px solid var(--accent-orange)'
                                : '1px solid #E5E7EB',
                              background: isSelected
                                ? '#FFF5ED'
                                : isAvailable
                                ? '#FFFFFF'
                                : '#F9FAFB',
                              cursor: isAvailable ? 'pointer' : 'not-allowed',
                              opacity: isAvailable ? 1 : 0.5,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <Clock size={16} color={isSelected ? 'var(--accent-orange)' : '#6B7280'} />
                              <span style={{ fontWeight: 600, color: isSelected ? 'var(--accent-orange)' : '#202124', fontSize: '0.9rem' }}>
                                {slotObj.slot}
                              </span>
                            </div>

                            <span
                              className={`badge ${isAvailable ? (isSelected ? 'badge-orange' : 'badge-neutral') : 'badge-danger'}`}
                              style={{ fontSize: '0.72rem' }}
                            >
                              {isAvailable ? `${slotObj.capacity - slotObj.bookedCount} Bay Free` : 'Fully Booked'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="btn btn-primary btn-block btn-lg"
                style={{ borderRadius: '10px' }}
              >
                <Calendar size={20} />
                <span>{submitting ? 'Confirming Appointment...' : 'Book Appointment Bay'}</span>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6B7280', fontSize: '0.8rem', justifyContent: 'center' }}>
                <Shield size={14} color="var(--accent-orange)" />
                <span>Zero pre-payment required to book a workshop slot.</span>
              </div>
            </div>
          </div>
        </form>
      </div>

      <WhatsAppButton />
    </div>
  );
};

export default BookAppointmentPage;
