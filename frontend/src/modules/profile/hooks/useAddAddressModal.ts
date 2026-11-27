import { useState } from 'react';
import { SelectedLocationData } from '../../../shared/components/MapPinPicker';
import { isValidIndonesianPhone, isValidPostalCode } from '../utils/profileValidation';

export const useAddAddressModal = (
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
      city: data.city || prev.city,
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
    setFieldError,
    handleLocationSelected,
    handleFormSubmit,
  };
};

export default useAddAddressModal;
