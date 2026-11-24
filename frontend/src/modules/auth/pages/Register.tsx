import React from 'react';
import { useRegisterForm } from '../hooks/useRegisterForm';
import { AuthHeroBanner } from '../components/AuthHeroBanner';
import { RegisterFormView } from '../components/RegisterFormView';

export const Register: React.FC = () => {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    showPassword,
    setShowPassword,
    errorMessage,
  } = useRegisterForm();

  return (
    <div className="-mt-16 lg:-mt-18 xl:-mt-20 w-full min-h-screen bg-white font-body flex flex-col lg:flex-row items-stretch">
      {/* LEFT VISUAL BANNER */}
      <AuthHeroBanner
        headline={
          <>
            JOIN THE <br />
            NEXA DROP <br />
            COMMUNITY!
          </>
        }
        description="Daftar sekarang untuk mendapatkan akses prioritas rilisan sneaker terbatas, diskon member spesial, dan poin reward belanja."
        kicker="Start your journey today."
      />

      {/* RIGHT FORM PANEL */}
      <div className="flex-1 min-h-screen bg-white rounded-tl-3xl rounded-bl-3xl lg:rounded-tl-[2.5rem] lg:rounded-bl-[2.5rem] border-l border-gray-200 shadow-xl z-10 flex flex-col justify-center items-center py-12 lg:py-16 px-6 sm:px-10 md:px-16 lg:px-12 xl:px-20 pt-24 lg:pt-28">
        <RegisterFormView
          register={register}
          handleSubmit={handleSubmit}
          errors={errors}
          isSubmitting={isSubmitting}
          showPassword={showPassword}
          errorMessage={errorMessage}
          onToggleShowPassword={() => setShowPassword(!showPassword)}
        />
      </div>
    </div>
  );
};

export default Register;
