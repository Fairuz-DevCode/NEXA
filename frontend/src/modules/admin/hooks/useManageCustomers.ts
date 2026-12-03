import { useState, useEffect, useCallback } from 'react';
import { adminGetCustomers, adminGetFeedbacks } from '../services/adminApi';
import { CustomerItem, FeedbackItem } from '../../../types';

export const useManageCustomers = () => {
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

  const fetchCustomers = useCallback(async (targetPage = custPage, search = searchTerm) => {
    try {
      const data = await adminGetCustomers({
        page: targetPage,
        limit: custLimit,
        search: search.trim() || undefined,
      });
      setCustomers(data.customers);
      setCustTotal(data.total);
      setCustTotalPages(data.totalPages);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
      setCustomers([]);
      setCustTotal(0);
      setCustTotalPages(1);
    }
  }, [custPage, custLimit, searchTerm]);

  const fetchFeedbacks = useCallback(async (targetPage = feedPage, cat = selectedCategory) => {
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
  }, [feedPage, feedLimit, selectedCategory]);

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
  }, [custPage, feedPage, selectedCategory, fetchCustomers, fetchFeedbacks]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCustPage(1);
    fetchCustomers(1, term);
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setFeedPage(1);
  };

  const handleCustPageChange = (newPage: number) => {
    setCustPage(newPage);
  };

  const handleFeedPageChange = (newPage: number) => {
    setFeedPage(newPage);
  };

  return {
    activeSubTab,
    setActiveSubTab,
    customers,
    custPage,
    setCustPage: handleCustPageChange,
    custLimit,
    custTotal,
    custTotalPages,
    feedbacks,
    feedPage,
    setFeedPage: handleFeedPageChange,
    feedLimit,
    feedTotal,
    feedTotalPages,
    feedbackStats,
    loading,
    searchTerm,
    selectedCategory,
    handleSearch,
    handleCategorySelect,
    refreshCustomers: () => fetchCustomers(custPage, searchTerm),
    refreshFeedbacks: () => fetchFeedbacks(feedPage, selectedCategory),
  };
};

export default useManageCustomers;
