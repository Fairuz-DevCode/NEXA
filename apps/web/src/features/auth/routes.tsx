import React from 'react';
import { createRouteHandle, routeAccess, type FeatureRouteConfig } from '@/systems/router';
import Login from './pages/Login';
import Register from './pages/Register';

export const authRoutes: FeatureRouteConfig[] = [
  {
    path: '/login',
    element: <Login />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Masuk — NEXA Streetwear',
      breadcrumb: 'Login',
      layout: 'auth',
    }),
  },
  {
    path: '/register',
    element: <Register />,
    handle: createRouteHandle({
      access: routeAccess.public(),
      title: 'Daftar — NEXA Streetwear',
      breadcrumb: 'Register',
      layout: 'auth',
    }),
  },
];
