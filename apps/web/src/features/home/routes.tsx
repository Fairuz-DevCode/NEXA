import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import LandingPage from './pages/LandingPage';

export const homeRoutes: FeatureRouteConfig[] = [
  {
    path: '/',
    element: <LandingPage />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'NEXA Streetwear — Beranda',
      breadcrumb: 'Home',
      layout: 'storefront',
    }),
  },
];
