import React from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useSecurityPage } from '../hooks/useSecurityPage';
import {
  ChangePasswordForm,
  TwoFactorCard,
  SessionsCard,
  DataPrivacyCard,
  Setup2FaModal,
  Disable2FaModal,
  DeleteAccountModal,
} from '../components/security';

export const SecurityPage: React.FC = () => {
  const {
    currentUser,
    passwordForm,
    setPasswordForm,
    passwordSaving,
    passwordSuccess,
    handleChangePassword,
    sessionsInfo,
    loggingOutAll,
    handleLogoutAllSessions,
    exportingData,
    handleExportData,
    twoFactorEnabled,
    is2FaModalOpen,
    setIs2FaModalOpen,
    isDisableModalOpen,
    setIsDisableModalOpen,
    qrData,
    verificationCode,
    setVerificationCode,
    disableCode,
    setDisableCode,
    loading2Fa,
    error2Fa,
    copiedKey,
    handleStart2FaSetup,
    handleConfirm2FaVerify,
    handleConfirm2FaDisable,
    copyManualKey,
    isDeleteAccountOpen,
    setIsDeleteAccountOpen,
    deletingAccount,
    deleteAccountError,
    handleConfirmDeleteAccount,
  } = useSecurityPage();

  return (
    <div className="space-y-8">
      {/* 1. Header & Status Banner */}
      <div className="space-y-4">
        <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
            <ShieldCheck size={28} className="stroke-[1.8]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
              Security & Password
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Lindungi akun Anda dengan kata sandi kuat, 2FA, manajemen sesi, dan kontrol privasi data
            </p>
          </div>
        </div>

        {passwordSuccess && (
          <div className="flex items-center gap-2 p-3.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-label font-bold">
            <CheckCircle2 size={16} />
            <span>Kata sandi Anda berhasil diperbarui!</span>
          </div>
        )}
      </div>

      {/* 2. Ubah Kata Sandi */}
      <div>
        <h2 className="text-sm font-bold font-headline text-gray-900 mb-1">
          Ubah Kata Sandi
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          Pastikan kata sandi Anda unik dan tidak digunakan di platform lain
        </p>
        <ChangePasswordForm
          passwordForm={passwordForm}
          passwordSaving={passwordSaving}
          onPasswordFormChange={(field, val) =>
            setPasswordForm((prev) => ({ ...prev, [field]: val }))
          }
          onChangePassword={handleChangePassword}
        />
      </div>

      {/* 3. Two-Factor Authentication (2FA) */}
      <TwoFactorCard
        twoFactorEnabled={twoFactorEnabled}
        loading2Fa={loading2Fa}
        onStart2FaSetup={handleStart2FaSetup}
        onOpenDisable2Fa={() => setIsDisableModalOpen(true)}
      />

      {/* 4. Sesi Aktif */}
      <SessionsCard
        sessionsInfo={sessionsInfo}
        loggingOutAll={loggingOutAll}
        onLogoutAllSessions={handleLogoutAllSessions}
      />

      {/* 5. Kontrol Privasi & Hapus Akun */}
      <DataPrivacyCard
        exportingData={exportingData}
        onExportData={handleExportData}
        onOpenDeleteAccountModal={() => setIsDeleteAccountOpen(true)}
      />

      {/* Modal Setup 2FA */}
      <Setup2FaModal
        isOpen={is2FaModalOpen}
        onClose={() => setIs2FaModalOpen(false)}
        qrData={qrData}
        verificationCode={verificationCode}
        onVerificationCodeChange={setVerificationCode}
        loading2Fa={loading2Fa}
        error2Fa={error2Fa}
        copiedKey={copiedKey}
        onCopyKey={copyManualKey}
        onSubmit={handleConfirm2FaVerify}
      />

      {/* Modal Disable 2FA */}
      <Disable2FaModal
        isOpen={isDisableModalOpen}
        onClose={() => setIsDisableModalOpen(false)}
        disableCode={disableCode}
        onDisableCodeChange={setDisableCode}
        loading2Fa={loading2Fa}
        error2Fa={error2Fa}
        onSubmit={handleConfirm2FaDisable}
      />

      {/* Modal Hapus Akun */}
      <DeleteAccountModal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        hasPassword={Boolean((currentUser as any)?.has_password ?? true)}
        loading={deletingAccount}
        error={deleteAccountError}
        onConfirm={handleConfirmDeleteAccount}
      />
    </div>
  );
};

export default SecurityPage;
