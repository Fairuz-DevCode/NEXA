import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Address } from '../../../types';
import { useAuth } from '../../auth';
import { getAddresses, createAddress } from '../services/checkoutApi';

export const useCheckoutAddressSelect = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | number | null>(null);

  // Modal Add Address State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newAddrForm, setNewAddrForm] = useState<{
    label: string;
    recipient_name?: string;
    phone: string;
    street_address: string;
    district?: string;
    city: string;
    province?: string;
    country: string;
    postal_code: string;
    courier_notes?: string;
    is_default?: boolean;
    latitude?: number | null;
    longitude?: number | null;
  }>({
    label: 'Rumah',
    recipient_name: currentUser?.name || '',
    phone: currentUser?.phone || '',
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
  });

  const defaultProfileAddressId = localStorage.getItem('nexa_default_address_id');

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const data = await getAddresses();
      setAddresses(data || []);

      // Tentukan alamat yang terpilih saat ini
      const activeCheckoutId = localStorage.getItem('nexa_checkout_address_id');
      const dbDefault = data?.find((a) => Boolean(a.is_default));
      if (activeCheckoutId && data?.some((a) => String(a.id) === String(activeCheckoutId))) {
        setSelectedId(activeCheckoutId);
      } else if (dbDefault?.id) {
        setSelectedId(dbDefault.id);
      } else if (
        defaultProfileAddressId &&
        data?.some((a) => String(a.id) === String(defaultProfileAddressId))
      ) {
        setSelectedId(defaultProfileAddressId);
      } else if (data && data.length > 0 && data[0].id) {
        setSelectedId(data[0].id);
      }
    } catch {
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleConfirmSelection = (idToConfirm?: string | number) => {
    const finalId = idToConfirm || selectedId;
    if (!finalId) {
      alert('Pilih alamat pengiriman terlebih dahulu.');
      return;
    }
    localStorage.setItem('nexa_checkout_address_id', String(finalId));
    navigate('/checkout');
  };

  const handleAddNewAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createAddress(newAddrForm);
      setIsAddModalOpen(false);
      // Reset form
      setNewAddrForm({
        label: 'Rumah',
        recipient_name: currentUser?.name || '',
        phone: currentUser?.phone || '',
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
      });
      // Refresh and auto-select newly added address
      await fetchAddresses();
      if (created?.id) {
        setSelectedId(created.id);
        localStorage.setItem('nexa_checkout_address_id', String(created.id));
      }
    } catch (err: any) {
      alert('Gagal menambah alamat: ' + (err.response?.data?.message || err.message));
    }
  };

  const selectedAddressObj = addresses.find((a) => String(a.id) === String(selectedId)) || null;

  return {
    addresses,
    loading,
    selectedId,
    setSelectedId,
    selectedAddressObj,
    defaultProfileAddressId,
    currentUser,
    isAddModalOpen,
    setIsAddModalOpen,
    newAddrForm,
    setNewAddrForm,
    handleConfirmSelection,
    handleAddNewAddressSubmit,
  };
};

export default useCheckoutAddressSelect;
