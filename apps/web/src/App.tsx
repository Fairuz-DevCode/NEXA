import React from 'react';
import { AppProviders } from '@/app/providers';
import { SessionGate } from '@/app/session-gate';
import { AppShell } from '@/app/shell';
import { AppRoutes } from '@/app/routes';

export const App: React.FC = () => {
  return (
    <AppProviders>
      <SessionGate>
        <AppShell>
          <AppRoutes />
        </AppShell>
      </SessionGate>
    </AppProviders>
  );
};

export default App;
