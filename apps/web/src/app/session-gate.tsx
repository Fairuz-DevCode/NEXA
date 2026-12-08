import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@/systems/session';
import { LoadingSpinner } from '@/systems/ui';

export interface SessionGateProps {
  children: React.ReactNode;
}

const PROTECTED_PREFIXES = ['/admin', '/profile', '/checkout'];

/**
 * Bootstrap & penjaga sesi login sebelum merender rute yang sensitif terhadap status sesi.
 */
export const SessionGate: React.FC<SessionGateProps> = ({ children }) => {
  const { loading } = useSession();
  const location = useLocation();

  const needsHydration = PROTECTED_PREFIXES.some((prefix) =>
    location.pathname.startsWith(prefix)
  );

  if (loading && needsHydration) {
    return <LoadingSpinner fullScreen text="Memuat sesi pengguna..." />;
  }

  return <>{children}</>;
};

export default SessionGate;
