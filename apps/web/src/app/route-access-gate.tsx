import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '@/systems/session';
import { LoadingSpinner } from '@/systems/ui';
import type { AppRole, RouteAccessRule } from '@/systems/router';

export interface RouteAccessGateProps {
  access?: RouteAccessRule;
  children: React.ReactNode;
}

/**
 * Guard akses route dengan prinsip deny-by-default:
 * jika metadata `access` tidak didefinisikan, akses ditolak dan diarahkan ke /login.
 */
export const RouteAccessGate: React.FC<RouteAccessGateProps> = ({ access, children }) => {
  const { currentUser, loading } = useSession();
  const location = useLocation();

  // Deny-by-default jika rule tidak dideklarasikan
  if (!access) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (access.visibility === 'public') {
    return <>{children}</>;
  }

  if (loading) {
    return <LoadingSpinner fullScreen text="Memverifikasi akses..." />;
  }

  if (access.visibility === 'guest-only') {
    if (currentUser) {
      return (
        <Navigate
          to={currentUser.role === 'admin' ? '/admin/dashboard' : '/'}
          replace
        />
      );
    }
    return <>{children}</>;
  }

  // visibility === 'authenticated'
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    access.allowedRoles &&
    access.allowedRoles.length > 0 &&
    !access.allowedRoles.includes(currentUser.role as AppRole)
  ) {
    return (
      <Navigate
        to={currentUser.role === 'admin' ? '/admin/dashboard' : '/'}
        replace
      />
    );
  }

  return <>{children}</>;
};

export interface ProtectedRouteProps {
  allowedRoles?: AppRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => (
  <RouteAccessGate access={{ visibility: 'authenticated', allowedRoles }}>
    {children}
  </RouteAccessGate>
);

export default RouteAccessGate;
