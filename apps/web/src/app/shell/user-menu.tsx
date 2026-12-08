import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User as UserIcon,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useSession } from '@/systems/session';
import { getImageUrl } from '@/lib/image-url';

export const UserMenu: React.FC = () => {
  const { currentUser, isAdmin, logout } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (!currentUser) return null;

  const displayName = currentUser.name || currentUser.email || 'Pengguna';
  const avatarSrc = currentUser.avatar ? getImageUrl(currentUser.avatar) : null;

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-1.5 p-1.5 pr-2 rounded-full cursor-pointer transition-colors text-gray-700 dark:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-gray-800/70"
        title="Menu Pengguna"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={displayName}
            className="w-7 h-7 rounded-full object-cover border border-border"
          />
        ) : (
          <span className="w-7 h-7 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <UserIcon className="w-4 h-4" />
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 hidden sm:block opacity-70" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl p-2 z-50"
        >
          <div className="px-3 py-2 border-b border-border mb-1">
            <p className="text-xs font-bold truncate">{displayName}</p>
            <p className="text-[11px] text-muted-foreground truncate">{currentUser.email}</p>
          </div>

          {isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}

          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium hover:bg-muted transition-colors"
          >
            <UserIcon className="w-4 h-4" />
            <span>Profil Saya</span>
          </Link>

          {!isAdmin && (
            <>
              <Link
                to="/profile/orders"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium hover:bg-muted transition-colors"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Pesanan Saya</span>
              </Link>
              <Link
                to="/profile/wishlist"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium hover:bg-muted transition-colors"
              >
                <Heart className="w-4 h-4" />
                <span>Wishlist</span>
              </Link>
            </>
          )}

          <div className="my-1 border-t border-border" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </div>
      )}
    </div>
  );
};
