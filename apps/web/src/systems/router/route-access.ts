import type React from 'react';

export type AppRole = 'user' | 'admin';

export type RouteVisibility = 'public' | 'guest-only' | 'authenticated';

export interface RouteAccessRule {
  visibility: RouteVisibility;
  allowedRoles?: AppRole[];
}

export interface AppRouteHandle {
  access: RouteAccessRule;
  title?: string;
  breadcrumb?: string;
  layout?: 'storefront' | 'admin' | 'auth';
}

export interface FeatureRouteConfig {
  path?: string;
  index?: boolean;
  element: React.ReactElement;
  handle: AppRouteHandle;
  children?: FeatureRouteConfig[];
}

export const routeAccess = {
  public: (): RouteAccessRule => ({ visibility: 'public' }),
  guestOnly: (): RouteAccessRule => ({ visibility: 'guest-only' }),
  authenticated: (allowedRoles?: AppRole[]): RouteAccessRule => ({
    visibility: 'authenticated',
    allowedRoles,
  }),
} as const;

export function createRouteHandle(handle: AppRouteHandle): AppRouteHandle {
  return handle;
}
