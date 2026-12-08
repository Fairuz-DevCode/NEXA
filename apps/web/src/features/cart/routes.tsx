import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import { CartPage } from './pages/CartPage';

export const cartRoutes: FeatureRouteConfig[] = [
  {
    path: '/cart',
    element: <CartPage />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Keranjang Belanja — NEXA Streetwear',
      breadcrumb: 'Keranjang',
      layout: 'storefront',
    }),
  },
];
