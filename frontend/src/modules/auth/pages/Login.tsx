import React from 'react';
import { useLoginForm } from '../hooks/useLoginForm';
import { AuthHeroBanner } from '../components/AuthHeroBanner';
import { MfaVerificationView } from '../components/MfaVerificationView';
import { LoginFormView } from '../components/LoginFormView';

export const Login: React.FC = () => {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    errorMessage,
    mfaData,
    setMfaData,
    otpCode,
    setOtpCode,
    otpMode,
    setOtpMode,
    verifyingMfa,
    handleMfaSubmit,
    handleSendEmailOtp,
    triggerGoogleLogin,
  } = useLoginForm();

  return (
    <div className="-mt-16 lg:-mt-18 xl:-mt-20 w-full min-h-screen bg-white font-body flex flex-col lg:flex-row items-stretch">
      {/* LEFT VISUAL BANNER */}
      <AuthHeroBanner
        headline={
          <>
            YOUR NEXT <br />
            STREETWEAR <br />
            AWAITS!
          </>
        }
        description="Masuk untuk mengakses koleksi sneaker eksklusif, promo member spesial, dan status pesanan kamu secara real-time."
        kicker="Your journey starts here."
      />

      {/* RIGHT FORM PANEL */}
      <div className="flex-1 min-h-screen bg-white rounded-tl-3xl rounded-bl-3xl lg:rounded-tl-[2.5rem] lg:rounded-bl-[2.5rem] border-l border-gray-200 shadow-xl z-10 flex flex-col justify-center items-center py-12 lg:py-16 px-6 sm:px-10 md:px-16 lg:px-12 xl:px-20 pt-24 lg:pt-28">
        <div className="w-full max-w-md">
          {mfaData ? (
            <MfaVerificationView
              email={mfaData.email}
              otpCode={otpCode}
              otpMode={otpMode}
              verifyingMfa={verifyingMfa}
              errorMessage={errorMessage}
              onOtpCodeChange={setOtpCode}
              onOtpModeChange={setOtpMode}
              onSubmit={handleMfaSubmit}
              onSendEmailOtp={handleSendEmailOtp}
              onBackToLogin={() => {
                setMfaData(null);
                setOtpCode('');
              }}
            />
          ) : (
            <LoginFormView
              register={register}
              handleSubmit={handleSubmit}
              errors={errors}
              isSubmitting={isSubmitting}
              showPassword={showPassword}
              rememberMe={rememberMe}
              errorMessage={errorMessage}
              onToggleShowPassword={() => setShowPassword(!showPassword)}
              onRememberMeChange={setRememberMe}
              onForgotPassword={() => alert('Fitur reset password dapat diakses melalui admin support.')}
              onGoogleLogin={() => triggerGoogleLogin()}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
