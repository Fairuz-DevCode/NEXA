import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { ThemeProvider } from '@/systems/theme';
import { ToastProvider } from '@/systems/ui';
import { ConfirmProvider } from '@/systems/confirmation';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  routerProps?: MemoryRouterProps;
}

export function renderWithProviders(
  ui: React.ReactElement,
  { routerProps, ...renderOptions }: RenderWithProvidersOptions = {}
) {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider>
      <ToastProvider>
        <ConfirmProvider>
          <MemoryRouter {...routerProps}>{children}</MemoryRouter>
        </ConfirmProvider>
      </ToastProvider>
    </ThemeProvider>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}
