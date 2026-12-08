import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import Dashboard from './pages/Dashboard';
import ManageOrders from './pages/ManageOrders';
import ManageProduct from './pages/ManageProduct';
import ManageDiscount from './pages/ManageDiscount';
import ManageCustomers from './pages/ManageCustomers';

export const adminRoutes: FeatureRouteConfig[] = [
  {
    path: '/admin/dashboard',
    element: <Dashboard />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['admin']),
      title: 'Dashboard Admin — NEXA Streetwear',
      breadcrumb: 'Dashboard',
      layout: 'admin',
    }),
  },
  {
    path: '/admin/orders',
    element: <ManageOrders />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['admin']),
      title: 'Kelola Pesanan — NEXA Admin',
      breadcrumb: 'Pesanan',
      layout: 'admin',
    }),
  },
  {
    path: '/admin/products',
    element: <ManageProduct />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['admin']),
      title: 'Kelola Produk — NEXA Admin',
      breadcrumb: 'Produk',
      layout: 'admin',
    }),
  },
  {
    path: '/admin/discount',
    element: <ManageDiscount />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['admin']),
      title: 'Kelola Diskon — NEXA Admin',
      breadcrumb: 'Diskon',
      layout: 'admin',
    }),
  },
  {
    path: '/admin/customers',
    element: <ManageCustomers />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['admin']),
      title: 'Kelola Pelanggan — NEXA Admin',
      breadcrumb: 'Pelanggan',
      layout: 'admin',
    }),
  },
];
