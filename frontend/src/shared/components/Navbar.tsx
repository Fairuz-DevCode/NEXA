import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Footprints, Menu, Search, ShoppingBag, X, User as UserIcon, Heart } from 'lucide-react';
import { useCart } from '../../modules/cart';
import { useAuth } from '../../modules/auth';

const Navbar: React.FC = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { getCartCount } = useCart();
  const { currentUser, logout } = useAuth();
  const location = useLocation();

  // Listen to window scroll to add elevation
  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // if (location.pathname.startsWith('/admin')) {
  //   return null;
  // }

  return (
    <nav
      className={`fixed top-0 left-0 z-50 w-full h-16 lg:h-18 xl:h-20 font-body transition-all duration-300 bg-white/95 backdrop-blur-xl text-gray-900 border-b-2 border-blue-600 ${
        isScrolled ? 'shadow-sm' : 'shadow-2xs'
      }`}
    >
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 h-full flex items-center justify-between">
        {/* Left-Navbar Logo */}
        <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
          <div className="flex flex-col">
            <h1 className="font-black text-lg lg:text-xl xl:text-2xl text-gray-900 tracking-wider font-headline leading-none">
              NEXA<span className="text-blue-600">.</span>
            </h1>
            <span className="text-[9px] lg:text-[10px] xl:text-[11px] font-bold tracking-widest text-gray-400 uppercase font-label mt-0.5">
              Streetwear
            </span>
          </div>
        </Link>
      </div>

      {/* Middle Navigation Links (No outer background, No outer border) */}
      <div className="hidden md:flex items-center gap-1 lg:gap-1.5 xl:gap-2 font-headline">
        {currentUser?.role === 'admin' ? (
          <>
            <Link
              to="/admin/dashboard"
              className="px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-bold rounded-full text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/admin/products"
              className="px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-bold rounded-full text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              Manage Produk
            </Link>
            <Link
              to="/admin/orders"
              className="px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-bold rounded-full text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              Manage Pesanan
            </Link>
            <Link
              to="/admin/discount"
              className="px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-bold rounded-full text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
            >
              Manage Discount
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/"
              className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                location.pathname === '/'
                  ? 'font-extrabold text-blue-600 bg-blue-50/90 shadow-2xs'
                  : 'font-semibold text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
            >
              Home
            </Link>
            <Link
              to="/product"
              className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                location.pathname === '/product' && !location.search.includes('new-arrivals') && !location.search.includes('category=Athletic')
                  ? 'font-extrabold text-blue-600 bg-blue-50/90 shadow-2xs'
                  : 'font-semibold text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
            >
              Shop
            </Link>
            <Link
              to="/product?filter=new-arrivals"
              className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                location.pathname === '/product' && location.search.includes('new-arrivals')
                  ? 'font-extrabold text-blue-600 bg-blue-50/90 shadow-2xs'
                  : 'font-semibold text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
            >
              New Arrivals
            </Link>
            <Link
              to="/product?category=Athletic"
              className={`px-3.5 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm rounded-full transition-all ${
                location.pathname === '/product' && location.search.includes('category=Athletic')
                  ? 'font-extrabold text-blue-600 bg-blue-50/90 shadow-2xs'
                  : 'font-semibold text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
            >
              Collections
            </Link>
          </>
        )}
      </div>

      {/* Right Navbar Icons & Action Buttons */}
      <div className="flex items-center gap-2.5 lg:gap-3.5 xl:gap-4">
        {/* Search Bar Toggle */}
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Cari produk..."
            className={`text-xs lg:text-[13px] rounded-full outline-none transition-all duration-300 border bg-gray-50 text-gray-900 border-gray-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 ${
              isSearchOpen
                ? 'w-40 lg:w-48 xl:w-56 py-1.5 lg:py-2 px-3 lg:px-3.5 pr-8 lg:pr-9 opacity-100'
                : 'w-0 opacity-0 pointer-events-none'
            }`}
          />
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 rounded-full transition-all text-gray-700 hover:text-blue-600 hover:bg-white/40 ${
              isSearchOpen ? 'absolute right-1' : ''
            }`}
          >
            {isSearchOpen ? (
              <X className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5 text-gray-600" />
            ) : (
              <Search className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5 text-gray-600" />
            )}
          </button>
        </div>

        {/* User Profile / Wishlist / Cart Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5">
          {currentUser && (
            <Link
              to="/profile"
              className={`flex items-center justify-center p-2 lg:p-2 xl:p-2.5 cursor-pointer rounded-full transition-colors ${
                location.pathname === '/profile'
                  ? 'text-blue-600 bg-blue-50/90 shadow-2xs font-bold'
                  : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
              title="Profil Pengguna"
            >
              <UserIcon className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
            </Link>
          )}

          {currentUser && (
            <Link
              to="/wishlist"
              className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 relative rounded-full transition-colors ${
                location.pathname === '/wishlist'
                  ? 'text-blue-600 bg-blue-50/90 shadow-2xs font-bold'
                  : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
              }`}
              title="Wishlist Saya"
            >
              <Heart className="w-4 h-4 lg:w-4.5 lg:h-4.5 xl:w-5 xl:h-5" />
            </Link>
          )}

          <Link
            to="/cart"
            className={`flex items-center justify-center cursor-pointer p-2 lg:p-2 xl:p-2.5 relative rounded-full transition-colors ${
              location.pathname === '/cart'
                ? 'text-blue-600 bg-blue-50/90 shadow-2xs font-bold'
                : 'text-gray-700 hover:text-blue-600 hover:bg-gray-100/60'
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

          {currentUser ? (
            <button
              onClick={() => {
                logout();
                setIsMenuOpen(false);
              }}
              className="px-4 py-1.5 lg:px-4.5 lg:py-2 xl:px-5 xl:py-2 text-xs lg:text-[13px] xl:text-sm font-extrabold rounded-full cursor-pointer transition-colors bg-gray-100 hover:bg-gray-200 text-gray-800"
            >
              Logout
            </button>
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
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden flex items-center justify-center cursor-pointer p-2 rounded-full transition-colors text-gray-800 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {isMenuOpen && (
              <div className="md:hidden absolute right-0 z-50 w-52 mt-2 p-2.5 rounded-2xl shadow-xl bg-white border border-gray-100 space-y-1 text-gray-900 font-headline">
                {currentUser?.role === 'admin' ? (
                  <>
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 hover:text-blue-600"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/admin/products"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 hover:text-blue-600"
                    >
                      Manage Produk
                    </Link>
                    <Link
                      to="/admin/orders"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 hover:text-blue-600"
                    >
                      Manage Pesanan
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full px-3 py-2 text-left text-xs font-extrabold rounded-xl bg-blue-50 text-blue-600"
                    >
                      Home
                    </Link>
                    <Link
                      to="/product"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full px-3 py-2 text-left text-xs font-bold rounded-xl hover:bg-blue-50 hover:text-blue-600"
                    >
                      Shop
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
