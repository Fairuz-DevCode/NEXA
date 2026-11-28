import React, { useState, useEffect } from 'react';
import { Ticket, Plus, Search, Gift } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared';
import { useManageDiscounts } from '../hooks/useManageDiscounts';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { adminGetCustomers, adminCreateVoucher } from '../services/adminApi';
import { CustomerItem } from '../../../types';
import { useToast } from '../../../shared/components/Toast';
import { VoucherTable, VoucherModal, MemberRewardsSection } from '../components/voucher';

interface ManageDiscountProps {
  embedded?: boolean;
}

export const ManageDiscount: React.FC<ManageDiscountProps> = ({ embedded = false }) => {
  const toast = useToast();
  const [activeMainTab, setActiveMainTab] = useState<'vouchers' | 'rewards'>('vouchers');

  const {
    isModalOpen,
    setIsModalOpen,
    editingVoucherId,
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

  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [custLoading, setCustLoading] = useState(false);
  const [custPage, setCustPage] = useState(1);
  const [custLimit] = useState(10);
  const [custTotal, setCustTotal] = useState(0);
  const [custTotalPages, setCustTotalPages] = useState(1);
  const [custSearch, setCustSearch] = useState('');

  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(null);
  const [rewardCode, setRewardCode] = useState('');
  const [rewardDesc, setRewardDesc] = useState('Apresiasi Spesial Pelanggan Setia Nexa');
  const [rewardDiscountAmount, setRewardDiscountAmount] = useState<number>(100000);
  const [rewardMinPurchase, setRewardMinPurchase] = useState<number>(0);
  const [rewardPeriod, setRewardPeriod] = useState<string>('30 Hari');
  const [submittingReward, setSubmittingReward] = useState(false);

  const fetchCustomerList = async (targetPage = custPage, search = custSearch) => {
    try {
      setCustLoading(true);
      const data = await adminGetCustomers({ page: targetPage, limit: custLimit, search: search.trim() || undefined });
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

      {activeMainTab === 'vouchers' && (
        <VoucherTable
          displayedVouchers={displayedVouchers}
          filterStatus={filterStatus}
          onFilterStatusChange={setFilterStatus}
          page={page}
          limit={limit}
          totalItems={totalVouchers}
          totalPages={totalPages}
          error={error}
          onPageChange={(p) => setPage(p)}
          onRetry={loadVouchers}
          onToggleStatus={toggleStatus}
          onOpenEdit={handleOpenEdit}
          onDelete={handleDeleteVoucher}
        />
      )}

      {activeMainTab === 'rewards' && (
        <MemberRewardsSection
          customers={customers}
          custLoading={custLoading}
          custPage={custPage}
          custLimit={custLimit}
          custTotal={custTotal}
          custTotalPages={custTotalPages}
          onPageChange={(p) => setCustPage(p)}
          rewardModalOpen={rewardModalOpen}
          onCloseRewardModal={() => setRewardModalOpen(false)}
          selectedCustomer={selectedCustomer}
          rewardCode={rewardCode}
          setRewardCode={setRewardCode}
          rewardDesc={rewardDesc}
          setRewardDesc={setRewardDesc}
          rewardDiscountAmount={rewardDiscountAmount}
          setRewardDiscountAmount={setRewardDiscountAmount}
          rewardMinPurchase={rewardMinPurchase}
          setRewardMinPurchase={setRewardMinPurchase}
          rewardPeriod={rewardPeriod}
          setRewardPeriod={setRewardPeriod}
          submittingReward={submittingReward}
          onOpenRewardModal={handleOpenRewardModal}
          onSubmitReward={handleSubmitRewardVoucher}
        />
      )}

      <VoucherModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingVoucherId={editingVoucherId}
        voucherForm={voucherForm}
        setVoucherForm={setVoucherForm}
        submitting={submitting}
        onSubmit={handleSubmitVoucher}
      />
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
