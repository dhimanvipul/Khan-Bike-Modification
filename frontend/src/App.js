import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SiteProvider } from './context/SiteContext';

// Common Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import ScrollToTop from './components/common/ScrollToTop';

// Public Customer Pages
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ServicesPage from './pages/ServicesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import BookingConfirmationPage from './pages/BookingConfirmationPage';

// Admin Pages
import AdminLayout from './pages/admin/AdminLayout';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminServicesPage from './pages/admin/AdminServicesPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage';
import AdminEnquiriesPage from './pages/admin/AdminEnquiriesPage';
import AdminContentPage from './pages/admin/AdminContentPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminWhatsAppAutomationPage from './pages/admin/AdminWhatsAppAutomationPage';
import AdminDeliveryChargesPage from './pages/admin/AdminDeliveryChargesPage';

// Public Layout Container
const PublicLayout = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

// 404 Not Found Page
const NotFoundPage = () => {
  return (
    <div className="container" style={{ padding: '120px 20px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '3.5rem', color: 'var(--accent-neon)', marginBottom: '12px' }}>404</h1>
      <h2 style={{ marginBottom: '16px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '28px', maxWidth: '440px', margin: '0 auto 28px' }}>
        The page or motorcycle part you are looking for does not exist or has been relocated.
      </p>
      <a href="/" className="btn btn-primary">
        Return to Home
      </a>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <SiteProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Customer Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/shop/:slug" element={<ProductDetailPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-confirmation/:reference" element={<OrderConfirmationPage />} />
                <Route path="/my-orders" element={<MyOrdersPage />} />
                <Route path="/my-orders/:orderNumber" element={<OrderDetailPage />} />
                <Route path="/book-appointment" element={<BookAppointmentPage />} />
                <Route path="/booking-confirmation/:reference" element={<BookingConfirmationPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin Login (Public) */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="delivery-charges" element={<AdminDeliveryChargesPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="services" element={<AdminServicesPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                <Route path="appointments" element={<AdminAppointmentsPage />} />
                <Route path="enquiries" element={<AdminEnquiriesPage />} />
                <Route path="content" element={<AdminContentPage />} />
                <Route path="whatsapp-automation" element={<AdminWhatsAppAutomationPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </SiteProvider>
    </AuthProvider>
  );
}

export default App;
