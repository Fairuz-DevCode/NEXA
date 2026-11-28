import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../auth';
import { useToast } from '../../../shared/components/Toast';
import { updateUserProfile } from '../services/userApi';
import {
  isValidIndonesianPhone,
  normalizeIndonesianPhone,
  stripIndonesianPhonePrefix,
} from '../utils/profileValidation';

export const useProfilePage = () => {
  const { currentUser, syncUser } = useAuth();
  const toast = useToast();

  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || currentUser?.username || '',
    phone: stripIndonesianPhonePrefix(currentUser?.phone || ''),
  });
  const [phoneError, setPhoneError] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>(
    (currentUser?.gender as 'male' | 'female') || 'male'
  );
  const [birthDate, setBirthDate] = useState(currentUser?.birth_date || '1998-05-14');
  const [preferredShoeSize, setPreferredShoeSize] = useState(currentUser?.preferred_shoe_size || '');
  const [preferredClothingSize, setPreferredClothingSize] = useState(
    currentUser?.preferred_clothing_size || ''
  );
  const [preferredStyle, setPreferredStyle] = useState(currentUser?.preferred_style || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Parse First and Last Name
  const fullName = profileForm?.name || currentUser?.name || currentUser?.username || '';
  const nameParts = fullName.trim().split(' ');
  const [firstName, setFirstName] = useState(nameParts[0] || '');
  const [lastName, setLastName] = useState(nameParts.slice(1).join(' ') || '');

  const syncFormFromUser = useCallback((u: any) => {
    if (!u) return;
    setProfileForm({
      name: u.name || u.username || '',
      phone: stripIndonesianPhonePrefix(u.phone || ''),
    });
    if (u.gender === 'male' || u.gender === 'female') {
      setGender(u.gender);
    }
    if (u.birth_date) setBirthDate(u.birth_date);
    setPreferredShoeSize(u.preferred_shoe_size || '');
    setPreferredClothingSize(u.preferred_clothing_size || '');
    setPreferredStyle(u.preferred_style || '');
  }, []);

  useEffect(() => {
    if (currentUser) {
      syncFormFromUser(currentUser);
    }
  }, [currentUser, syncFormFromUser]);

  useEffect(() => {
    if (fullName) {
      const parts = fullName.trim().split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
    }
  }, [fullName]);

  const handleFirstNameChange = (val: string) => {
    setFirstName(val);
    setProfileForm((prev) => ({ ...prev, name: `${val} ${lastName}`.trim() }));
  };

  const handleLastNameChange = (val: string) => {
    setLastName(val);
    setProfileForm((prev) => ({ ...prev, name: `${firstName} ${val}`.trim() }));
  };

  const handlePhoneChange = (phone: string) => {
    setPhoneError('');
    setProfileForm((prev) => ({ ...prev, phone }));
  };

  const handleCancel = () => {
    setPhoneError('');
    setFirstName(nameParts[0] || '');
    setLastName(nameParts.slice(1).join(' ') || '');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');

    let normalizedPhone: string | undefined;
    if (profileForm.phone.trim()) {
      if (!isValidIndonesianPhone(profileForm.phone)) {
        setPhoneError('Format nomor HP tidak valid (contoh: 81234567890 atau 081234567890)');
        toast.error('Periksa kembali format nomor HP Anda');
        return;
      }
      normalizedPhone = normalizeIndonesianPhone(profileForm.phone);
    }

    try {
      setProfileSaving(true);
      const updatedUser = await updateUserProfile({
        name: profileForm.name.trim(),
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        gender,
        birth_date: birthDate,
        preferred_shoe_size: preferredShoeSize || null,
        preferred_clothing_size: preferredClothingSize || null,
        preferred_style: preferredStyle || null,
      });
      syncUser({ ...currentUser, ...updatedUser });
      setProfileSuccess(true);
      toast.success('Profil dan preferensi berhasil disimpan!');
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Gagal memperbarui profil';
      toast.error(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  return {
    currentUser,
    profileForm,
    setProfileForm,
    firstName,
    lastName,
    handleFirstNameChange,
    handleLastNameChange,
    handlePhoneChange,
    handleCancel,
    phoneError,
    setPhoneError,
    gender,
    setGender,
    birthDate,
    setBirthDate,
    preferredShoeSize,
    setPreferredShoeSize,
    preferredClothingSize,
    setPreferredClothingSize,
    preferredStyle,
    setPreferredStyle,
    profileSaving,
    profileSuccess,
    handleSaveProfile,
  };
};

export default useProfilePage;
