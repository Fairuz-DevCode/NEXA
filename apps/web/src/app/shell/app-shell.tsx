import React from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@/systems/session';
import Navbar from './navbar';
import Footer from './footer';
import NexaChatBot from './nexa-chat-bot';
import { Breadcrumbs } from './breadcrumbs';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const { currentUser } = useSession();

  const isAdminLayout =
    location.pathname.startsWith('/admin') ||
    (currentUser?.role === 'admin' && location.pathname.startsWith('/profile'));

  return (
    <>
      {!isAdminLayout && <Navbar />}
      <main
        className={`${
          isAdminLayout
            ? 'bg-[#f4f7f9] dark:bg-[#111827]'
            : 'pt-16 lg:pt-18 xl:pt-20 bg-white dark:bg-[#111827]'
        } min-h-screen text-gray-900 dark:text-slate-100 transition-colors duration-200`}
      >
        <Breadcrumbs />
        {children}
      </main>
      {!isAdminLayout && currentUser?.role !== 'admin' && <NexaChatBot />}
      {!isAdminLayout && <Footer />}
    </>
  );
};

export default AppShell;
