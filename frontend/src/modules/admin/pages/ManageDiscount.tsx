import React from 'react';
import { Ticket, Plus, Search, Gift } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared';
import { useManageDiscounts } from '../hooks/useManageDiscounts';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { VoucherTable, VoucherModal, MemberRewardsSection } from '../components/voucher';

interface ManageDiscountProps {
  embedded?: boolean;
}

export const ManageDiscount: React.FC<ManageDiscountProps> = ({ embedded = false }) => {
  const {
    activeMainTab,
    setActiveMainTab,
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
    // Rewards
    customers,
    custLoading,
    custPage,
    setCustPage,
    custLimit,
    custTotal,
    custTotalPages,
    custSearch,
    setCustSearch,
    fetchCustomerList,
    rewardModalOpen,
    setRewardModalOpen,
    selectedCustomer,
    rewardCode,
    setRewardCode,
    rewardDesc,
    setRewardDesc,
    rewardDiscountAmount,
    setRewardDiscountAmount,
    rewardMinPurchase,
    setRewardMinPurchase,
    rewardPeriod,
    setRewardPeriod,
    submittingReward,
    handleOpenRewardModal,
    handleSubmitRewardVoucher,
  } = useManageDiscounts();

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
