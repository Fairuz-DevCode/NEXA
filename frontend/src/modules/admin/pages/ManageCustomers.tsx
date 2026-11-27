import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  MessageSquare,
  Star,
  UserCheck,
  ShoppingBag,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { AdminPagination } from '../components/AdminPagination';
import { adminGetCustomers, adminGetFeedbacks } from '../services/adminApi';
import { CustomerItem, FeedbackItem } from '../types';

interface ManageCustomersProps {
  embedded?: boolean;
}

const FEEDBACK_CATEGORIES = [
  'Semua',
  'Produk & Kualitas',
  'Pengiriman & Kurir',
  'Pembayaran & Transaksi',
  'Tampilan & Pengalaman Website',
  'Layanan Pelanggan',
  'Lainnya',
];

export const ManageCustomers: React.FC<ManageCustomersProps> = ({ embedded = false }) => {
  const [activeSubTab, setActiveSubTab] = useState<'customers' | 'feedbacks'>('customers');
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [custPage, setCustPage] = useState<number>(1);
  const [custLimit] = useState<number>(10);
  const [custTotal, setCustTotal] = useState<number>(0);
  const [custTotalPages, setCustTotalPages] = useState<number>(1);

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [feedPage, setFeedPage] = useState<number>(1);
  const [feedLimit] = useState<number>(6);
  const [feedTotal, setFeedTotal] = useState<number>(0);
  const [feedTotalPages, setFeedTotalPages] = useState<number>(1);
  const [feedbackStats, setFeedbackStats] = useState<{ totalFeedback: number; averageRating: string }>({
    totalFeedback: 0,
    averageRating: '5.0',
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const fetchCustomers = async (page = custPage, search = searchTerm) => {
    try {
      const data = await adminGetCustomers({ page, limit: custLimit, search: search.trim() || undefined });
      setCustomers(data.customers);
      setCustTotal(data.total);
      setCustTotalPages(data.totalPages);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
      setCustomers([]);
      setCustTotal(0);
      setCustTotalPages(1);
    }
  };

  const fetchFeedbacks = async (page = feedPage, cat = selectedCategory) => {
    try {
      const data = await adminGetFeedbacks({
        page,
        limit: feedLimit,
        category: cat !== 'Semua' ? cat : undefined,
      });
      setFeedbacks(data.feedbacks);
      setFeedTotal(data.total);
      setFeedTotalPages(data.totalPages);
      if (data.stats) {
        setFeedbackStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch feedbacks:', err);
      setFeedbacks([]);
      setFeedTotal(0);
      setFeedTotalPages(1);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      setLoading(true);
      await Promise.all([
        fetchCustomers(custPage, searchTerm),
        fetchFeedbacks(feedPage, selectedCategory),
      ]);
      if (isMounted) setLoading(false);
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [custPage, feedPage, selectedCategory]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCustPage(1);
    fetchCustomers(1, term);
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setFeedPage(1);
  };

  const averageRating = feedbackStats.averageRating || '5.0';

  const categoryCounts = feedbacks.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topCategory = Object.keys(categoryCounts).length > 0
    ? Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0]
    : 'Produk & Kualitas';

  const totalSpentAll = customers.reduce((sum, c) => sum + c.total_spent, 0);

  const pageContent = (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
      {/* 1. Header Area with Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-black" />
            <h2 className="text-xl font-extrabold font-headline text-gray-900">
              Manajemen Pelanggan & Masukan ({custTotal || customers.length})
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-label mt-1">
            Pantau data akun pelanggan, histori transaksi, serta ulasan dan masukan kepuasan pembeli.
          </p>
        </div>

        {/* Search Bar at Top Right */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder={
              activeSubTab === 'customers'
                ? 'Cari nama, email, no. telp, kota...'
                : 'Cari ulasan pelanggan...'
            }
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* 2. Sub-tab Switcher di bawah garis line border */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveSubTab('customers')}
          className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'customers'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Daftar Pelanggan ({custTotal || customers.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('feedbacks')}
          className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'feedbacks'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Ulasan & Masukan ({feedbackStats.totalFeedback || feedTotal || feedbacks.length})</span>
        </button>
      </div>

      {/* Loading State */}
      {loading ? (
        <LoadingSpinner text="Memuat data pelanggan & feedback..." />
      ) : activeSubTab === 'customers' ? (
        /* SUB-TAB 1: DAFTAR PELANGGAN */
        <div>
          {/* Mini KPI Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-2xl">
              <span className="text-[11px] font-bold text-blue-600 font-label">Total Pelanggan Terdaftar</span>
              <p className="text-xl font-black font-headline text-blue-950 mt-0.5">{customers.length} Akun</p>
            </div>
            <div className="p-3.5 bg-emerald-50/60 border border-emerald-100 rounded-2xl">
              <span className="text-[11px] font-bold text-emerald-600 font-label">Pelanggan Aktif Belanja</span>
              <p className="text-xl font-black font-headline text-emerald-950 mt-0.5">
                {customers.filter((c) => c.total_orders > 0).length} Orang
              </p>
            </div>
            <div className="p-3.5 bg-purple-50/60 border border-purple-100 rounded-2xl">
              <span className="text-[11px] font-bold text-purple-600 font-label">Total Akumulasi Belanja</span>
              <p className="text-xl font-black font-headline text-purple-950 mt-0.5">
                Rp {totalSpentAll.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          {customers.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <Users className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="font-bold text-sm text-gray-700">Tidak ada pelanggan ditemukan</p>
              <p className="text-xs text-gray-400">Coba ubah kata kunci pencarian Anda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200">
              <table className="w-full text-left text-xs font-body border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
                    <th className="py-3.5 px-3 text-center whitespace-nowrap w-12 font-bold text-gray-500">NO</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">PELANGGAN</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">KONTAK & ALAMAT</th>
                    <th className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-200/80">TOTAL TRANSAKSI</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">TOTAL BELANJA</th>
                    <th className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-200/80">STATUS</th>
                    <th className="py-3.5 px-4 whitespace-nowrap border-l border-gray-200/80">BERGABUNG</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {customers.map((c, idx) => {
                    const initials = (c.name || 'User')
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase();

                    const joinDate = c.created_at
                      ? new Date(c.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '-';

                    return (
                      <tr key={c.id} className="hover:bg-gray-50/60 transition-colors">
                        {/* 0. NO */}
                        <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
                          {(custPage - 1) * custLimit + idx + 1}
                        </td>
                        {/* 1. PELANGGAN */}
                        <td className="py-3.5 px-4 min-w-[200px] border-l border-gray-100">
                          <div className="flex items-center gap-3">
                            {c.avatar_url ? (
                              <img
                                src={c.avatar_url}
                                alt={c.name}
                                className="w-9 h-9 rounded-full object-cover border border-gray-200"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                                {initials}
                              </div>
                            )}
                            <div>
                              <h4 className="font-bold text-gray-900 leading-snug">{c.name}</h4>
                              <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                                <Mail className="w-3 h-3 text-gray-400" />
                                {c.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. KONTAK & ALAMAT */}
                        <td className="py-3.5 px-4 min-w-[180px] border-l border-gray-100">
                          <div className="space-y-0.5">
                            <p className="font-medium text-gray-800 flex items-center gap-1">
                              <Phone className="w-3 h-3 text-gray-400" />
                              {c.phone || '-'}
                            </p>
                            <p className="text-[11px] text-gray-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                              <span className="truncate max-w-[200px]" title={c.street_address}>
                                {c.city !== '-' ? `${c.city}, ${c.province}` : 'Belum atur alamat'}
                              </span>
                            </p>
                          </div>
                        </td>

                        {/* 3. TOTAL TRANSAKSI */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100">
                          <span className="font-extrabold text-xs text-gray-900">
                            {c.total_orders} Pesanan
                          </span>
                        </td>

                        {/* 4. TOTAL BELANJA */}
                        <td className="py-3.5 px-4 whitespace-nowrap border-l border-gray-100 font-black text-gray-900">
                          Rp {c.total_spent.toLocaleString('id-ID')}
                        </td>

                        {/* 5. STATUS AKUN */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100">
                          <span className="font-bold text-xs text-gray-900">
                            Aktif
                          </span>
                        </td>

                        {/* 6. BERGABUNG */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-gray-400 font-medium border-l border-gray-100">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <span>{joinDate}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Terindeks Pelanggan */}
          <AdminPagination
            currentPage={custPage}
            totalPages={custTotalPages}
            totalItems={custTotal}
            itemsPerPage={custLimit}
            onPageChange={setCustPage}
            label="pelanggan"
          />
        </div>
      ) : (
        /* SUB-TAB 2: ULASAN & FEEDBACK */
        <div>
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-700 font-label">Rata-Rata Kepuasan</span>
                <p className="text-2xl font-black font-headline text-gray-900 mt-0.5 flex items-center gap-1">
                  {averageRating} <span className="text-xs text-gray-400 font-normal">/ 5.0</span>
                </p>
              </div>
            </div>

            <div className="p-4 bg-blue-50/60 border border-blue-100 rounded-2xl flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-blue-700" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-blue-700 font-label">Total Masukan Masuk</span>
                <p className="text-2xl font-black font-headline text-gray-900 mt-0.5">
                  {feedbackStats.totalFeedback || feedTotal} <span className="text-xs text-gray-400 font-normal">Ulasan</span>
                </p>
              </div>
            </div>

            <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-purple-700" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-purple-700 font-label">Kategori Paling Sering</span>
                <p className="text-sm font-black font-headline text-gray-900 mt-1 truncate max-w-[180px]">
                  {topCategory}
                </p>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {FEEDBACK_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-black text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Feedback Cards List */}
          {feedbacks.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <MessageSquare className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="font-bold text-sm text-gray-700">Belum ada ulasan pada kategori ini</p>
              <p className="text-xs text-gray-400">Pilih kategori lain untuk melihat masukan pelanggan.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {feedbacks.map((item) => {
                const dateStr = item.created_at
                  ? new Date(item.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '-';

                return (
                  <div
                    key={item.id}
                    className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-xs transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {item.user_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-xs">{item.user_name}</h4>
                          <p className="text-[10px] text-gray-400">{item.user_email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">{dateStr}</span>
                      </div>
                    </div>

                    {/* Star Rating */}
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= item.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-gray-200 text-gray-200'
                          }`}
                        />
                      ))}
                      <span className="text-xs font-bold text-gray-700 ml-1">
                        {item.rating}.0
                      </span>
                    </div>

                    {/* Message Quote */}
                    <p className="text-xs text-gray-700 font-medium leading-relaxed bg-white p-3 rounded-xl border border-gray-100">
                      "{item.message}"
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Terindeks Ulasan & Feedback */}
          <AdminPagination
            currentPage={feedPage}
            totalPages={feedTotalPages}
            totalItems={feedTotal}
            itemsPerPage={feedLimit}
            onPageChange={setFeedPage}
            label="ulasan"
          />
        </div>
      )}
    </div>
  );

  if (embedded) {
    return pageContent;
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-gray-900 py-6 font-body">
      <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30">
        <AdminQuickNav />
        {pageContent}
      </div>
    </div>
  );
};

export default ManageCustomers;
