import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar, Footer, ProtectedRoute, NexaChatBot } from './shared';
import { ToastProvider } from './shared/components/Toast';
import { ErrorBoundary } from './shared/components/ErrorBoundary';

import { AuthProvider, Login, Register, useAuth } from './modules/auth';
import { LandingPage } from './modules/home';
import { ProductCatalog } from './modules/catalog';
import { ProductDetail } from './modules/product-detail';
import { CartProvider, Cart } from './modules/cart';
import { Checkout, CheckoutAddressSelect } from './modules/checkout';
import {
  UserPage,
  WishlistProvider,
  ProfilePage,
  OrdersPage,
  AddressesPage,
  VouchersPage,
  SecurityPage,
  WishlistPage,
  FeedbackPage,
} from './modules/user';
import { Dashboard, ManageOrders, ManageProduct, ManageDiscount, ManageCustomers } from './modules/admin';

const AppShell: React.FC = () => {
  const location = useLocation();
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin' || location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdmin && <Navbar />}
      <main
        className={`${
          isAdmin ? 'bg-[#f4f7f9]' : 'pt-16 lg:pt-18 xl:pt-20 bg-white'
        } min-h-screen text-gray-900`}
      >
        <Routes>
              {/* RUTE PUBLIK (GUEST) */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/product" element={<ProductCatalog />} />
              <Route path="/products" element={<ProductCatalog />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/products/:id" element={<ProductDetail />} />

              {/* RUTE KERANJANG (Bisa diakses Guest & User) */}
              <Route path="/cart" element={<Cart />} />

              {/* RUTE USER (Wajib Login) */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout/address"
                element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <CheckoutAddressSelect />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={<Navigate to="/profile/orders" replace />}
              />
              <Route
                path="/wishlist"
                element={<Navigate to="/profile/wishlist" replace />}
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['user', 'admin']}>
                    <UserPage />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="personal" replace />} />
                <Route path="personal" element={<ProfilePage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="addresses" element={<AddressesPage />} />
                <Route path="vouchers" element={<VouchersPage />} />
                <Route path="security" element={<SecurityPage />} />
                <Route path="wishlist" element={<WishlistPage />} />
                <Route path="feedback" element={<FeedbackPage />} />
              </Route>

              {/* RUTE ADMIN */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageProduct />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/discount"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageDiscount />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/customers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageCustomers />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          {!isAdmin && <NexaChatBot />}
          {!isAdmin && <Footer />}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Router>
                <AppShell />
              </Router>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
};

export default App;
