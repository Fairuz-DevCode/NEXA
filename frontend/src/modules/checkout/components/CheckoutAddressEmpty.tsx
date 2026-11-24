import React from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { Button } from '../../../shared';

interface CheckoutAddressEmptyProps {
  onOpenAddModal: () => void;
}

export const CheckoutAddressEmpty: React.FC<CheckoutAddressEmptyProps> = ({ onOpenAddModal }) => {
  return (
    <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200">
      <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
      <h3 className="text-sm font-bold text-gray-900 mb-1">Belum Ada Alamat Pengiriman</h3>
      <p className="text-xs text-gray-500 max-w-sm mx-auto mb-5">
        Anda belum memiliki alamat pengiriman tersimpan di akun. Tambahkan alamat pertama sekarang.
      </p>
      <Button
        type="button"
        variant="primary"
        size="sm"
        onClick={onOpenAddModal}
        icon={Plus}
      >
        Tambah Alamat Sekarang
      </Button>
    </div>
  );
};

export default CheckoutAddressEmpty;
