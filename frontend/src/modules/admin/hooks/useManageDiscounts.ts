import { useState } from 'react';
import { INITIAL_VOUCHERS, INITIAL_NEW_VOUCHER_FORM } from '../constants';

export const useManageDiscounts = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vouchers, setVouchers] = useState(INITIAL_VOUCHERS);
  const [newVoucher, setNewVoucher] = useState(INITIAL_NEW_VOUCHER_FORM);

  const toggleStatus = (id: number) => {
    setVouchers((prev) => prev.map((v) => (v.id === id ? { ...v, active: !v.active } : v)));
  };

  const handleAddVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVoucher.code) return;
    setVouchers((prev) => [
      ...prev,
      {
        id: Date.now(),
        code: newVoucher.code.toUpperCase(),
        desc: newVoucher.desc || 'Promo Diskon Spesial',
        type: newVoucher.type,
        discount: newVoucher.discount || '15%',
        used: `0 / ${newVoucher.quota}`,
        progress: 0,
        period: '1 Okt – 31 Okt 2026',
        active: true,
      },
    ]);
    setIsModalOpen(false);
    setNewVoucher({ code: '', desc: '', type: 'Persentase (%)', discount: '', quota: '100' });
  };

  return {
    isModalOpen,
    setIsModalOpen,
    vouchers,
    newVoucher,
    setNewVoucher,
    toggleStatus,
    handleAddVoucher,
  };
};
