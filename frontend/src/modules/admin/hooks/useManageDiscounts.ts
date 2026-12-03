import { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_NEW_VOUCHER_FORM, VoucherItem } from '../constants';
import {
  adminCreateVoucher,
  adminUpdateVoucher,
  adminDeleteVoucher,
  adminGetVouchers,
  adminToggleVoucher,
  adminGetCustomers,
} from '../services/adminApi';
import { useToast } from '../../../shared/components/Toast';
import { CustomerItem } from '../../../types';

export const useManageDiscounts = () => {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [activeMainTab, setActiveMainTab] = useState<'vouchers' | 'rewards'>('vouchers');

  // Vouchers state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVoucherId, setEditingVoucherId] = useState<number | null>(null);
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [totalVouchers, setTotalVouchers] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [voucherForm, setVoucherForm] = useState(INITIAL_NEW_VOUCHER_FORM);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'Semua' | 'Aktif' | 'Nonaktif'>('Semua');

  // Rewards (Customers) state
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

  const loadVouchers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminGetVouchers({ page, limit, search: searchTerm.trim() || undefined });
      setVouchers(data.vouchers);
      setTotalVouchers(data.total);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      const status = err?.response?.status;
      const serverMsg = err?.response?.data?.message;
      if (status === 404) {
        setError(
          'Endpoint API voucher (/api/admin/vouchers) belum aktif di server (404). Silakan restart server backend terlebih dahulu.'
        );
      } else {
        const detail = serverMsg || err?.message || 'Periksa koneksi backend/PostgreSQL';
        setError(
          `Gagal memuat daftar voucher dari database${status ? ` (HTTP ${status})` : ''}: ${detail}`
        );
      }
      setVouchers([]);
      setTotalVouchers(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm]);

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  const fetchCustomerList = useCallback(async (targetPage = custPage, search = custSearch) => {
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
  }, [custPage, custLimit, custSearch]);

  useEffect(() => {
    if (activeMainTab === 'rewards') {
      fetchCustomerList(custPage, custSearch);
    }
  }, [activeMainTab, custPage, custSearch, fetchCustomerList]);

  const toggleStatus = async (id: number) => {
    try {
      const updated = await adminToggleVoucher(id);
      setVouchers((prev) => prev.map((v) => (v.id === id ? updated : v)));
      toastRef.current.success(
        `Voucher ${updated.code} ${updated.active ? 'diaktifkan' : 'dinonaktifkan'}`
      );
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal memperbarui status voucher');
    }
  };

  const handleOpenCreate = () => {
    setEditingVoucherId(null);
    setVoucherForm(INITIAL_NEW_VOUCHER_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v: VoucherItem) => {
    setEditingVoucherId(v.id);
    setVoucherForm({
      code: v.code,
      desc: v.desc || '',
      type: v.type || 'Persentase (%)',
      discount: v.discount || '',
      quota: v.quota !== null && v.quota !== undefined ? String(v.quota) : '',
      period: v.period || 'Always On',
    });
    setIsModalOpen(true);
  };

  const handleSubmitVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voucherForm.code.trim()) return;
    try {
      setSubmitting(true);
      if (editingVoucherId) {
        const updated = await adminUpdateVoucher(editingVoucherId, {
          code: voucherForm.code,
          desc: voucherForm.desc,
          type: voucherForm.type,
          discount: voucherForm.discount,
          quota: voucherForm.quota,
          period: voucherForm.period,
        });
        setVouchers((prev) => prev.map((v) => (v.id === editingVoucherId ? updated : v)));
        setIsModalOpen(false);
        setEditingVoucherId(null);
        setVoucherForm(INITIAL_NEW_VOUCHER_FORM);
        toastRef.current.success(`Voucher ${updated.code} berhasil diperbarui`);
      } else {
        const created = await adminCreateVoucher({
          code: voucherForm.code,
          desc: voucherForm.desc,
          type: voucherForm.type,
          discount: voucherForm.discount,
          quota: voucherForm.quota,
          period: voucherForm.period,
        });
        setVouchers((prev) => [created, ...prev]);
        setTotalVouchers((prev) => prev + 1);
        setIsModalOpen(false);
        setVoucherForm(INITIAL_NEW_VOUCHER_FORM);
        toastRef.current.success(`Voucher ${created.code} berhasil disimpan ke database`);
      }
    } catch (err: any) {
      toastRef.current.error(
        err?.response?.data?.message ||
          (editingVoucherId ? 'Gagal memperbarui voucher' : 'Gagal membuat voucher baru')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVoucher = async (id: number, code: string) => {
    if (!window.confirm(`Hapus voucher ${code} secara permanen?`)) return;
    try {
      await adminDeleteVoucher(id);
      setVouchers((prev) => prev.filter((v) => v.id !== id));
      setTotalVouchers((prev) => Math.max(0, prev - 1));
      toastRef.current.success(`Voucher ${code} berhasil dihapus`);
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal menghapus voucher');
    }
  };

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
      toastRef.current.error('Kode voucher wajib diisi.');
      return;
    }
    if (rewardDiscountAmount <= 0) {
      toastRef.current.error('Nominal potongan harus lebih dari Rp 0.');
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

      toastRef.current.success(
        `Voucher eksklusif ${rewardCode.toUpperCase()} berhasil dikirimkan ke akun ${selectedCustomer.name}!`
      );
      setRewardModalOpen(false);
      loadVouchers();
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal mendistribusikan voucher hadiah');
    } finally {
      setSubmittingReward(false);
    }
  };

  const displayedVouchers = vouchers.filter((v) => {
    if (filterStatus === 'Aktif') return v.active;
    if (filterStatus === 'Nonaktif') return !v.active;
    return true;
  });

  return {
    activeMainTab,
    setActiveMainTab,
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
    newVoucher: voucherForm,
    setNewVoucher: setVoucherForm,
    voucherForm,
    setVoucherForm,
    toggleStatus,
    handleOpenCreate,
    handleOpenEdit,
    handleSubmitVoucher,
    handleAddVoucher: handleSubmitVoucher,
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
  };
};

export default useManageDiscounts;
