import React from 'react';
import { Navigate } from 'react-router-dom';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import {
  UserPage,
  ProfilePage,
  OrdersPage,
  AddressesPage,
  VouchersPage,
  SecurityPage,
  WishlistPage,
  FeedbackPage,
} from './pages';

export const userRoutes: FeatureRouteConfig[] = [
  {
    path: '/orders',
    element: <Navigate to="/profile/orders" replace />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      layout: 'storefront',
    }),
  },
  {
    path: '/wishlist',
    element: <Navigate to="/profile/wishlist" replace />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      layout: 'storefront',
    }),
  },
  {
    path: '/profile',
    element: <UserPage />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['user', 'admin']),
      title: 'Profil Saya — NEXA Streetwear',
      breadcrumb: 'Profil',
      layout: 'storefront',
    }),
    children: [
      {
        index: true,
        element: <Navigate to="personal" replace />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          layout: 'storefront',
        }),
      },
      {
        path: 'personal',
        element: <ProfilePage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Info Pribadi',
          layout: 'storefront',
        }),
      },
      {
        path: 'orders',
        element: <OrdersPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Pesanan',
          layout: 'storefront',
        }),
      },
      {
        path: 'addresses',
        element: <AddressesPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Alamat',
          layout: 'storefront',
        }),
      },
      {
        path: 'vouchers',
        element: <VouchersPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Voucher',
          layout: 'storefront',
        }),
      },
      {
        path: 'security',
        element: <SecurityPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Keamanan',
          layout: 'storefront',
        }),
      },
      {
        path: 'wishlist',
        element: <WishlistPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Wishlist',
          layout: 'storefront',
        }),
      },
      {
        path: 'feedback',
        element: <FeedbackPage />,
        handle: createRouteHandle({
          access: routeAccess.authenticated(['user', 'admin']),
          breadcrumb: 'Ulasan & Bantuan',
          layout: 'storefront',
        }),
      },
    ],
  },
];
