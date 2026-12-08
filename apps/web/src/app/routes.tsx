import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import type { FeatureRouteConfig } from '@/systems/router';
import { RouteAccessGate } from './route-access-gate';

import { homeRoutes } from '@/features/home';
import { authRoutes } from '@/features/auth';
import { productRoutes } from '@/features/product';
import { productDetailRoutes } from '@/features/product-detail';
import { cartRoutes } from '@/features/cart';
import { checkoutRoutes } from '@/features/checkout';
import { userRoutes } from '@/features/user';
import { adminRoutes } from '@/features/admin';

export const APP_ROUTES: FeatureRouteConfig[] = [
  ...homeRoutes,
  ...authRoutes,
  ...productRoutes,
  ...productDetailRoutes,
  ...cartRoutes,
  ...checkoutRoutes,
  ...userRoutes,
  ...adminRoutes,
];

function renderFeatureRoutes(routes: FeatureRouteConfig[]): React.ReactNode {
  return routes.map((route, idx) => {
    const key = route.path ?? (route.index ? `index-${idx}` : `route-${idx}`);
    const guardedElement = (
      <RouteAccessGate access={route.handle?.access}>{route.element}</RouteAccessGate>
    );

    if (route.index) {
      return <Route key={key} index element={guardedElement} />;
    }

    return (
      <Route key={key} path={route.path} element={guardedElement}>
        {route.children ? renderFeatureRoutes(route.children) : null}
      </Route>
    );
  });
}

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {renderFeatureRoutes(APP_ROUTES)}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
