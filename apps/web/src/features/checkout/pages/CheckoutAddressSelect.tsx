import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Settings, Check } from 'lucide-react';
import LoadingSpinner from '@/systems/ui/LoadingSpinner';
import Button from '@/components/ui/button';
import { AddAddressModal } from '@/features/user';
import { Address } from '@/types';
import { useCheckoutAddressSelect } from '../hooks/useCheckoutAddressSelect';
import {
  CheckoutAddressEmpty,
  CheckoutAddressCard,
} from '../components';

// ── 1. Sub-Komponen: Header Pemilihan Alamat ──
interface AddressHeaderProps {
  showAddButton: boolean;
  onOpenAddModal: () => void;
  onBack: () => void;
}

const CheckoutAddressHeader: React.FC<AddressHeaderProps> = ({
  showAddButton,
  onOpenAddModal,
  onBack,
}) => (
  <>
    {/* Top Navigation & Breadcrumb */}
    <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-150">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold font-label text-gray-600 hover:text-black transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Checkout</span>
      </button>

      <Link
        to="/profile/addresses"
        className="inline-flex items-center gap-1.5 text-xs font-bold font-label text-gray-500 hover:text-black transition-colors"
      >
        <Settings className="w-3.5 h-3.5" />
        <span>Kelola di Profil</span>
      </Link>
    </div>

    {/* Page Title & Add Action */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-black font-headline text-gray-900 tracking-tight">
          Pilih Alamat Pengiriman
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Pilih salah satu alamat di bawah ini untuk digunakan pada pesanan checkout Anda.
        </p>
      </div>

      {showAddButton && (
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold font-label transition-colors shadow-xs cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus size={15} />
          <span>Tambah Alamat Baru</span>
        </button>
      )}
    </div>
  </>
);

// ── 2. Sub-Komponen: Floating Bottom Bar ──
interface AddressBottomBarProps {
  selectedAddress: Address | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const CheckoutAddressBottomBar: React.FC<AddressBottomBarProps> = ({
  selectedAddress,
  onConfirm,
  onCancel,
}) => (
  <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 py-3.5 px-4 sm:px-8 shadow-lg">
    <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
      <div className="flex-1 truncate">
        <span className="text-[11px] font-label font-bold text-gray-400 uppercase tracking-wider block">
          Alamat Terpilih:
        </span>
        <p className="text-xs font-bold font-headline text-gray-900 truncate">
          {selectedAddress ? (
            <>
              <span className="text-blue-600">[{selectedAddress.label || 'Rumah'}]</span>{' '}
              {selectedAddress.street_address}, {selectedAddress.city}
            </>
          ) : (
            'Pilih salah satu alamat di atas'
          )}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
        >
          Batal
        </Button>

        <Button
          type="button"
          variant="blue"
          size="sm"
          onClick={onConfirm}
          icon={Check}
        >
          Gunakan Alamat Ini
        </Button>
      </div>
    </div>
  </div>
);

// ── 3. Komponen Utama: Halaman CheckoutAddressSelect ──
export const CheckoutAddressSelect: React.FC = () => {
  const navigate = useNavigate();
  const {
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
  } = useCheckoutAddressSelect();

  if (loading) {
    return <LoadingSpinner text="Memuat daftar alamat..." />;
  }

  const recipientName = currentUser?.username || currentUser?.name || 'Penerima';

  return (
    <div className="mx-5 px-5 md:px-10 lg:px-15 xl:px-30 py-8 font-body min-h-[calc(100vh-80px)] flex flex-col justify-between">
      <div>
        <CheckoutAddressHeader
          showAddButton={addresses.length > 0}
          onOpenAddModal={() => setIsAddModalOpen(true)}
          onBack={() => navigate('/checkout')}
        />

        {addresses.length === 0 ? (
          <CheckoutAddressEmpty onOpenAddModal={() => setIsAddModalOpen(true)} />
        ) : (
          <div className="space-y-3.5 mb-24">
            {addresses.map((addr, index) => {
              const isSelected = String(addr.id) === String(selectedId);
              const isDefaultProfile =
                String(addr.id) === String(defaultProfileAddressId) ||
                (!defaultProfileAddressId && index === 0);

              return (
                <CheckoutAddressCard
                  key={addr.id}
                  address={addr}
                  isSelected={isSelected}
                  isDefaultProfile={isDefaultProfile}
                  recipientName={recipientName}
                  onSelect={setSelectedId}
                  onConfirm={handleConfirmSelection}
                />
              );
            })}
          </div>
        )}
      </div>

      {addresses.length > 0 && (
        <CheckoutAddressBottomBar
          selectedAddress={selectedAddressObj}
          onConfirm={() => handleConfirmSelection()}
          onCancel={() => navigate('/checkout')}
        />
      )}

      {/* Modal Tambah Alamat Baru */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        form={newAddrForm}
        setForm={setNewAddrForm}
        onSubmit={handleAddNewAddressSubmit}
      />
    </div>
  );
};

export default CheckoutAddressSelect;
