import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ErrorBoundary, ToastProvider } from '@/systems/ui';
import { ThemeProvider } from '@/systems/theme';
import { ConfirmProvider } from '@/systems/confirmation';
import { SessionProvider } from '@/systems/session';
import { CartProvider } from '@/features/cart';
import { WishlistProvider } from '@/features/user';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <ConfirmProvider>
            <SessionProvider>
              <CartProvider>
                <WishlistProvider>
                  <Router>{children}</Router>
                </WishlistProvider>
              </CartProvider>
            </SessionProvider>
          </ConfirmProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};
