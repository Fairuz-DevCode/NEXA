import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import ProductPage from './pages/ProductPage';

export const productRoutes: FeatureRouteConfig[] = [
  {
    path: '/product',
    element: <ProductPage />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Katalog Produk — NEXA Streetwear',
      breadcrumb: 'Katalog',
      layout: 'storefront',
    }),
  },
  {
    path: '/products',
    element: <ProductPage />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Katalog Produk — NEXA Streetwear',
      breadcrumb: 'Katalog',
      layout: 'storefront',
    }),
  },
];
