import React from 'react';
import { Ticket, Loader2 } from 'lucide-react';
import { useVouchersPage } from '../hooks/useVouchersPage';
import {
  MembershipPassCard,
  VoucherTicketCard,
  VoucherUsageHistory,
} from '../components/vouchers';

export const VouchersPage: React.FC = () => {
  const {
    vouchersData,
    loadingVouchers,
    loyaltyPoints,
    vouchersList,
    historyList,
    copy,
    isCopied,
  } = useVouchersPage();

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div className="pb-6 border-b border-gray-100">
        <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
          Vouchers, Points & Promo
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Pantau poin member NEXA, kupon aktif yang dapat digunakan, dan riwayat pemakaian promo
        </p>
      </div>

      {loadingVouchers && !vouchersData ? (
        <div className="py-16 flex flex-col justify-center items-center gap-2">
          <Loader2 size={28} className="animate-spin text-sky-600" />
          <span className="text-xs text-gray-400 font-label">Memuat data voucher & poin...</span>
        </div>
      ) : (
        <>
          {/* 2. Kartu Membership Pass Digital */}
          <MembershipPassCard loyaltyPoints={loyaltyPoints} />

          {/* 3. Daftar Kupon & Promo Aktif */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm sm:text-base font-bold font-headline text-gray-900">
                  Kupon Belanja Aktif
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Salin kode kupon dan gunakan pada halaman checkout
                </p>
              </div>
              <span className="text-xs font-label font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/15 border border-sky-100 dark:border-sky-500/25 px-3 py-1 rounded-full">
                {vouchersList.length} Tersedia
              </span>
            </div>

            {vouchersList.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-gray-200 dark:border-slate-700/80 rounded-2xl bg-gray-50/50 dark:bg-slate-800/40">
                <Ticket size={32} className="mx-auto text-gray-300 dark:text-slate-500 mb-2" />
                <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                  Saat ini belum ada kupon promo aktif. Cek kembali nanti untuk diskon spesial!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {vouchersList.map((voucher: any) => (
                  <VoucherTicketCard
                    key={voucher.id}
                    voucher={voucher}
                    onCopy={copy}
                    isCopied={isCopied(voucher.code)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 4. Riwayat Pemakaian Kupon */}
          <VoucherUsageHistory historyList={historyList} />
        </>
      )}
    </div>
  );
};

export default VouchersPage;
