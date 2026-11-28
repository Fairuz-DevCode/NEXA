import React from 'react';
import { MapPin, Plus, Loader2 } from 'lucide-react';
import { useAddressesPage } from '../hooks/useAddressesPage';
import ConfirmModal from '../../../shared/components/ConfirmModal';
import {
  AddressCard,
  AddAddressModal,
  AddressesEmptyState,
} from '../components/addresses';

export const AddressesPage: React.FC = () => {
  const {
    addresses,
    loadingAddresses,
    defaultAddressId,
    isAddModalOpen,
    setIsAddModalOpen,
    newAddr,
    setNewAddr,
    editingAddressId,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleAddAddress,
    handleSetDefaultAddress,
    handleDeleteAddress,
    deletingAddressId,
    isDeletingAddress,
    closeDeleteAddressModal,
    executeDeleteAddress,
  } = useAddressesPage();

  return (
    <div className="space-y-6">
      {/* Address Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
            <MapPin size={28} className="stroke-[1.8]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
              Addresses
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Kelola alamat pengiriman pesanan produk streetwear Anda
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAddAddress}
          className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-label font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
        >
          <Plus size={14} />
          <span>Add New Address</span>
        </button>
      </div>

      {loadingAddresses ? (
        <div className="py-12 flex justify-center items-center">
          <Loader2 size={24} className="animate-spin text-gray-400" />
        </div>
      ) : addresses.length === 0 ? (
        <AddressesEmptyState onAddAddress={handleOpenAddAddress} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr: any) => (
            <AddressCard
              key={addr.id}
              address={addr}
              isDefault={
                Boolean(addr.is_default) ||
                String(addr.id) === String(defaultAddressId)
              }
              onSetDefault={() => handleSetDefaultAddress(addr.id!)}
              onEdit={() => handleOpenEditAddress(addr)}
              onDelete={() => handleDeleteAddress(addr.id!)}
            />
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit Alamat */}
      <AddAddressModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        form={newAddr}
        setForm={setNewAddr}
        onSubmit={handleAddAddress}
        isEditing={Boolean(editingAddressId)}
      />

      {/* Modal Konfirmasi Hapus Alamat */}
      <ConfirmModal
        isOpen={!!deletingAddressId}
        onClose={closeDeleteAddressModal}
        onConfirm={executeDeleteAddress}
        loading={isDeletingAddress}
        variant="danger"
        title="Hapus Alamat Ini?"
        message={<p>Apakah Anda yakin ingin menghapus alamat pengiriman ini dari daftar Anda?</p>}
        subMessage="Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus Alamat"
        cancelText="Batal"
      />
    </div>
  );
};

export default AddressesPage;
