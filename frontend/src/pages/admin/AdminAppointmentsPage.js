import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  RotateCcw,
  Check,
  X,
  Wrench,
  MessageSquare,
  Calendar
} from 'lucide-react';
import api from '../../services/api';

const formatBookingStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'requested') return 'Pending';
  if (s === 'approved') return 'Confirmed';
  if (s === 'rescheduled') return 'Rescheduled';
  if (s === 'completed') return 'Completed';
  if (s === 'cancelled') return 'Rejected';
  return status || 'Pending';
};

const getStatusBadgeClass = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'approved' || s === 'completed') return 'badge-success';
  if (s === 'requested') return 'badge-warning';
  if (s === 'cancelled') return 'badge-danger';
  return 'badge-neutral';
};

const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');

  // View Details Modal + Confirm Reject State
  const [viewingApt, setViewingApt] = useState(null);
  const [confirmReject, setConfirmReject] = useState(false);

  // Reschedule Modal State
  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [reschedulingApt, setReschedulingApt] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [modalMsg, setModalMsg] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (dateFilter) params.append('date', dateFilter);
      if (search) params.append('search', search);

      const res = await api.get(`/appointments/admin/all?${params.toString()}`);
      if (res.success) {
        setAppointments(res.appointments || []);
      }
    } catch (err) {
      console.error('Failed to load appointments', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, dateFilter, search]);

  const openDetailsModal = (apt) => {
    setViewingApt(apt);
    setConfirmReject(false);
    setModalMsg('');
  };

  const handleUpdateStatus = async (id, status) => {
    setUpdating(true);
    try {
      const res = await api.put(`/appointments/${id}/status`, { status });
      if (res.success) {
        setConfirmReject(false);
        if (viewingApt && viewingApt._id === id) {
          setViewingApt({ ...viewingApt, status });
          setModalMsg(`Booking status updated to ${formatBookingStatus(status)}.`);
        }
        fetchAppointments();
      }
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const openRescheduleModal = (apt) => {
    setReschedulingApt(apt);
    setNewDate(apt.appointmentDate);
    setNewSlot(apt.timeSlot);
    setRescheduleReason('');
    setModalMsg('');
    setRescheduleModalOpen(true);
  };

  useEffect(() => {
    if (!newDate) return;
    const fetchSlots = async () => {
      try {
        const res = await api.get(`/appointments/available-slots?date=${newDate}`);
        if (res.success) {
          setAvailableSlots(res.slots || []);
        }
      } catch (err) {
        console.error('Failed to load slots', err);
      }
    };
    fetchSlots();
  }, [newDate]);

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!reschedulingApt) return;
    setUpdating(true);
    setModalMsg('');

    try {
      const res = await api.put(`/appointments/${reschedulingApt._id}/reschedule`, {
        newDate,
        newSlot,
        reason: rescheduleReason
      });

      if (res.success) {
        setRescheduleModalOpen(false);
        if (viewingApt && viewingApt._id === reschedulingApt._id) {
          setViewingApt({
            ...viewingApt,
            appointmentDate: newDate,
            timeSlot: newSlot,
            status: 'rescheduled'
          });
        }
        fetchAppointments();
      } else {
        setModalMsg(res.message || 'Rescheduling failed');
      }
    } catch (err) {
      setModalMsg(err.message || 'Failed to reschedule appointment');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Bookings Management</h1>
          <p className="kbm-admin-subtitle">
            View workshop bookings and open any request to confirm, reject, or reschedule.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <Link to="/admin/services" className="btn btn-secondary btn-sm">
            <Wrench size={14} /> Services
          </Link>
          <Link to="/admin/enquiries" className="btn btn-secondary btn-sm">
            <MessageSquare size={14} /> Enquiries
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="kbm-filter-card">
        <div className="kbm-filter-controls">
          <div className="kbm-search-box">
            <Search size={17} className="kbm-search-icon" />
            <input
              id="admin-bookings-search"
              type="text"
              aria-label="Search bookings"
              placeholder="Search by customer name, mobile, or booking ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input kbm-search-input"
            />
          </div>

          <select
            aria-label="Filter by booking status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-select kbm-filter-select"
          >
            <option value="all">All Statuses</option>
            <option value="requested">Pending Approval</option>
            <option value="approved">Confirmed</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Rejected / Cancelled</option>
          </select>

          <input
            type="date"
            aria-label="Filter by appointment date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="form-input kbm-filter-select"
          />

          {dateFilter && (
            <button type="button" onClick={() => setDateFilter('')} className="btn btn-secondary btn-sm">
              Clear Date
            </button>
          )}
        </div>
      </div>

      {/* Bookings List Cards (5 Key Fields + View Details) */}
      {loading ? (
        <div className="kbm-empty-card">Loading bookings...</div>
      ) : appointments.length === 0 ? (
        <div className="kbm-empty-card">No bookings found matching your filters.</div>
      ) : (
        <div className="kbm-list-stack">
          {appointments.map((apt) => (
            <article key={apt._id} className="kbm-row-card">
              <div className="kbm-row-main">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '6px' }}>
                  <strong style={{ color: '#E87524', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                    {apt.bookingReference}
                  </strong>
                  <span className={`badge ${getStatusBadgeClass(apt.status)}`} style={{ fontSize: '0.74rem' }}>
                    {formatBookingStatus(apt.status)}
                  </span>
                </div>

                <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#111827', marginBottom: '4px' }}>
                  {apt.customer?.name || 'Customer'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 14px', fontSize: '0.84rem', color: '#4B5563' }}>
                  <span>{apt.serviceName}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#111827', fontWeight: 600 }}>
                    <Calendar size={14} color="#E87524" /> {apt.appointmentDate}
                  </span>
                </div>
              </div>

              <div className="kbm-row-actions">
                <button
                  type="button"
                  onClick={() => openDetailsModal(apt)}
                  className="btn btn-primary btn-sm"
                  style={{ minHeight: '40px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Eye size={15} /> View Details
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* View Booking Details Modal */}
      {viewingApt && (
        <div className="kbm-modal-backdrop">
          <div className="kbm-modal-panel sm" style={{ maxWidth: '580px' }}>
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#6B7280', fontWeight: 600 }}>Booking ID</span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#E87524', margin: '2px 0 6px' }}>
                  {viewingApt.bookingReference}
                </h2>
                <span className={`badge ${getStatusBadgeClass(viewingApt.status)}`}>
                  {formatBookingStatus(viewingApt.status)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setViewingApt(null)}
                className="kbm-modal-close"
                aria-label="Close booking details"
              >
                <X size={18} />
              </button>
            </div>

            {modalMsg && (
              <div className="kbm-alert-success">
                <CheckCircle size={16} />
                <span>{modalMsg}</span>
              </div>
            )}

            <div className="kbm-modal-grid" style={{ marginBottom: '14px' }}>
              <div className="kbm-info-box">
                <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: '4px' }}>Customer Details</strong>
                <div style={{ fontWeight: 700, color: '#111827' }}>{viewingApt.customer?.name}</div>
                <div style={{ fontSize: '0.85rem', color: '#4B5563' }}>{viewingApt.customer?.mobile}</div>
                {viewingApt.customer?.email && (
                  <div style={{ fontSize: '0.8rem', color: '#6B7280', wordBreak: 'break-all' }}>{viewingApt.customer.email}</div>
                )}
              </div>

              <div className="kbm-info-box">
                <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: '4px' }}>Motorcycle</strong>
                <div style={{ fontWeight: 700, color: '#111827' }}>
                  {viewingApt.bikeDetails?.brand} {viewingApt.bikeDetails?.model}
                </div>
                {viewingApt.bikeDetails?.regNumber && (
                  <div style={{ fontSize: '0.84rem', color: '#6B7280', fontFamily: 'monospace' }}>
                    {viewingApt.bikeDetails.regNumber}
                  </div>
                )}
              </div>
            </div>

            <div className="kbm-info-box" style={{ marginBottom: '16px' }}>
              <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: '4px' }}>Service &amp; Slot</strong>
              <div style={{ fontWeight: 700, color: '#111827', marginBottom: '4px' }}>{viewingApt.serviceName}</div>
              <div style={{ fontSize: '0.88rem', color: '#E87524', fontWeight: 700 }}>
                {viewingApt.appointmentDate} • {viewingApt.timeSlot}
              </div>
              {viewingApt.notes && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E5E7EB', fontSize: '0.84rem', color: '#4B5563' }}>
                  Notes: {viewingApt.notes}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              {(viewingApt.status === 'requested' || viewingApt.status === 'rescheduled') && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(viewingApt._id, 'approved')}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#059669', color: '#FFFFFF', fontWeight: 700, minHeight: '40px', flex: '1 1 130px' }}
                >
                  <Check size={15} /> Confirm Booking
                </button>
              )}

              {viewingApt.status === 'approved' && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => handleUpdateStatus(viewingApt._id, 'completed')}
                  className="btn btn-sm"
                  style={{ backgroundColor: '#059669', color: '#FFFFFF', fontWeight: 700, minHeight: '40px', flex: '1 1 130px' }}
                >
                  <CheckCircle size={15} /> Mark Completed
                </button>
              )}

              {viewingApt.status !== 'completed' && viewingApt.status !== 'cancelled' && (
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => openRescheduleModal(viewingApt)}
                  className="btn btn-secondary btn-sm"
                  style={{ minHeight: '40px', flex: '1 1 120px' }}
                >
                  <RotateCcw size={15} /> Reschedule
                </button>
              )}

              {viewingApt.status !== 'cancelled' && (
                confirmReject ? (
                  <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleUpdateStatus(viewingApt._id, 'cancelled')}
                      className="btn btn-danger btn-sm"
                      style={{ flex: 1, minHeight: '40px' }}
                    >
                      Confirm Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReject(false)}
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, minHeight: '40px' }}
                    >
                      Keep Booking
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() => setConfirmReject(true)}
                    className="btn btn-danger btn-sm"
                    style={{ minHeight: '40px', flex: '1 1 110px' }}
                  >
                    <XCircle size={15} /> Reject
                  </button>
                )
              )}

              {viewingApt.customer?.mobile && (
                <a
                  href={`https://wa.me/${
                    String(viewingApt.customer.mobile).replace(/[^0-9]/g, '').length === 10
                      ? `91${String(viewingApt.customer.mobile).replace(/[^0-9]/g, '')}`
                      : String(viewingApt.customer.mobile).replace(/[^0-9]/g, '')
                  }?text=${encodeURIComponent(`Hi ${viewingApt.customer.name}, regarding your Khan Bike Modification booking #${viewingApt.bookingReference} (${viewingApt.appointmentDate}).`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm"
                  style={{ backgroundColor: '#25D366', color: '#FFFFFF', fontWeight: 700, minHeight: '40px', flex: '1 1 140px' }}
                >
                  <MessageSquare size={15} /> WhatsApp
                </a>
              )}
            </div>

            <div className="kbm-modal-footer">
              <button type="button" onClick={() => setViewingApt(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModalOpen && reschedulingApt && (
        <div className="kbm-modal-backdrop" style={{ zIndex: 1300 }}>
          <div className="kbm-modal-panel sm">
            <div className="kbm-modal-header">
              <div>
                <span style={{ fontSize: '0.78rem', color: '#6B7280', fontWeight: 600 }}>Reschedule Appointment</span>
                <h3 style={{ color: '#111827', fontSize: '1.2rem', fontWeight: 800, margin: '2px 0 0' }}>
                  {reschedulingApt.bookingReference}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                className="kbm-modal-close"
                aria-label="Close reschedule form"
              >
                <X size={18} />
              </button>
            </div>

            {modalMsg && (
              <div className="kbm-alert-error">
                <XCircle size={16} />
                <span>{modalMsg}</span>
              </div>
            )}

            <form onSubmit={handleRescheduleSubmit}>
              <div className="form-group">
                <label className="form-label">New Appointment Date *</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Time Slot *</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">Select an available slot</option>
                  {availableSlots.map((s, idx) => (
                    <option key={idx} value={s.slot} disabled={!s.isAvailable && s.slot !== reschedulingApt.timeSlot}>
                      {s.slot} {s.isAvailable ? `(${s.capacity - s.bookedCount} free)` : '(Full)'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Reason (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Bay slot adjusted"
                  value={rescheduleReason}
                  onChange={(e) => setRescheduleReason(e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="kbm-modal-footer">
                <button type="button" onClick={() => setRescheduleModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={updating || !newSlot} className="btn btn-primary">
                  {updating ? 'Saving...' : 'Confirm Reschedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointmentsPage;
