import { useState, useCallback, useRef } from 'react';
import {
  adminGetStoreAddress,
  adminCreateStoreBranch,
  adminUpdateStoreBranch,
  adminUpdateStoreAddress,
  adminToggleStoreBranch,
  adminDeleteStoreBranch,
  adminSetPrimaryStoreBranch,
} from '../services/adminApi';
import { useToast } from '../../../shared/components/Toast';
import { StoreAddressData, BranchFilter } from '../../../types';

const EMPTY_BRANCH_FORM: StoreAddressData = {
  store_name: '',
  contact_name: '',
  contact_phone: '',
  street_address: '',
  district: '',
  city: '',
  province: '',
  postal_code: '',
  country: 'Indonesia',
  latitude: null,
  longitude: null,
  is_primary: false,
  is_active: true,
};

export const useStoreBranches = () => {
  const toast = useToast();
  const toastRef = useRef(toast);
  toastRef.current = toast;

  const [branches, setBranches] = useState<StoreAddressData[]>([]);
  const [storeConfigured, setStoreConfigured] = useState(false);
  const [branchSearchTerm, setBranchSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState<BranchFilter>('Semua');
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchSaving, setBranchSaving] = useState(false);
  const [branchFormError, setBranchFormError] = useState<string | null>(null);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isBranchMapOpen, setIsBranchMapOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState<number | null>(null);
  const [branchForm, setBranchForm] = useState<StoreAddressData>(EMPTY_BRANCH_FORM);

  const syncBranches = (res: any) => {
    setBranches(res.addresses || (res.address ? [res.address] : []));
    setStoreConfigured(Boolean(res.is_configured));
  };

  const loadBranches = useCallback(async () => {
    try {
      setBranchLoading(true);
      const res = await adminGetStoreAddress();
      syncBranches(res);
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal memuat daftar cabang toko');
    } finally {
      setBranchLoading(false);
    }
  }, []);

  const handleOpenBranchCreate = (defaultContactName = '', defaultContactPhone = '') => {
    setBranchFormError(null);
    setEditingBranchId(null);
    setBranchForm({
      ...EMPTY_BRANCH_FORM,
      contact_name: defaultContactName,
      contact_phone: defaultContactPhone,
      is_primary: branches.length === 0,
    });
    setIsBranchModalOpen(true);
  };

  const handleOpenBranchEdit = (branch: StoreAddressData) => {
    setBranchFormError(null);
    setEditingBranchId(branch.id || null);
    setBranchForm({ ...EMPTY_BRANCH_FORM, ...branch, district: branch.district || '' });
    setIsBranchModalOpen(true);
  };

  const handleBranchMapSelect = (data: {
    latitude: number;
    longitude: number;
    street_address?: string;
    city?: string;
    postal_code?: string;
  }) => {
    setBranchForm((prev) => ({
      ...prev,
      latitude: data.latitude,
      longitude: data.longitude,
      street_address: data.street_address || prev.street_address,
      city: data.city || prev.city,
      postal_code: data.postal_code || prev.postal_code,
    }));
    setIsBranchMapOpen(false);
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBranchSaving(true);
      setBranchFormError(null);
      let res;
      try {
        res = editingBranchId
          ? await adminUpdateStoreBranch(editingBranchId, branchForm)
          : await adminCreateStoreBranch(branchForm);
      } catch (apiErr: any) {
        if (
          apiErr?.response?.status === 404 &&
          ((!editingBranchId && branches.length === 0) || (editingBranchId !== null && branches.length <= 1))
        ) {
          res = await adminUpdateStoreAddress(branchForm);
        } else {
          throw apiErr;
        }
      }
      syncBranches(res);
      setIsBranchModalOpen(false);
      toastRef.current.success(
        editingBranchId ? 'Data cabang toko berhasil diperbarui' : 'Cabang toko baru berhasil ditambahkan'
      );
    } catch (err: any) {
      const status = err?.response?.status;
      const msg =
        status === 404
          ? 'Endpoint multi-cabang (/api/admin/store-addresses) belum aktif di container backend (404).'
          : err?.response?.data?.message || err?.message || 'Gagal menyimpan cabang toko';
      setBranchFormError(msg);
      toastRef.current.error(msg);
    } finally {
      setBranchSaving(false);
    }
  };

  const handleSetPrimaryBranch = async (id: number) => {
    try {
      syncBranches(await adminSetPrimaryStoreBranch(id));
      toastRef.current.success('Cabang utama berhasil diperbarui');
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal mengubah cabang utama');
    }
  };

  const handleToggleBranch = async (id: number) => {
    try {
      syncBranches(await adminToggleStoreBranch(id));
      toastRef.current.success('Status keaktifan cabang diperbarui');
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal mengubah status cabang');
    }
  };

  const handleDeleteBranch = async (id: number, name: string) => {
    if (!window.confirm(`Hapus cabang "${name}" secara permanen?`)) return;
    try {
      syncBranches(await adminDeleteStoreBranch(id));
      toastRef.current.success(`Cabang "${name}" dihapus`);
    } catch (err: any) {
      toastRef.current.error(err?.response?.data?.message || 'Gagal menghapus cabang toko');
    }
  };

  return {
    branches,
    storeConfigured,
    branchSearchTerm,
    setBranchSearchTerm,
    branchFilter,
    setBranchFilter,
    branchLoading,
    branchSaving,
    branchFormError,
    isBranchModalOpen,
    setIsBranchModalOpen,
    isBranchMapOpen,
    setIsBranchMapOpen,
    editingBranchId,
    branchForm,
    setBranchForm,
    loadBranches,
    handleOpenBranchCreate,
    handleOpenBranchEdit,
    handleBranchMapSelect,
    handleSaveBranch,
    handleSetPrimaryBranch,
    handleToggleBranch,
    handleDeleteBranch,
  };
};
