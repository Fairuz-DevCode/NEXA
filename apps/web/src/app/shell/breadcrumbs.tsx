import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const SEGMENT_LABELS: Record<string, string> = {
  product: 'Katalog',
  products: 'Katalog',
  cart: 'Keranjang',
  checkout: 'Checkout',
  address: 'Pilih Alamat',
  profile: 'Profil',
  personal: 'Info Pribadi',
  orders: 'Pesanan',
  addresses: 'Alamat',
  vouchers: 'Voucher',
  security: 'Keamanan',
  wishlist: 'Wishlist',
  feedback: 'Ulasan & Bantuan',
  admin: 'Admin',
  dashboard: 'Dashboard',
  discount: 'Diskon',
  customers: 'Pelanggan',
};

const HIDDEN_PATHS = ['/', '/login', '/register'];

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();

  if (HIDDEN_PATHS.includes(location.pathname)) {
    return null;
  }

  const segments = location.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  const isAdminRoute = segments[0] === 'admin';
  const crumbs = segments.map((segment, index) => {
    const path = '/' + segments.slice(0, index + 1).join('/');
    const label =
      SEGMENT_LABELS[segment] ??
      (index > 0 && ['product', 'products'].includes(segments[index - 1])
        ? 'Detail Produk'
        : decodeURIComponent(segment).replace(/-/g, ' '));
    return { path, label };
  });

  return (
    <nav
      aria-label="Breadcrumb"
      className="border-b border-border/60 bg-background/80 backdrop-blur-xs"
    >
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-2.5 flex items-center gap-1.5 text-xs text-muted-foreground font-label overflow-x-auto">
        <Link
          to={isAdminRoute ? '/admin/dashboard' : '/'}
          className="inline-flex items-center gap-1 hover:text-foreground transition-colors shrink-0"
        >
          <Home className="w-3.5 h-3.5" />
          <span>{isAdminRoute ? 'Admin' : 'Home'}</span>
        </Link>

        {crumbs.map((crumb, idx) => {
          if (isAdminRoute && idx === 0) return null;
          const isLast = idx === crumbs.length - 1;
          return (
            <React.Fragment key={crumb.path}>
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
              {isLast ? (
                <span className="font-semibold text-foreground capitalize truncate">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.path}
                  className="hover:text-foreground transition-colors capitalize shrink-0"
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
};
