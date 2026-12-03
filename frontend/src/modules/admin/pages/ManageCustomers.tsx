import React from 'react';
import { Users, Search, MessageSquare, UserCheck } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { useManageCustomers } from '../hooks/useManageCustomers';
import { CustomerTable, FeedbackSection } from '../components/pelanggan';

interface ManageCustomersProps {
  embedded?: boolean;
}

export const ManageCustomers: React.FC<ManageCustomersProps> = ({ embedded = false }) => {
  const {
    activeSubTab,
    setActiveSubTab,
    customers,
    custPage,
    setCustPage,
    custLimit,
    custTotal,
    custTotalPages,
    feedbacks,
    feedPage,
    setFeedPage,
    feedLimit,
    feedTotal,
    feedTotalPages,
    feedbackStats,
    loading,
    searchTerm,
    selectedCategory,
    handleSearch,
    handleCategorySelect,
  } = useManageCustomers();

  const pageContent = (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xl shadow-gray-200/40 mb-8 font-body">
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

      {loading ? (
        <LoadingSpinner text="Memuat data pelanggan & feedback..." />
      ) : activeSubTab === 'customers' ? (
        <CustomerTable
          customers={customers}
          custPage={custPage}
          custLimit={custLimit}
          custTotal={custTotal}
          custTotalPages={custTotalPages}
          onPageChange={setCustPage}
        />
      ) : (
        <FeedbackSection
          feedbacks={feedbacks}
          feedPage={feedPage}
          feedLimit={feedLimit}
          feedTotal={feedTotal}
          feedTotalPages={feedTotalPages}
          feedbackStats={feedbackStats}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategorySelect}
          onPageChange={setFeedPage}
        />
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
