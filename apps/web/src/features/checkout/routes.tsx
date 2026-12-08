import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import Checkout from './pages/Checkout';
import CheckoutAddressSelect from './pages/CheckoutAddressSelect';

export const checkoutRoutes: FeatureRouteConfig[] = [
  {
    path: '/checkout',
    element: <Checkout />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['user']),
      title: 'Checkout — NEXA Streetwear',
      breadcrumb: 'Checkout',
      layout: 'storefront',
    }),
  },
  {
    path: '/checkout/address',
    element: <CheckoutAddressSelect />,
    handle: createRouteHandle({
      access: routeAccess.authenticated(['user']),
      title: 'Pilih Alamat — NEXA Streetwear',
      breadcrumb: 'Pilih Alamat',
      layout: 'storefront',
    }),
  },
];
