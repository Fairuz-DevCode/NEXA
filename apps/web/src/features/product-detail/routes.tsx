import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import ProductDetail from './pages/ProductDetail';

export const productDetailRoutes: FeatureRouteConfig[] = [
  {
    path: '/product/:id',
    element: <ProductDetail />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Detail Produk — NEXA Streetwear',
      breadcrumb: 'Detail Produk',
      layout: 'storefront',
    }),
  },
  {
    path: '/products/:id',
    element: <ProductDetail />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Detail Produk — NEXA Streetwear',
      breadcrumb: 'Detail Produk',
      layout: 'storefront',
    }),
  },
];
