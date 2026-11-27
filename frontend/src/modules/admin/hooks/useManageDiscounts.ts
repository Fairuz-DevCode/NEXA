import { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_NEW_VOUCHER_FORM, VoucherItem } from '../constants';
import {
  adminCreateVoucher,
  adminUpdateVoucher,
  adminDeleteVoucher,
  adminGetVouchers,
  adminToggleVoucher,
} from '../services/adminApi';
import { useToast } from '../../../shared/components/Toast';

export const useManageDiscounts = () => {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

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

  const displayedVouchers = vouchers.filter((v) => {
    if (filterStatus === 'Aktif') return v.active;
    if (filterStatus === 'Nonaktif') return !v.active;
    return true;
  });

  return {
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
  };
};
