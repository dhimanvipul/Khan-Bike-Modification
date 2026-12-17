import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Calendar,
  Globe,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../../styles/admin.css';

const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    setSidebarOpen(false);
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      matches: ['/admin/dashboard']
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: Package,
      matches: ['/admin/products', '/admin/delivery-charges', '/admin/categories']
    },
    {
      name: 'Orders',
      path: '/admin/orders',
      icon: ShoppingBag,
      matches: ['/admin/orders', '/admin/payments']
    },
    {
      name: 'Bookings',
      path: '/admin/appointments',
      icon: Calendar,
      matches: ['/admin/appointments', '/admin/services', '/admin/enquiries']
    },
    {
      name: 'Website Management',
      path: '/admin/content',
      icon: Globe,
      matches: ['/admin/content']
    },
    {
      name: 'WhatsApp',
      path: '/admin/whatsapp-automation',
      icon: MessageSquare,
      matches: ['/admin/whatsapp-automation']
    },
    {
      name: 'Settings',
      path: '/admin/settings',
      icon: Settings,
      matches: ['/admin/settings']
    }
  ];

  const isNavItemActive = (item) =>
    item.matches.some((prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`));

  const sidebarWidth = collapsed ? '74px' : '248px';

  return (
    <div className="kbm-admin-root">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Mobile Drawer */}
      <aside
        className={`admin-sidebar ${sidebarOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        style={{ width: sidebarWidth }}
        aria-label="Admin Navigation"
      >
        {/* Brand Header (Black & Gold KBM Identity) */}
        <div className="admin-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #F5A623 0%, #E87524 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                color: '#0A0B0E',
                fontSize: '0.88rem',
                flexShrink: 0
              }}
            >
              KBM
            </div>
            {!collapsed && (
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.02rem', color: '#FFFFFF', lineHeight: 1.15 }}>
                  KBM <span style={{ color: '#F5A623' }}>ADMIN</span>
                </div>
                <div style={{ fontSize: '0.64rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>
                  Shop Manager
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="desktop-collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="mobile-close"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Focused Navigation Links */}
        <nav className="admin-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.name : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`admin-nav-link ${active ? 'active' : ''} ${collapsed ? 'is-collapsed' : ''}`}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="admin-sidebar-footer">
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setSidebarOpen(false)}
            title="View Public Website"
            className="admin-footer-link"
          >
            <ExternalLink size={15} style={{ flexShrink: 0 }} />
            {!collapsed && <span>View Website</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout Admin"
            className="admin-logout-btn"
          >
            <LogOut size={15} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main" style={{ marginLeft: sidebarWidth }}>
        {/* Compact Sticky Topbar */}
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="mobile-hamburger"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <span className="mobile-brand-label">KBM Admin</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div className="admin-topbar-user-text">
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#111827' }}>
                {admin?.name || 'KBM Admin'}
              </div>
              <div style={{ fontSize: '0.73rem', color: '#6B7280', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {admin?.email}
              </div>
            </div>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                background: '#0A0B0E',
                border: '1px solid #F5A623',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#F5A623',
                fontWeight: 800,
                fontSize: '0.86rem',
                flexShrink: 0
              }}
            >
              {(admin?.name || 'A')[0]}
            </div>
          </div>
        </header>

        {/* Routed Sub-pages */}
        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>

      <style>{`
        .admin-sidebar {
          background-color: #FFFFFF;
          border-right: 1px solid #E5E7EB;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: 1000;
          transition: width 0.2s ease, transform 0.25s ease;
          box-shadow: 1px 0 8px rgba(0, 0, 0, 0.03);
        }

        .admin-sidebar-header {
          padding: 14px 16px;
          min-height: 60px;
          background-color: #0A0B0E;
          border-bottom: 1px solid rgba(245, 166, 35, 0.28);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          box-sizing: border-box;
        }

        .admin-sidebar.collapsed .admin-sidebar-header {
          padding: 14px 10px;
          flex-direction: column;
          gap: 8px;
        }

        .desktop-collapse-btn {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(245, 166, 35, 0.25);
          border-radius: 7px;
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #F5A623;
          cursor: pointer;
          flex-shrink: 0;
        }

        .desktop-collapse-btn:hover {
          background: rgba(245, 166, 35, 0.18);
        }

        .admin-sidebar-nav {
          padding: 14px 10px;
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .admin-nav-link {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px 13px;
          border-radius: 9px;
          font-size: 0.9rem;
          font-weight: 600;
          font-family: var(--font-heading);
          color: #374151;
          text-decoration: none;
          transition: all 0.15s ease;
        }

        .admin-nav-link.is-collapsed {
          justify-content: center;
          padding: 11px 8px;
        }

        .admin-nav-link:hover {
          background-color: #F9FAFB;
          color: #111827;
        }

        .admin-nav-link.active {
          color: #0A0B0E;
          font-weight: 800;
          background: linear-gradient(135deg, #F5A623 0%, #E87524 100%);
          box-shadow: 0 2px 8px rgba(232, 117, 36, 0.25);
        }

        .admin-sidebar-footer {
          padding: 12px 10px;
          border-top: 1px solid #E5E7EB;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .admin-footer-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #374151;
          font-size: 0.84rem;
          font-weight: 600;
          padding: 9px 10px;
          border-radius: 8px;
          border: 1px solid #E5E7EB;
          background-color: #F9FAFB;
          text-decoration: none;
        }

        .admin-logout-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 9px 10px;
          border-radius: 8px;
          border: 1px solid #FECACA;
          background-color: #FEF2F2;
          color: #DC2626;
          cursor: pointer;
          font-weight: 700;
          font-size: 0.84rem;
        }

        .admin-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
          transition: margin-left 0.2s ease;
        }

        .admin-topbar {
          height: 58px;
          background-color: #FFFFFF;
          border-bottom: 1px solid #E5E7EB;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 90;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
        }

        .admin-main-content {
          padding: 24px 24px 40px;
          flex: 1;
          background-color: #F7F8FA;
          min-width: 0;
        }

        .mobile-hamburger,
        .mobile-close,
        .mobile-brand-label,
        .admin-backdrop {
          display: none;
        }

        @media (max-width: 900px) {
          .admin-sidebar {
            width: 260px !important;
            transform: translateX(-100%);
          }
          .admin-sidebar.open {
            transform: translateX(0);
          }
          .admin-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(10, 11, 14, 0.55);
            z-index: 990;
          }
          .admin-main {
            margin-left: 0 !important;
          }
          .desktop-collapse-btn {
            display: none !important;
          }
          .mobile-hamburger {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #F3F4F6;
            border: 1px solid #E5E7EB;
            border-radius: 8px;
            width: 38px;
            height: 38px;
            color: #111827;
            cursor: pointer;
          }
          .mobile-close {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.1);
            border: none;
            border-radius: 8px;
            width: 34px;
            height: 34px;
            color: #FFFFFF;
            cursor: pointer;
          }
          .mobile-brand-label {
            display: inline-block;
            font-weight: 800;
            font-size: 0.98rem;
            color: #111827;
          }
          .admin-topbar {
            padding: 0 14px;
          }
          .admin-main-content {
            padding: 18px 12px 32px;
          }
        }

        @media (max-width: 480px) {
          .admin-topbar-user-text {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
