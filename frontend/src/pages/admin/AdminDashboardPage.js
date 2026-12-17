import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Clock,
  Calendar,
  ArrowRight,
  Truck,
  QrCode,
  AlertCircle,
  CheckCircle2,
  Plus
} from 'lucide-react';
import api from '../../services/api';
import StatusBadge from '../../components/common/StatusBadge';

const formatBookingStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'requested' || s === 'pending') return 'Pending';
  if (s === 'approved' || s === 'confirmed') return 'Confirmed';
  if (s === 'rescheduled') return 'Rescheduled';
  if (s === 'completed') return 'Completed';
  if (s === 'cancelled') return 'Cancelled';
  return 'Pending';
};

const getBookingBadgeClass = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'approved' || s === 'completed') return 'badge-success';
  if (s === 'requested') return 'badge-warning';
  if (s === 'cancelled') return 'badge-danger';
  return 'badge-neutral';
};

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        if (res.success && res.stats) {
          setStats(res.stats);
        }
      } catch (err) {
        console.error('Failed to load dashboard overview', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="kbm-admin-page">
        <div className="kbm-empty-card">Loading shop dashboard...</div>
      </div>
    );
  }

  const pStats = stats?.products || {};
  const oStats = stats?.orders || {};
  const aStats = stats?.appointments || {};
  const eStats = stats?.enquiries || {};
  const totalPendingActions = (oStats.pending || 0) + (aStats.pending || 0) + (eStats.newCount || 0);

  return (
    <div className="kbm-admin-page">
      {/* Header */}
      <div className="kbm-admin-header">
        <div className="kbm-admin-header-text">
          <h1 className="kbm-admin-title">Dashboard</h1>
          <p className="kbm-admin-subtitle">
            Quick overview of Khan Bike Modification orders, products, and service bookings.
          </p>
        </div>

        <div className="kbm-admin-header-actions">
          <Link to="/admin/products" className="kbm-gold-btn" style={{ padding: '9px 15px', fontSize: '0.86rem', textDecoration: 'none' }}>
            <Plus size={16} /> Products
          </Link>
          <Link to="/admin/orders" className="btn btn-secondary btn-sm">
            View Orders
          </Link>
        </div>
      </div>

      {/* 4 Essential Business Cards */}
      <div className="kbm-dash-kpis">
        <Link to="/admin/orders" className="kbm-dash-kpi-link">
          <div className="kbm-dash-kpi" style={{ borderLeftColor: '#F5A623' }}>
            <div className="kbm-dash-kpi-top">
              <span className="kbm-dash-kpi-label">Total Orders</span>
              <span className="kbm-dash-kpi-icon" style={{ background: '#FFF7ED', color: '#E87524' }}>
                <ShoppingBag size={17} />
              </span>
            </div>
            <div className="kbm-dash-kpi-val">{oStats.total || 0}</div>
            <span className="kbm-dash-kpi-sub">All customer orders</span>
          </div>
        </Link>

        <Link to="/admin/orders" className="kbm-dash-kpi-link">
          <div className="kbm-dash-kpi" style={{ borderLeftColor: '#D97706' }}>
            <div className="kbm-dash-kpi-top">
              <span className="kbm-dash-kpi-label">Pending Orders</span>
              <span className="kbm-dash-kpi-icon" style={{ background: '#FEF3C7', color: '#D97706' }}>
                <Clock size={17} />
              </span>
            </div>
            <div className="kbm-dash-kpi-val" style={{ color: '#D97706' }}>{oStats.pending || 0}</div>
            <span className="kbm-dash-kpi-sub">Waiting confirmation</span>
          </div>
        </Link>

        <Link to="/admin/products" className="kbm-dash-kpi-link">
          <div className="kbm-dash-kpi" style={{ borderLeftColor: '#0A0B0E' }}>
            <div className="kbm-dash-kpi-top">
              <span className="kbm-dash-kpi-label">Total Products</span>
              <span className="kbm-dash-kpi-icon" style={{ background: '#F3F4F6', color: '#111827' }}>
                <Package size={17} />
              </span>
            </div>
            <div className="kbm-dash-kpi-val">{pStats.total || 0}</div>
            <span className="kbm-dash-kpi-sub">{pStats.active || 0} active on store</span>
          </div>
        </Link>

        <Link to="/admin/appointments" className="kbm-dash-kpi-link">
          <div className="kbm-dash-kpi" style={{ borderLeftColor: '#059669' }}>
            <div className="kbm-dash-kpi-top">
              <span className="kbm-dash-kpi-label">Pending Appointments</span>
              <span className="kbm-dash-kpi-icon" style={{ background: '#ECFDF5', color: '#059669' }}>
                <Calendar size={17} />
              </span>
            </div>
            <div className="kbm-dash-kpi-val" style={{ color: '#059669' }}>{aStats.pending || 0}</div>
            <span className="kbm-dash-kpi-sub">Awaiting approval</span>
          </div>
        </Link>
      </div>

      {/* Important Pending Actions & Quick Links */}
      <div className="kbm-dash-pending-panel">
        <div className="kbm-dash-pending-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            {totalPendingActions > 0 ? (
              <AlertCircle size={18} color="#F5A623" />
            ) : (
              <CheckCircle2 size={18} color="#34D399" />
            )}
            <strong style={{ color: '#F5A623', fontSize: '0.96rem' }}>
              Important Pending Actions
            </strong>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '0.84rem', margin: 0 }}>
            {totalPendingActions > 0
              ? 'Items waiting for your review today:'
              : 'All orders and bookings are up to date.'}
          </p>
        </div>

        <div className="kbm-dash-pending-actions">
          <Link to="/admin/orders" className="kbm-dash-action-chip">
            <span>Pending Orders</span>
            <strong>{oStats.pending || 0}</strong>
          </Link>
          <Link to="/admin/payments" className="kbm-dash-action-chip">
            <span>Verify Payments</span>
            <ArrowRight size={13} />
          </Link>
          <Link to="/admin/appointments" className="kbm-dash-action-chip">
            <span>Pending Bookings</span>
            <strong>{aStats.pending || 0}</strong>
          </Link>
          <Link to="/admin/delivery-charges" className="kbm-dash-action-chip">
            <Truck size={13} color="#F5A623" />
            <span>Delivery Charges</span>
          </Link>
          <Link to="/admin/whatsapp-automation" className="kbm-dash-action-chip">
            <QrCode size={13} color="#F5A623" />
            <span>WhatsApp QR</span>
          </Link>
        </div>
      </div>

      {/* Recent Orders & Recent Appointments (Clean Card Lists - Mobile Friendly) */}
      <div className="kbm-dash-lists">
        {/* Recent Orders */}
        <section className="kbm-dash-section-card">
          <div className="kbm-dash-section-head">
            <h2 className="kbm-dash-section-title">Recent Orders</h2>
            <Link to="/admin/orders" className="kbm-dash-section-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {!stats?.recentOrders || stats.recentOrders.length === 0 ? (
            <p className="kbm-dash-empty-text">No customer orders yet.</p>
          ) : (
            <div className="kbm-dash-mini-list">
              {stats.recentOrders.map((ord) => (
                <Link key={ord._id} to="/admin/orders" className="kbm-dash-mini-item">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#E87524', fontSize: '0.88rem', fontFamily: 'monospace' }}>
                        {ord.orderNumber}
                      </strong>
                      <span style={{ color: '#111827', fontWeight: 700, fontSize: '0.9rem' }}>
                        ₹{Number(ord.finalTotal || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div style={{ color: '#6B7280', fontSize: '0.82rem', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ord.customer?.name || 'Customer'}
                    </div>
                  </div>

                  <StatusBadge type="order" status={ord.orderStatus} showIcon={false} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Appointments */}
        <section className="kbm-dash-section-card">
          <div className="kbm-dash-section-head">
            <h2 className="kbm-dash-section-title">Recent Appointments</h2>
            <Link to="/admin/appointments" className="kbm-dash-section-link">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          {!stats?.recentAppointments || stats.recentAppointments.length === 0 ? (
            <p className="kbm-dash-empty-text">No service appointments yet.</p>
          ) : (
            <div className="kbm-dash-mini-list">
              {stats.recentAppointments.map((apt) => (
                <Link key={apt._id} to="/admin/appointments" className="kbm-dash-mini-item">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#111827', fontSize: '0.88rem' }}>
                        {apt.customer?.name || 'Customer'}
                      </strong>
                      <span style={{ color: '#6B7280', fontSize: '0.76rem', fontFamily: 'monospace' }}>
                        {apt.bookingReference}
                      </span>
                    </div>
                    <div style={{ color: '#6B7280', fontSize: '0.8rem', marginTop: '2px' }}>
                      {apt.serviceName || apt.service?.name || 'Workshop Service'} •{' '}
                      <span style={{ color: '#E87524', fontWeight: 600 }}>{apt.appointmentDate}</span>
                    </div>
                  </div>

                  <span className={`badge ${getBookingBadgeClass(apt.status)}`} style={{ fontSize: '0.74rem', flexShrink: 0 }}>
                    {formatBookingStatus(apt.status)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <style>{`
        .kbm-dash-kpis {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 20px;
        }
        .kbm-dash-kpi-link {
          text-decoration: none;
          display: block;
          min-width: 0;
        }
        .kbm-dash-kpi {
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-left: 4px solid #F5A623;
          border-radius: 12px;
          padding: 15px 16px;
          height: 100%;
          box-sizing: border-box;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
        }
        .kbm-dash-kpi-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }
        .kbm-dash-kpi-label {
          font-size: 0.76rem;
          color: #6B7280;
          font-weight: 700;
          text-transform: uppercase;
        }
        .kbm-dash-kpi-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .kbm-dash-kpi-val {
          font-family: var(--font-heading);
          font-size: 1.85rem;
          font-weight: 800;
          color: #111827;
          line-height: 1.1;
          margin-bottom: 4px;
        }
        .kbm-dash-kpi-sub {
          font-size: 0.78rem;
          color: #6B7280;
          display: block;
        }

        .kbm-dash-pending-panel {
          background: #0A0B0E;
          border: 1px solid rgba(245, 166, 35, 0.38);
          border-radius: 12px;
          padding: 16px 18px;
          margin-bottom: 22px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
        }
        .kbm-dash-pending-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .kbm-dash-action-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: 8px;
          background: #1F2937;
          border: 1px solid #374151;
          color: #FFFFFF;
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
        }
        .kbm-dash-action-chip strong {
          color: #F5A623;
          font-weight: 800;
        }

        .kbm-dash-lists {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }
        .kbm-dash-section-card {
          background: #FFFFFF;
          border: 1px solid #E5E7EB;
          border-radius: 12px;
          padding: 18px;
          min-width: 0;
        }
        .kbm-dash-section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          padding-bottom: 10px;
          border-bottom: 1px solid #F3F4F6;
        }
        .kbm-dash-section-title {
          font-size: 1.08rem;
          font-weight: 800;
          color: #111827;
          margin: 0;
        }
        .kbm-dash-section-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #E87524;
          font-size: 0.84rem;
          font-weight: 700;
          text-decoration: none;
        }
        .kbm-dash-mini-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .kbm-dash-mini-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 11px 12px;
          border-radius: 9px;
          background: #F9FAFB;
          border: 1px solid #F3F4F6;
          text-decoration: none;
        }
        .kbm-dash-mini-item:hover {
          border-color: rgba(245, 166, 35, 0.7);
          background: #FFFBEB;
        }
        .kbm-dash-empty-text {
          color: #6B7280;
          font-size: 0.88rem;
          text-align: center;
          padding: 20px 0;
          margin: 0;
        }

        @media (max-width: 960px) {
          .kbm-dash-kpis {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .kbm-dash-lists {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 520px) {
          .kbm-dash-kpi {
            padding: 12px 13px;
          }
          .kbm-dash-kpi-val {
            font-size: 1.55rem;
          }
          .kbm-dash-section-card {
            padding: 14px;
          }
          .kbm-dash-pending-actions {
            width: 100%;
          }
          .kbm-dash-action-chip {
            flex: 1 1 auto;
            justify-content: space-between;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboardPage;
