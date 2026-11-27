import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, X, RefreshCw } from 'lucide-react';
import { useAuth } from '../../auth';

interface AdminGlobalHeaderProps {
  searchQuery?: string;
  setSearchQuery?: (val: string) => void;
  searchResults?: {
    query: string;
    products: Array<{ id: number; name: string; sku: string }>;
    orders: Array<{ id: number; order_number: string; status: string }>;
    users: Array<{ id: number; name: string; email: string }>;
  } | null;
  notifications?: Array<{
    id: string;
    type: 'order' | 'stock' | 'security';
    title: string;
    description: string;
  }>;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export const AdminGlobalHeader: React.FC<AdminGlobalHeaderProps> = ({
  searchQuery = '',
  setSearchQuery,
  searchResults,
  notifications = [],
  onRefresh,
  refreshing = false,
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const hasSearchMatches =
    searchResults &&
    (searchResults.products.length > 0 ||
      searchResults.orders.length > 0 ||
      searchResults.users.length > 0);

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-gray-100 shadow-xs relative">
      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl sm:text-3xl font-black font-headline tracking-tight text-gray-900">
          Dashboard Overview
        </h1>
      </div>

      {/* Search Bar, Refresh, Notifications & Admin Badge */}
      <div className="flex items-center gap-3">
        {setSearchQuery && (
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users, orders, products..."
              className="w-full bg-gray-50 border border-gray-100 text-xs font-medium rounded-full pl-10 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-600/30 transition-all text-gray-700 placeholder-gray-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Live Search Dropdown */}
            {searchQuery.trim().length > 0 && searchResults && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-gray-200 shadow-xl z-40 p-3 max-h-80 overflow-y-auto space-y-3">
                {!hasSearchMatches ? (
                  <p className="text-xs text-gray-400 text-center py-3">
                    Tidak ditemukan hasil untuk "{searchResults.query}"
                  </p>
                ) : (
                  <>
                    {searchResults.products.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 px-2 mb-1">Produk</p>
                        {searchResults.products.map((p) => (
                          <button
                            key={`sp-${p.id}`}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              navigate('/admin/products');
                            }}
                            className="w-full text-left px-2 py-1.5 rounded-xl hover:bg-gray-50 flex items-center justify-between text-xs cursor-pointer"
                          >
                            <span className="font-bold text-gray-900 truncate">{p.name}</span>
                            <span className="font-mono text-[10px] text-gray-400 ml-2">{p.sku}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.orders.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 px-2 mb-1">Pesanan</p>
                        {searchResults.orders.map((o) => (
                          <button
                            key={`so-${o.id}`}
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              navigate('/admin/orders');
                            }}
                            className="w-full text-left px-2 py-1.5 rounded-xl hover:bg-gray-50 flex items-center justify-between text-xs cursor-pointer"
                          >
                            <span className="font-mono font-bold text-gray-900">{o.order_number}</span>
                            <span className="text-[10px] font-bold uppercase text-blue-600">{o.status}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.users.length > 0 && (
                      <div>
                        <p className="text-[10px] font-bold uppercase text-gray-400 px-2 mb-1">Pelanggan</p>
                        {searchResults.users.map((u) => (
                          <div
                            key={`su-${u.id}`}
                            className="px-2 py-1.5 rounded-xl flex items-center justify-between text-xs"
                          >
                            <span className="font-bold text-gray-900">{u.name}</span>
                            <span className="text-[10px] text-gray-400">{u.email}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Manual Refresh Button */}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            title="Refresh Data Realtime"
            className="p-2.5 bg-gray-50 hover:bg-gray-100 rounded-full border border-gray-100 text-gray-600 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        )}

        {/* Notification Bell Icon + Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            className="relative p-2.5 bg-gray-50 hover:bg-gray-100 rounded-full border border-gray-100 text-gray-600 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <>
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full animate-ping" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full" />
              </>
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-xl z-40 p-3">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                <span className="text-xs font-extrabold text-gray-900">
                  Notifikasi Sistem ({notifications.length})
                </span>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(false)}
                  className="text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">
                    Semua operasional toko berjalan normal.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setIsNotifOpen(false);
                        if (n.type === 'order') navigate('/admin/orders');
                        if (n.type === 'stock') navigate('/admin/products');
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-gray-50 hover:bg-blue-50/60 border border-gray-100 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-gray-900">{n.title}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{n.description}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile User Badge */}
        <Link
          to="/profile"
          title="Pengaturan Akun Admin"
          className="flex items-center gap-3 pl-2 border-l border-gray-100 hover:opacity-85 transition-opacity"
        >
          <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-md shadow-blue-600/20">
            {(currentUser?.name || 'Admin').slice(0, 2).toUpperCase()}
          </div>
          <div className="hidden sm:block text-left">
            <h4 className="text-xs font-extrabold text-gray-900 leading-tight">
              {currentUser?.name || 'Admin User'}
            </h4>
            <p className="text-[10px] text-gray-400 font-label">
              {currentUser?.email || 'admin@nexa.com'}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};
