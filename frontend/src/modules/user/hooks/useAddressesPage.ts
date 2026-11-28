import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { Address, AddressFormData } from '../../../types';
import {
  getAddresses,
  createAddress,
  updateAddress,
  setDefaultAddressApi,
  deleteAddress,
} from '../services/userApi';
import { normalizeIndonesianPhone } from '../utils/profileValidation';

const EMPTY_ADDRESS_FORM: AddressFormData = {
  label: '',
  recipient_name: '',
  phone: '',
  street_address: '',
  district: '',
  city: '',
  province: '',
  country: 'Indonesia',
  postal_code: '',
  courier_notes: '',
  is_default: false,
  latitude: null,
  longitude: null,
};

export const useAddressesPage = () => {
  const { currentUser } = useAuth();
  const toast = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [defaultAddressId, setDefaultAddressId] = useState<string | number | null>(() => {
    return localStorage.getItem('nexa_default_address_id');
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | number | null>(null);
  const [newAddr, setNewAddr] = useState<AddressFormData>(EMPTY_ADDRESS_FORM);

  const [deletingAddressId, setDeletingAddressId] = useState<number | string | null>(null);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);

  const loadAddresses = useCallback(() => {
    setLoadingAddresses(true);
    getAddresses()
      .then((data) => {
        const list = data || [];
        setAddresses(list);
        const dbDefault = list.find((a) => a.is_default);
        if (dbDefault?.id) {
          localStorage.setItem('nexa_default_address_id', String(dbDefault.id));
          setDefaultAddressId(dbDefault.id);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingAddresses(false));
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleSetDefaultAddress = async (id: number | string) => {
    try {
      await setDefaultAddressApi(id);
      localStorage.setItem('nexa_default_address_id', String(id));
      setDefaultAddressId(id);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, is_default: String(a.id) === String(id) }))
      );
      toast.success('Alamat utama berhasil diperbarui');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal mengatur alamat utama');
    }
  };

  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setNewAddr({
      ...EMPTY_ADDRESS_FORM,
      recipient_name: currentUser?.name || '',
      phone: currentUser?.phone ? normalizeIndonesianPhone(currentUser.phone) : '',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id ?? null);
    setNewAddr({
      label: addr.label || '',
      recipient_name: addr.recipient_name || currentUser?.name || '',
      phone: addr.phone || '',
      street_address: addr.street_address || '',
      district: addr.district || '',
      city: addr.city || '',
      province: addr.province || '',
      country: addr.country || 'Indonesia',
      postal_code: addr.postal_code || '',
      courier_notes: addr.courier_notes || '',
      is_default: Boolean(addr.is_default || String(addr.id) === String(defaultAddressId)),
      latitude: addr.latitude ?? null,
      longitude: addr.longitude ?? null,
    });
    setIsAddModalOpen(true);
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...newAddr,
        phone: normalizeIndonesianPhone(newAddr.phone),
      };

      if (editingAddressId) {
        const updated = await updateAddress(editingAddressId, payload);
        if (updated?.is_default && updated.id) {
          localStorage.setItem('nexa_default_address_id', String(updated.id));
          setDefaultAddressId(updated.id);
        }
        toast.success('Alamat berhasil diperbarui');
      } else {
        const created = await createAddress(payload);
        if (created?.id && (created.is_default || !defaultAddressId)) {
          localStorage.setItem('nexa_default_address_id', String(created.id));
          setDefaultAddressId(created.id);
        }
        toast.success('Alamat baru berhasil ditambahkan');
      }

      setIsAddModalOpen(false);
      setEditingAddressId(null);
      setNewAddr(EMPTY_ADDRESS_FORM);
      loadAddresses();
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      const detail = errors ? Object.values(errors).flat().join(', ') : '';
      toast.error(detail || err.response?.data?.message || 'Gagal menyimpan alamat');
    }
  };

  const handleDeleteAddress = (id: number | string) => {
    setDeletingAddressId(id);
  };

  const closeDeleteAddressModal = () => {
    if (isDeletingAddress) return;
    setDeletingAddressId(null);
  };

  const executeDeleteAddress = async () => {
    if (!deletingAddressId) return;
    try {
      setIsDeletingAddress(true);
      await deleteAddress(deletingAddressId);
      if (String(defaultAddressId) === String(deletingAddressId)) {
        localStorage.removeItem('nexa_default_address_id');
        setDefaultAddressId(null);
      }
      loadAddresses();
      toast.success('Alamat berhasil dihapus');
      setDeletingAddressId(null);
    } catch (err: any) {
      toast.error('Gagal menghapus alamat: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsDeletingAddress(false);
    }
  };

  return {
    addresses,
    loadingAddresses,
    defaultAddressId,
    handleSetDefaultAddress,
    isAddModalOpen,
    setIsAddModalOpen,
    newAddr,
    setNewAddr,
    editingAddressId,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleAddAddress,
    deletingAddressId,
    isDeletingAddress,
    handleDeleteAddress,
    closeDeleteAddressModal,
    executeDeleteAddress,
  };
};

export default useAddressesPage;
