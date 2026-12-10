import React, { useState } from 'react';
import Modal from '@/components/ui/modal';
import { MapPinPicker, type SelectedLocationData } from '@/components/shared';
import { AddAddressModalProps } from '@/types';
import { AddressMapModal } from './AddressMapModal';
import { AddressContactModal } from './AddressContactModal';
import { AddressLocationModal } from './AddressLocationModal';
import { isValidIndonesianPhone, isValidPostalCode } from '../../utils/profileValidation';

const useAddAddressModal = (
  form: any,
  setForm: React.Dispatch<React.SetStateAction<any>>,
  onSubmit: (e: React.FormEvent) => void
) => {
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleLocationSelected = (data: SelectedLocationData) => {
    setMapError(null);
    setForm((prev: any) => ({
      ...prev,
      latitude: data.latitude,
      longitude: data.longitude,
      street_address: data.street_address || prev.street_address,
      province: data.province || prev.province,
      city: data.city || prev.city,
      district: data.district || prev.district,
      postal_code: data.postal_code || prev.postal_code,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.latitude === null ||
      form.latitude === undefined ||
      form.longitude === null ||
      form.longitude === undefined
    ) {
      setMapError('Titik koordinat di peta wajib ditentukan sebelum menyimpan alamat.');
      setIsMapPickerOpen(true);
      return;
    }

    if (!isValidIndonesianPhone(form.phone)) {
      setFieldError('Nomor HP penerima harus berupa nomor Indonesia valid (contoh: 081234567890).');
      return;
    }

    if (!isValidPostalCode(form.postal_code)) {
      setFieldError('Kode pos wajib terdiri dari 5 digit angka.');
      return;
    }

    setMapError(null);
    setFieldError(null);
    onSubmit(e);
  };

  return {
    isMapPickerOpen,
    setIsMapPickerOpen,
    mapError,
    fieldError,
    handleLocationSelected,
    handleFormSubmit,
  };
};

export const AddAddressModal: React.FC<AddAddressModalProps & { isEditing?: boolean }> = ({
  isOpen,
  onClose,
  form,
  setForm,
  onSubmit,
  isEditing = false,
}) => {
  const {
    isMapPickerOpen,
    setIsMapPickerOpen,
    mapError,
    fieldError,
    handleLocationSelected,
    handleFormSubmit,
  } = useAddAddressModal(form, setForm, onSubmit);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={isEditing ? 'Edit Alamat Pengiriman' : 'Tambah Alamat Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5">
          {/* 1. Pinpoint Peta Leaflet */}
          <AddressMapModal
            latitude={form.latitude}
            longitude={form.longitude}
            mapError={mapError}
            onOpenMapPicker={() => setIsMapPickerOpen(true)}
          />

          {fieldError && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-label border border-rose-200">
              ⚠️ {fieldError}
            </div>
          )}

          {/* 2. Kontak & Penerima */}
          <AddressContactModal
            label={form.label}
            recipientName={form.recipient_name}
            phone={form.phone}
            onLabelChange={(val) => setForm({ ...form, label: val })}
            onRecipientNameChange={(val) => setForm({ ...form, recipient_name: val })}
            onPhoneChange={(val) => setForm({ ...form, phone: val })}
          />

          {/* 3. Detail Wilayah & Alamat */}
          <AddressLocationModal
            province={form.province}
            city={form.city}
            district={form.district}
            postalCode={form.postal_code}
            streetAddress={form.street_address}
            courierNotes={form.courier_notes}
            isDefault={form.is_default}
            onProvinceChange={(val) => setForm({ ...form, province: val })}
            onCityChange={(val) => setForm({ ...form, city: val })}
            onDistrictChange={(val) => setForm({ ...form, district: val })}
            onPostalCodeChange={(val) => setForm({ ...form, postal_code: val })}
            onStreetAddressChange={(val) => setForm({ ...form, street_address: val })}
            onCourierNotesChange={(val) => setForm({ ...form, courier_notes: val })}
            onIsDefaultChange={(checked) => setForm({ ...form, is_default: checked })}
          />

          <button
            type="submit"
            className="w-full py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold rounded-xl text-sm transition-colors mt-2 cursor-pointer shadow-xs"
          >
            {isEditing ? 'Simpan Perubahan Alamat' : 'Simpan Alamat'}
          </button>
        </form>
      </Modal>

      {/* Modal Peta Leaflet */}
      <MapPinPicker
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        initialLat={form.latitude}
        initialLng={form.longitude}
        onSelectLocation={handleLocationSelected}
      />
    </>
  );
};

export default AddAddressModal;
