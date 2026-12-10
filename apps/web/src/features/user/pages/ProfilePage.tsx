import React from 'react';
import { Loader2 } from 'lucide-react';
import { useProfilePage } from '../hooks/useProfilePage';
import { PersonalInfoSection } from '../components/PersonalInfoSection';

export const ProfilePage: React.FC = () => {
  const {
    currentUser,
    profileForm,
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
    handleSaveProfile,
  } = useProfilePage();

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="pb-6 border-b border-gray-100">
        <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
          Personal Information
        </h1>
        <p className="text-xs text-gray-400 mt-1 leading-relaxed max-w-xl">
          Perbarui rincian akun, preferensi ukuran streetwear, dan informasi kontak pribadi Anda untuk kemudahan verifikasi dan pengiriman pesanan.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6 pt-2">
        {/* 2. Informasi Pribadi & Preferensi Gaya */}
        <PersonalInfoSection
          firstName={firstName}
          lastName={lastName}
          displayEmail={currentUser?.email || ''}
          phone={profileForm?.phone || ''}
          phoneError={phoneError}
          birthDate={birthDate}
          gender={gender}
          onFirstNameChange={handleFirstNameChange}
          onLastNameChange={handleLastNameChange}
          onPhoneChange={handlePhoneChange}
          onBirthDateChange={setBirthDate}
          onGenderChange={setGender}
          preferredShoeSize={preferredShoeSize}
          preferredClothingSize={preferredClothingSize}
          preferredStyle={preferredStyle}
          onPreferredShoeSizeChange={setPreferredShoeSize}
          onPreferredClothingSizeChange={setPreferredClothingSize}
          onPreferredStyleChange={setPreferredStyle}
        />

        {/* 3. Tombol Simpan & Batal */}
        <div className="flex items-center gap-3 pt-3">
          <button
            type="submit"
            disabled={profileSaving}
            className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-label font-bold text-xs rounded-xl transition shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {profileSaving ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-label font-bold text-xs rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
