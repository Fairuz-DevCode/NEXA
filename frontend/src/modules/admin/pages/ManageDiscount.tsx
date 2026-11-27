import React, { useState, useEffect } from 'react';
import {
  Ticket,
  Plus,
  Trash2,
  AlertCircle,
  RefreshCw,
  Edit3,
  Search,
  Gift,
  Users,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  Calendar,
} from 'lucide-react';
import Modal from '../../../shared/components/Modal';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared';
import { useManageDiscounts } from '../hooks/useManageDiscounts';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { AdminPagination } from '../components/AdminPagination';
import { adminGetCustomers, adminCreateVoucher } from '../services/adminApi';
import { CustomerItem } from '../types';
import { useToast } from '../../../shared/components/Toast';

interface ManageDiscountProps {
  embedded?: boolean;
}

export const ManageDiscount: React.FC<ManageDiscountProps> = ({ embedded = false }) => {
  const toast = useToast();
  const [activeMainTab, setActiveMainTab] = useState<'vouchers' | 'rewards'>('vouchers');

  // Hook untuk Tab 1: Manajemen Voucher & Diskon
  const {
    isModalOpen,
    setIsModalOpen,
    editingVoucherId,
    vouchers,
    displayedVouchers,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    totalVouchers,
    page,
    setPage,
    limit,
    totalPages,
    loading,
    error,
    submitting,
    voucherForm,
    setVoucherForm,
    toggleStatus,
    handleOpenCreate,
    handleOpenEdit,
    handleSubmitVoucher,
    handleDeleteVoucher,
    loadVouchers,
  } = useManageDiscounts();

  // State untuk Tab 2: Reward Pelanggan Loyal (Salinan Data Pelanggan)
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [custLoading, setCustLoading] = useState(false);
  const [custPage, setCustPage] = useState(1);
  const [custLimit] = useState(10);
  const [custTotal, setCustTotal] = useState(0);
  const [custTotalPages, setCustTotalPages] = useState(1);
  const [custSearch, setCustSearch] = useState('');

  // Modal State untuk Beri Voucher ke Pelanggan
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);
  const [rewardCode, setRewardCode] = useState('');
  const [rewardDesc, setRewardDesc] = useState('Apresiasi Spesial Pelanggan Setia Nexa');
  const [rewardDiscountAmount, setRewardDiscountAmount] = useState<number>(100000);
  const [rewardMinPurchase, setRewardMinPurchase] = useState<number>(0);
  const [rewardPeriod, setRewardPeriod] = useState<string>('30 Hari');
  const [submittingReward, setSubmittingReward] = useState(false);

  const fetchCustomerList = async (page = custPage, search = custSearch) => {
    try {
      setCustLoading(true);
      const data = await adminGetCustomers({ page, limit: custLimit, search: search.trim() || undefined });
      setCustomers(data.customers);
      setCustTotal(data.total);
      setCustTotalPages(data.totalPages);
    } catch (err) {
      console.error('Failed to load customers for rewards tab:', err);
      setCustomers([]);
    } finally {
      setCustLoading(false);
    }
  };

  useEffect(() => {
    if (activeMainTab === 'rewards') {
      fetchCustomerList(custPage, custSearch);
    }
  }, [activeMainTab, custPage]);

  const handleOpenRewardModal = (c: CustomerItem) => {
    setSelectedCustomer(c);
    const cleanFirstName = (c.name || 'USER')
      .split(' ')[0]
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    setRewardCode(`VIP-${cleanFirstName}-${randomSuffix}`);
    setRewardDesc(`Apresiasi Spesial Pelanggan Setia Nexa (${c.name})`);
    setRewardDiscountAmount(100000);
    setRewardMinPurchase(0);
    setRewardPeriod('30 Hari');
    setRewardModalOpen(true);
  };

  const handleSubmitRewardVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    if (!rewardCode.trim()) {
      toast.error('Kode voucher wajib diisi.');
      return;
    }
    if (rewardDiscountAmount <= 0) {
      toast.error('Nominal potongan harus lebih dari Rp 0.');
      return;
    }

    try {
      setSubmittingReward(true);
      await adminCreateVoucher({
        code: rewardCode.trim().toUpperCase(),
        desc: rewardDesc.trim() || 'Apresiasi Spesial Pelanggan Setia',
        type: 'Nominal Tetap',
        discount: `Rp ${rewardDiscountAmount.toLocaleString('id-ID')}`,
        min_purchase: Number(rewardMinPurchase || 0),
        quota: '1',
        period: rewardPeriod,
        distribution_type: 'manual_user',
        target_user_id: selectedCustomer.id,
      });

      toast.success(
        `Voucher eksklusif ${rewardCode.toUpperCase()} berhasil dikirimkan ke akun ${selectedCustomer.name}!`
      );
      setRewardModalOpen(false);
      loadVouchers();
      fetchCustomerList(custPage, custSearch);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err.message || 'Gagal memberikan voucher khusus';
      toast.error(msg);
    } finally {
      setSubmittingReward(false);
    }
  };

  if (loading && activeMainTab === 'vouchers') {
    return <LoadingSpinner text="Memuat daftar voucher..." />;
  }

  const pageContent = (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
      {/* 1. Header Area with Search Bar & Create Button */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 pb-6 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-black" />
            <h2 className="text-xl font-extrabold font-headline text-gray-900">
              Manajemen Diskon, Voucher & Drop Campaigns ({totalVouchers})
            </h2>
          </div>
          <p className="text-xs text-gray-500 font-label mt-1">
            Konfigurasi kuota kampanye promosi musiman dan voucher loyalty Tier VIP tersinkronisasi dengan database.
          </p>
        </div>

        {/* Action Button & Search Bar at Top Right */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto justify-end">
          {activeMainTab === 'vouchers' ? (
            <>
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="Cari kode atau deskripsi voucher..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              </div>

              <Button
                type="button"
                variant="blue"
                size="md"
                icon={Plus}
                onClick={handleOpenCreate}
                className="rounded-xl text-xs shrink-0 whitespace-nowrap"
              >
                Tambah Diskon
              </Button>
            </>
          ) : (
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Cari nama, email pelanggan..."
                value={custSearch}
                onChange={(e) => {
                  setCustSearch(e.target.value);
                  setCustPage(1);
                  fetchCustomerList(1, e.target.value);
                }}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:ring-1 focus:ring-black outline-none"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          )}
        </div>
      </div>

      {/* 2. Top-Level Main Sub Tabs */}
      <div className="flex items-center gap-3 mb-6 p-1.5 bg-gray-100/80 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setActiveMainTab('vouchers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeMainTab === 'vouchers'
              ? 'bg-white text-blue-600 shadow-sm shadow-gray-200'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <Ticket className="w-4 h-4" />
          <span>Katalog Voucher & Promo Toko ({totalVouchers})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab('rewards')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeMainTab === 'rewards'
              ? 'bg-white text-blue-600 shadow-sm shadow-gray-200'
              : 'text-gray-500 hover:text-gray-900'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Reward Pelanggan Loyal ({custTotal || customers.length})</span>
        </button>
      </div>

      {/* TAB 1: DAFTAR VOUCHER */}
      {activeMainTab === 'vouchers' && (
        <div>
          {/* Sub Tabs: Status Voucher di bawah garis line border */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {(['Semua', 'Aktif', 'Nonaktif'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold font-label transition-all cursor-pointer ${
                  filterStatus === tab
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tab === 'Semua' ? 'Semua Voucher' : tab}
              </button>
            ))}
          </div>

          {/* Vouchers Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-left text-xs font-body border-collapse">
              <thead>
                <tr className="bg-gray-50/80 text-gray-500 font-label font-bold border-b border-gray-200">
                  <th className="py-3.5 px-3 text-center whitespace-nowrap w-12 font-bold text-gray-500">NO</th>
                  <th className="py-3.5 px-4 border-l border-gray-200/80">KODE VOUCHER</th>
                  <th className="py-3.5 px-4 border-l border-gray-200/80">KAMPANYE & DISTRIBUSI</th>
                  <th className="py-3.5 px-4 border-l border-gray-200/80">NILAI POTONGAN</th>
                  <th className="py-3.5 px-4 border-l border-gray-200/80">KUOTA TERPAKAI</th>
                  <th className="py-3.5 px-4 border-l border-gray-200/80">PERIODE AKTIF</th>
                  <th className="py-3.5 px-4 text-center border-l border-gray-200/80">STATUS KAMPANYE</th>
                  <th className="py-3.5 px-4 text-center border-l border-gray-200/80">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {error ? (
                  <tr>
                    <td colSpan={8} className="py-10 px-4 text-center">
                      <div className="inline-flex flex-col items-center gap-3 max-w-md mx-auto">
                        <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                          <AlertCircle className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold text-rose-700 leading-relaxed">{error}</p>
                        <button
                          type="button"
                          onClick={loadVouchers}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Coba Muat Ulang</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : displayedVouchers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-gray-400 font-label">
                      Belum ada voucher yang cocok dengan filter atau pencarian Anda.
                    </td>
                  </tr>
                ) : (
                  displayedVouchers.map((v, idx) => {
                    const isManualVIP = Boolean(v.targetUserId || v.distributionType === 'manual_user');
                    const hasLimitQuota = v.quota !== null && v.quota !== undefined && Number(v.quota) > 0;

                    return (
                      <tr key={v.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-3.5 px-3 text-center font-bold text-gray-400 font-mono text-xs">
                          {(page - 1) * limit + idx + 1}
                        </td>
                        <td className="py-3.5 px-4 border-l border-gray-100">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-gray-900 tracking-wider text-xs">
                              {v.code}
                            </span>
                            {isManualVIP ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 shrink-0">
                                Eksklusif VIP
                              </span>
                            ) : hasLimitQuota ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                                Kuota Terbatas
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                Semua Akun
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 border-l border-gray-100">
                          <span className="font-bold text-gray-900 text-xs block">
                            {v.desc || 'Promo Diskon'}
                          </span>
                          <span className="text-[11px] text-gray-400 font-medium">
                            {v.type} {v.minPurchase ? `• Min. Belanja Rp ${v.minPurchase.toLocaleString('id-ID')}` : '• Tanpa Min. Belanja'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-black text-gray-900 border-l border-gray-100">{v.discount}</td>
                        <td className="py-3.5 px-4 w-48 border-l border-gray-100">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px] font-medium font-label">
                              <span className="text-gray-500">Terpakai:</span>
                              <span className="font-bold text-gray-900">{v.used}</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  v.progress >= 90
                                    ? 'bg-rose-500'
                                    : v.progress >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-blue-600'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, v.progress))}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 text-[11px] border-l border-gray-100 whitespace-nowrap">
                          {v.period}
                        </td>
                        <td className="py-3.5 px-4 text-center border-l border-gray-100">
                          <button
                            type="button"
                            onClick={() => toggleStatus(v.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                              v.active
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
                                : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                v.active ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'
                              }`}
                            />
                            <span>{v.active ? 'Aktif' : 'Nonaktif'}</span>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-center border-l border-gray-100 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(v)}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                              title="Edit Voucher"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVoucher(v.id)}
                              className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              title="Hapus Voucher"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Tab 1 */}
          <AdminPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      )}

      {/* TAB 2: REWARD PELANGGAN LOYAL (SALINAN DATA PELANGGAN) */}
      {activeMainTab === 'rewards' && (
        <div>
          {/* Mini Info Banner */}
          <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 text-purple-900 text-xs mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
              <span>
                <strong>Apresiasi Pelanggan Loyal:</strong> Berikan voucher khusus potongan nominal tetap (tanpa syarat belanja) langsung ke akun pembeli teratas (*top spenders*).
              </span>
            </div>
            <span className="font-bold text-[11px] text-purple-700 font-mono">
              Total {custTotal} Pelanggan
            </span>
          </div>

          {custLoading ? (
            <LoadingSpinner text="Memuat data pelanggan untuk reward..." />
          ) : customers.length === 0 ? (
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
                    <th className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-200/80 bg-blue-50/40 text-blue-700">
                      AKSI REWARD
                    </th>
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

                    const isTopCustomer = c.total_spent > 1000000 || c.total_orders >= 3;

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
                              <div className="flex items-center gap-1.5">
                                <h4 className="font-bold text-gray-900 leading-snug">{c.name}</h4>
                                {isTopCustomer && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300">
                                    Top Buyer
                                  </span>
                                )}
                              </div>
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
                          <span className="font-bold text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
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

                        {/* 7. AKSI REWARD */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap border-l border-gray-100 bg-blue-50/20">
                          <Button
                            type="button"
                            variant="blue"
                            size="sm"
                            icon={Gift}
                            onClick={() => handleOpenRewardModal(c)}
                            className="rounded-xl text-xs py-1.5 px-3 font-bold shadow-sm shadow-blue-500/20"
                          >
                            Beri Voucher
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Tab 2 */}
          <AdminPagination
            currentPage={custPage}
            totalPages={custTotalPages}
            onPageChange={(p) => setCustPage(p)}
          />
        </div>
      )}

      {/* MODAL 1: BUAT / EDIT VOUCHER UMUM (SUB-TAB 1) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingVoucherId ? 'Edit Konfigurasi Voucher' : 'Buat Voucher Kampanye Baru'}
      >
        <form onSubmit={handleSubmitVoucher} className="space-y-4">
          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kode Voucher</label>
            <input
              type="text"
              required
              placeholder="e.g. STRT50 / FLASHDEAL"
              value={voucherForm.code}
              onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-mono font-bold uppercase focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">Deskripsi Kampanye</label>
            <input
              type="text"
              required
              placeholder="e.g. Diskon Spesial Gajian Akhir Tahun"
              value={voucherForm.desc}
              onChange={(e) => setVoucherForm({ ...voucherForm, desc: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Tipe Diskon</label>
              <select
                value={voucherForm.type}
                onChange={(e) => setVoucherForm({ ...voucherForm, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
              >
                <option value="Persentase (%)">Persentase (%)</option>
                <option value="Nominal Tetap">Nominal Tetap (Rp)</option>
                <option value="Ongkir Gratis">Ongkir Gratis</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Nilai Potongan</label>
              <input
                type="text"
                required
                placeholder="e.g. 20% (Max 200rb) / Rp 50.000"
                value={voucherForm.discount}
                onChange={(e) => setVoucherForm({ ...voucherForm, discount: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Kuota Pemakaian</label>
              <input
                type="number"
                min="1"
                placeholder="Kosongkan = Tak Terbatas"
                value={voucherForm.quota}
                onChange={(e) => setVoucherForm({ ...voucherForm, quota: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">Periode Aktif</label>
              <input
                type="text"
                placeholder="e.g. 1 Des - 31 Des 2026 / Always On"
                value={voucherForm.period}
                onChange={(e) => setVoucherForm({ ...voucherForm, period: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="blue"
            size="lg"
            fullWidth
            disabled={submitting}
            className="mt-2"
          >
            {submitting
              ? 'Menyimpan...'
              : editingVoucherId
              ? 'Simpan Perubahan Voucher'
              : 'Simpan Voucher Baru'}
          </Button>
        </form>
      </Modal>

      {/* MODAL 2: BERI HADIAH VOUCHER KHUSUS KE PELANGGAN (PILIHAN B: POTONGAN NOMINAL TETAP) */}
      <Modal
        isOpen={rewardModalOpen}
        onClose={() => setRewardModalOpen(false)}
        title="Beri Voucher Hadiah (VIP Reward)"
      >
        <form onSubmit={handleSubmitRewardVoucher} className="space-y-4">
          {/* Target Customer Info Box */}
          {selectedCustomer && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
                  {selectedCustomer.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{selectedCustomer.name}</h4>
                  <p className="text-gray-500 text-[11px]">{selectedCustomer.email}</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block font-label">Total Belanja:</span>
                <span className="font-black text-blue-700">Rp {selectedCustomer.total_spent.toLocaleString('id-ID')}</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Kode Voucher Eksklusif
            </label>
            <input
              type="text"
              required
              value={rewardCode}
              onChange={(e) => setRewardCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-mono font-bold uppercase focus:ring-1 focus:ring-black outline-none"
            />
            <p className="text-[10px] text-gray-400 mt-0.5">
              Kode ini privat dan hanya berlaku untuk akun pelanggan terpilih di atas.
            </p>
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-gray-700 mb-1">
              Deskripsi Voucher
            </label>
            <input
              type="text"
              required
              value={rewardDesc}
              onChange={(e) => setRewardDesc(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          {/* PILIHAN B: POTONGAN NOMINAL TETAP */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-label font-bold text-gray-700">
                Nominal Potongan (Rp)
              </label>
              <span className="text-[11px] font-bold text-blue-600 font-mono">
                Rp {Number(rewardDiscountAmount || 0).toLocaleString('id-ID')}
              </span>
            </div>

            {/* Quick Chips */}
            <div className="grid grid-cols-4 gap-2 mb-2">
              {[50000, 100000, 250000, 500000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setRewardDiscountAmount(amt)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold transition cursor-pointer border ${
                    rewardDiscountAmount === amt
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {amt >= 1000000 ? `${amt / 1000000}jt` : `${amt / 1000}rb`}
                </button>
              ))}
            </div>

            <input
              type="number"
              min="1000"
              step="1000"
              required
              value={rewardDiscountAmount}
              onChange={(e) => setRewardDiscountAmount(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm font-semibold focus:ring-1 focus:ring-black outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Minimal Belanja (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={rewardMinPurchase}
                onChange={(e) => setRewardMinPurchase(Number(e.target.value))}
                placeholder="0 = Tanpa Syarat"
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none"
              />
              <p className="text-[10px] text-gray-400 mt-0.5">Isi 0 untuk tanpa syarat belanja.</p>
            </div>

            <div>
              <label className="block text-xs font-label font-bold text-gray-700 mb-1">
                Masa Berlaku
              </label>
              <select
                value={rewardPeriod}
                onChange={(e) => setRewardPeriod(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-1 focus:ring-black outline-none bg-white font-label"
              >
                <option value="7 Hari">7 Hari (Spesial Event)</option>
                <option value="14 Hari">14 Hari</option>
                <option value="30 Hari">30 Hari (1 Bulan)</option>
                <option value="Always On">Permanen (Always On)</option>
              </select>
            </div>
          </div>

          <Button
            type="submit"
            variant="blue"
            size="lg"
            fullWidth
            isLoading={submittingReward}
            loadingText="Mengirimkan Voucher..."
            icon={Gift}
            className="mt-3 font-bold"
          >
            Kirimkan Voucher ke {selectedCustomer ? selectedCustomer.name.split(' ')[0] : 'Pelanggan'}
          </Button>
        </form>
      </Modal>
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

export default ManageDiscount;