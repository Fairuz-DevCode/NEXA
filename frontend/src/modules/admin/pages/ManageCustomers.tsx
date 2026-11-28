import React, { useState, useEffect } from 'react';
import { Users, Search, MessageSquare, UserCheck } from 'lucide-react';
import LoadingSpinner from '../../../shared/components/LoadingSpinner';
import { AdminQuickNav } from '../components/AdminQuickNav';
import { adminGetCustomers, adminGetFeedbacks } from '../services/adminApi';
import { CustomerItem, FeedbackItem } from '../../../types';
import { CustomerTable, FeedbackSection } from '../components/pelanggan';

interface ManageCustomersProps {
  embedded?: boolean;
}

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

  const fetchCustomers = async (targetPage = custPage, search = searchTerm) => {
    try {
      const data = await adminGetCustomers({ page: targetPage, limit: custLimit, search: search.trim() || undefined });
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

  const fetchFeedbacks = async (targetPage = feedPage, cat = selectedCategory) => {
    try {
      const data = await adminGetFeedbacks({
        page: targetPage,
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
