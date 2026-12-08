import React, { useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X, Heart } from 'lucide-react';
import { useCart } from '@/features/cart';
import { useWishlist } from '@/features/user';
import { useSession } from '@/systems/session';
import { ThemeToggle } from '@/systems/theme';
import { UserMenu } from './user-menu';

const ADMIN_NAV_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/products', label: 'Manage Produk' },
  { to: '/admin/orders', label: 'Manage Pesanan' },
  { to: '/admin/discount', label: 'Manage Discount' },
];

const Navbar: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { getCartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  const isSearchHidden = location.pathname !== '/';

  React.useEffect(() => {
    if (isSearchHidden) {
      setIsSearchOpen(false);
      setNavSearchQuery('');
    }
  }, [isSearchHidden]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = navSearchQuery.trim();
    if (!trimmed) {
      searchInputRef.current?.focus();
      return;
    }
    setIsSearchOpen(false);
    setNavSearchQuery('');
    navigate(`/product?search=${encodeURIComponent(trimmed)}`);
  };

  const handleToggleSearch = () => {
    if (isSearchOpen) {
      setIsSearchOpen(false);
      setNavSearchQuery('');
    } else {
      setIsSearchOpen(true);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  };

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const isNewArrivalsNav =
    location.pathname === '/product' &&
    (searchParams.get('filter') === 'new-arrivals' || searchParams.get('newArrivals') === 'true');
  const isCollectionsNav =
    location.pathname === '/product' &&
    searchParams.get('category')?.toLowerCase() === 'brand';
  const isShopNav =
    location.pathname === '/product' && !isNewArrivalsNav && !isCollectionsNav;

  const isAdminLayout =
    location.pathname.startsWith('/admin') ||
    (currentUser?.role === 'admin' && location.pathname.startsWith('/profile'));
  if (isAdminLayout) {
    return null;
  }

  return (
    <nav
      className={`fixed top-0 left-0 z-50 w-full h-16 lg:h-18 xl:h-20 font-body transition-all duration-300 bg-white/95 dark:bg-[#0b1120]/95 backdrop-blur-xl text-gray-900 dark:text-slate-100 border-b-2 border-blue-600 ${
        isScrolled ? 'shadow-sm' : 'shadow-2xs'
      }`}
    >
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 h-full flex items-center justify-between">
        {/* Left-Navbar Logo */}
        <div className="flex items-center gap-2">
          <Link
            to={currentUser?.role === 'admin' ? '/admin/dashboard' : '/'}
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
          >
            <div className="flex flex-col">
              <h1 className="font-black text-lg lg:text-xl xl:text-2xl text-gray-900 dark:text-white tracking-wider font-headline leading-none">
                NEXA<span className="text-blue-600">.</span>
              </h1>
              <span className="text-[9px] lg:text-[10px] xl:text-[11px] font-bold tracking-widest text-gray-400 uppercase font-label mt-0.5">
                Streetwear
              </span>
            </div>
          </Link>
        </div>

        {/* Middle Navigation Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-1.5 xl:gap-2 font-headline">
          {currentUser?.role === 'admin' ? (
            <>
              {ADMIN_NAV_LINKS.map((item) => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                      isActive
                        ? 'font-extrabold text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs'
                        : 'font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </>
          ) : (
            <>
              <Link
                to="/"
                className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                  location.pathname === '/'
                    ? 'font-extrabold text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs'
                    : 'font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
              >
                Home
              </Link>
              <Link
                to="/product"
                className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                  isShopNav
                    ? 'font-extrabold text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs'
                    : 'font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
              >
                Shop
              </Link>
              <Link
                to="/product?filter=new-arrivals"
                className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                  isNewArrivalsNav
                    ? 'font-extrabold text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs'
                    : 'font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
              >
                New Arrivals
              </Link>
              <Link
                to="/product?category=brand"
                className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                  isCollectionsNav
                    ? 'font-extrabold text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs'
                    : 'font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
              >
                Collections
              </Link>
            </>
          )}
        </div>

        {/* Right Navbar Icons & Action Buttons */}
        <div className="flex items-center gap-1.5 lg:gap-2.5">
          {/* Search Bar Toggle (Hanya ditampilkan di halaman Home) */}
          {!isSearchHidden && (
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Cari produk..."
                value={navSearchQuery}
                onChange={(e) => setNavSearchQuery(e.target.value)}
                className={`text-xs lg:text-[13px] rounded-full outline-none transition-all duration-300 border bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-gray-200 dark:border-gray-700 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 ${
                  isSearchOpen
                    ? 'w-40 lg:w-48 xl:w-56 py-1.5 lg:py-2 px-3 lg:px-3.5 pr-8 lg:pr-9 opacity-100'
                    : 'w-0 opacity-0 pointer-events-none'
                }`}
              />
              <button
                type="button"
                onClick={handleToggleSearch}
                aria-label={isSearchOpen ? 'Tutup pencarian' : 'Cari produk'}
                className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 rounded-full transition-all text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60 ${
                  isSearchOpen ? 'absolute right-1' : ''
                }`}
              >
                {isSearchOpen ? (
                  <X className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
                ) : (
                  <Search className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
                )}
              </button>
            </form>
          )}

          {/* Dark / Light Theme Toggle */}
          <ThemeToggle />

          {/* Wishlist / Cart / User Menu */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {currentUser && currentUser.role !== 'admin' && (
              <Link
                to="/profile/wishlist"
                className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 relative rounded-full transition-colors ${
                  location.pathname === '/profile/wishlist' ||
                  (location.pathname === '/profile' && searchParams.get('tab') === 'wishlist')
                    ? 'text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs font-bold'
                    : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
                title="Wishlist Saya"
              >
                <Heart className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] lg:text-[10px] font-extrabold w-4 h-4 lg:w-4.5 lg:h-4.5 rounded-full flex items-center justify-center shadow-sm">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            {currentUser?.role !== 'admin' && (
              <Link
                to="/cart"
                className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 relative rounded-full transition-colors ${
                  location.pathname === '/cart'
                    ? 'text-blue-600 bg-blue-50/90 dark:bg-blue-950/60 shadow-2xs font-bold'
                    : 'text-gray-700 dark:text-gray-200 hover:text-blue-600 hover:bg-gray-100/60 dark:hover:bg-gray-800/60'
                }`}
                title="Keranjang Belanja"
              >
                <ShoppingBag className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[9px] lg:text-[10px] font-extrabold w-4 h-4 lg:w-4.5 lg:h-4.5 rounded-full flex items-center justify-center shadow-sm">
                    {getCartCount()}
                  </span>
                )}
              </Link>
            )}

            {currentUser ? (
              <UserMenu />
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-extrabold rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 transition-all"
              >
                Login
              </Link>
            )}

            {/* Mobile Menu Button */}
            <div className="relative md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden flex items-center justify-center cursor-pointer p-2 rounded-full transition-colors text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Menu className="w-5 h-5" />
              </button>

              {isMenuOpen && (
                <div className="md:hidden absolute right-0 z-50 w-52 mt-2 p-2.5 rounded-2xl shadow-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 space-y-1 text-gray-900 dark:text-gray-100 font-headline">
                  {currentUser?.role === 'admin' ? (
                    <>
                      {ADMIN_NAV_LINKS.map((item) => {
                        const isActive = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setIsMenuOpen(false)}
                            className={`block w-full px-3 py-2 text-left text-xs rounded-xl transition-colors ${
                              isActive
                                ? 'font-extrabold bg-blue-50 dark:bg-blue-950/60 text-blue-600'
                                : 'font-bold hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-blue-600'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </>
                  ) : (
                    <>
                      <Link
                        to="/"
                        onClick={() => setIsMenuOpen(false)}
                        className="block w-full px-3 py-2 text-left text-xs font-extrabold rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600"
                      >
                        Home
                      </Link>
                      <Link
                        to="/product"
                        onClick={() => setIsMenuOpen(false)}
                        className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-blue-600"
                      >
                        Shop
                      </Link>
                      <Link
                        to="/product?filter=new-arrivals"
                        onClick={() => setIsMenuOpen(false)}
                        className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-blue-600"
                      >
                        New Arrivals
                      </Link>
                      <Link
                        to="/product?category=brand"
                        onClick={() => setIsMenuOpen(false)}
                        className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-blue-600"
                      >
                        Collections
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
