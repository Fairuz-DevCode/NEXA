import React from 'react';
import {
  Ticket,
  Sparkles,
  Copy,
  Check,
  Loader2,
  History,
  Truck,
  Coins,
  ArrowRight,
  Crown,
  Award,
  Zap,
  ShieldCheck,
  QrCode,
} from 'lucide-react';
import { useClipboard } from '../../../../shared';

interface ProfileVouchersTabProps {
  data: {
    loyaltyPoints: number;
    tier: string;
    totalSpent: number;
    availableVouchers: Array<{
      code: string;
      title: string;
      description: string;
      discountType?: string;
      discountLabel: string;
      discountValue?: number;
      maxDiscount?: number | null;
      minPurchase: number;
      quota?: number | null;
      usedCount?: number;
      validUntil?: string | null;
      periodLabel?: string | null;
      active: boolean;
    }>;
    usageHistory: Array<{
      id: number;
      order_number: string;
      voucher_code?: string | null;
      shipping_voucher_code?: string | null;
      discount_amount?: number;
      points_used?: number;
      points_discount?: number;
      created_at: string;
      status: string;
    }>;
  } | null;
  loading: boolean;
}

export const ProfileVouchersTab: React.FC<ProfileVouchersTabProps> = ({
  data,
  loading,
}) => {
  const { copy, isCopied } = useClipboard();

  const loyaltyPoints = data?.loyaltyPoints ?? 0;
  const pointsCashValue = loyaltyPoints * 100;
  const vouchersList = data?.availableVouchers || [];
  const historyList = data?.usageHistory || [];

  // Tier Status (Silver: 0-999 Pts, Gold: 1.000-2.499 Pts, Platinum: 2.500+ Pts)
  const isPlatinum = loyaltyPoints >= 2500;
  const isGold = loyaltyPoints >= 1000 && loyaltyPoints < 2500;
  const isSilver = loyaltyPoints < 1000;

  // Solid Digital Membership Card Themes (Silver = Solid Perak, Gold = Solid Emas, Platinum = Solid Sapphire Blue)
  const theme = isPlatinum
    ? {
        cardBg: 'bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500',
        cardBorder: 'border-blue-400/50',
        cardShadow: 'shadow-xl shadow-blue-600/30',
        iconColor: 'text-blue-600',
        qrColor: 'text-blue-700',
        badgeText: 'Platinum VIP',
        subTextColor: 'text-blue-100',
        trackBg: 'bg-black/25',
        barColor: 'bg-white',
        reachedDot: 'bg-white text-blue-700',
        unreachedDot: 'bg-blue-900/60 border-white/40 text-blue-200',
        activePulse: 'bg-white/50',
        divider: 'border-white/20',
      }
    : isGold
    ? {
        cardBg: 'bg-gradient-to-br from-[#E6A020] via-[#DF9526] to-[#B36B00]',
        cardBorder: 'border-amber-300/50',
        cardShadow: 'shadow-xl shadow-amber-600/35',
        iconColor: 'text-amber-600',
        qrColor: 'text-amber-800',
        badgeText: 'Gold Street',
        subTextColor: 'text-amber-100',
        trackBg: 'bg-black/25',
        barColor: 'bg-white',
        reachedDot: 'bg-white text-amber-700',
        unreachedDot: 'bg-amber-950/50 border-white/40 text-amber-200',
        activePulse: 'bg-white/50',
        divider: 'border-white/20',
      }
    : {
        cardBg: 'bg-gradient-to-br from-slate-600 via-slate-700 to-zinc-800',
        cardBorder: 'border-slate-400/50',
        cardShadow: 'shadow-xl shadow-slate-800/35',
        iconColor: 'text-slate-700',
        qrColor: 'text-slate-800',
        badgeText: 'Silver Member',
        subTextColor: 'text-slate-200',
        trackBg: 'bg-black/30',
        barColor: 'bg-white',
        reachedDot: 'bg-white text-slate-800',
        unreachedDot: 'bg-slate-900/60 border-white/40 text-slate-300',
        activePulse: 'bg-white/50',
        divider: 'border-white/20',
      };

  let nextTierName = 'Gold Street';
  let nextTierTarget = 1000;
  let pointsNeeded = 1000 - loyaltyPoints;
  let progressPercent = 0;

  if (isPlatinum) {
    nextTierName = 'Platinum VIP (Maksimal)';
    nextTierTarget = 2500;
    pointsNeeded = 0;
    progressPercent = 100;
  } else if (isGold) {
    nextTierName = 'Platinum VIP';
    nextTierTarget = 2500;
    pointsNeeded = Math.max(0, 2500 - loyaltyPoints);
    progressPercent = 50 + ((loyaltyPoints - 1000) / 1500) * 50;
  } else {
    nextTierName = 'Gold Street';
    nextTierTarget = 1000;
    pointsNeeded = Math.max(0, 1000 - loyaltyPoints);
    progressPercent = (loyaltyPoints / 1000) * 50;
  }
  progressPercent = Math.min(100, Math.max(0, Math.round(progressPercent * 10) / 10));

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
        <div className="w-14 h-14 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 shrink-0 border border-sky-100/80">
          <Ticket size={28} className="stroke-[1.8]" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-headline text-gray-900 tracking-tight">
            Vouchers, Points & Promo
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Pantau poin member NEXA, kupon aktif yang dapat digunakan, dan riwayat pemakaian promo
          </p>
        </div>
      </div>

      {loading && !data ? (
        <div className="py-16 flex flex-col justify-center items-center gap-2">
          <Loader2 size={28} className="animate-spin text-sky-600" />
          <span className="text-xs text-gray-400 font-label">Memuat data voucher & poin...</span>
        </div>
      ) : (
        <>
          {/* Solid Digital Membership Card (Compact & Sleek) */}
          <div
            className={`w-full max-w-lg p-4 sm:p-5 rounded-2xl sm:rounded-3xl border ${theme.cardBg} ${theme.cardBorder} ${theme.cardShadow} text-white relative overflow-hidden transition-all duration-300`}
          >
            {/* Ambient Background Decorative Arcs */}
            <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none blur-xs" />
            <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-black/15 pointer-events-none blur-xs" />

            {/* Top Row: Tier Icon & Member Pass QR Badge */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-xs ${theme.iconColor} shrink-0`}
                >
                  {isPlatinum ? (
                    <Crown size={14} />
                  ) : isGold ? (
                    <Sparkles size={14} />
                  ) : (
                    <Award size={14} />
                  )}
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black font-headline tracking-wide uppercase text-white drop-shadow-xs leading-tight">
                    {theme.badgeText}
                  </h3>
                  <span className="text-[9px] font-label font-bold uppercase tracking-widest text-white/80 block">
                    Nexa Member Pass
                  </span>
                </div>
              </div>

              {/* Digital Member QR Code */}
              <div
                className={`w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-xs ${theme.qrColor} shrink-0`}
                title="Digital Member QR Code"
              >
                <QrCode size={15} />
              </div>
            </div>

            {/* Points Balance Row */}
            <div className="relative z-10 mt-3">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black font-headline text-white tracking-tight drop-shadow-xs">
                  {loyaltyPoints.toLocaleString('id-ID')}
                </span>
                <span className="text-xs font-black font-label uppercase text-white/85">
                  Pts
                </span>
              </div>
              <p className={`text-[11px] font-medium ${theme.subTextColor} mt-0.5`}>
                Setara hemat <strong className="text-white underline decoration-white/40 font-bold">Rp {pointsCashValue.toLocaleString('id-ID')}</strong> saat checkout
              </p>
            </div>

            {/* Tier Upgrade Progress Indicator */}
            <div className={`relative z-10 mt-3 pt-2.5 border-t ${theme.divider} space-y-2`}>
              {/* Progress Header Callout */}
              <div className="flex items-center justify-between gap-1.5 text-[11px]">
                <div className="flex items-center gap-1.5 text-white truncate">
                  <Zap size={12} className="fill-white text-white shrink-0" />
                  <p className="truncate">
                    {isPlatinum ? (
                      <span>
                        🎉 Selamat! Anda telah mencapai tier tertinggi{' '}
                        <strong className="font-black text-white underline decoration-white/50">
                          {theme.badgeText}
                        </strong>.
                      </span>
                    ) : (
                      <span>
                        Kumpulkan{' '}
                        <strong className="font-black text-white underline decoration-white/50">
                          {pointsNeeded.toLocaleString('id-ID')} Pts lagi
                        </strong>{' '}
                        ke <strong className="font-black text-white">{nextTierName}</strong>
                      </span>
                    )}
                  </p>
                </div>

                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-black/20 text-white border border-white/10 shrink-0">
                  {loyaltyPoints.toLocaleString('id-ID')} / {nextTierTarget.toLocaleString('id-ID')} Pts
                </span>
              </div>

              {/* Progress Line & Milestones Container */}
              <div className="pt-1.5 pb-0.5 relative">
                {/* Background Track Line */}
                <div className={`h-1.5 w-full ${theme.trackBg} rounded-full overflow-hidden relative shadow-inner`}>
                  {/* Animated Filled Solid White Bar */}
                  <div
                    className={`h-full rounded-full ${theme.barColor} transition-all duration-700 ease-out shadow-xs`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Milestone Checkpoints */}
                <div className="relative -mt-2.5 flex justify-between pointer-events-none px-0.5">
                  {/* Milestone 1: Silver */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs ${
                        loyaltyPoints >= 0
                          ? `${theme.reachedDot} font-black`
                          : theme.unreachedDot
                      }`}
                    >
                      <Check size={8} className="stroke-[3]" />
                    </div>
                    <span className="text-[9px] font-bold mt-1 text-white drop-shadow-xs">Silver</span>
                    <span className="text-[8px] text-white/75 -mt-0.5">0 Pts</span>
                  </div>

                  {/* Milestone 2: Gold Street */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs relative ${
                        loyaltyPoints >= 1000
                          ? `${theme.reachedDot} font-black`
                          : theme.unreachedDot
                      }`}
                    >
                      {isGold && (
                        <span className={`absolute -inset-0.5 rounded-full animate-ping ${theme.activePulse}`} />
                      )}
                      {loyaltyPoints >= 1000 ? (
                        <Check size={8} className="stroke-[3]" />
                      ) : (
                        <span className="w-1 h-1 rounded-full bg-white/60" />
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-bold mt-1 ${
                        isGold ? 'text-white font-black underline decoration-white/60' : 'text-white drop-shadow-xs'
                      }`}
                    >
                      Gold Street
                    </span>
                    <span className="text-[8px] text-white/75 -mt-0.5">1.000 Pts</span>
                  </div>

                  {/* Milestone 3: Platinum VIP */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs relative ${
                        loyaltyPoints >= 2500
                          ? `${theme.reachedDot} font-black`
                          : theme.unreachedDot
                      }`}
                    >
                      {isPlatinum && (
                        <span className={`absolute -inset-0.5 rounded-full animate-ping ${theme.activePulse}`} />
                      )}
                      {loyaltyPoints >= 2500 ? (
                        <Crown size={8} />
                      ) : (
                        <span className="w-1 h-1 rounded-full bg-white/60" />
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-bold mt-1 ${
                        isPlatinum ? 'text-white font-black underline decoration-white/60' : 'text-white drop-shadow-xs'
                      }`}
                    >
                      Platinum VIP
                    </span>
                    <span className="text-[8px] text-white/75 -mt-0.5">2.500 Pts</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Bottom Note */}
            <div className={`relative z-10 mt-2.5 pt-2 border-t ${theme.divider} flex flex-wrap items-center justify-between gap-1.5 text-[10px] text-white/80`}>
              <span className="flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-white" />
                Reward 5% belanja. Poin langsung memotong tagihan.
              </span>
              <span className="font-bold text-white">1 Pts = Rp 100</span>
            </div>
          </div>

          {/* Available Vouchers Grid */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Ticket size={16} className="text-sky-600" />
                <h3 className="text-sm font-extrabold font-headline text-gray-900">
                  Kupon & Promo Aktif ({vouchersList.length})
                </h3>
              </div>
              <span className="text-[11px] text-gray-400">
                Gunakan saat checkout untuk potongan harga
              </span>
            </div>

            {vouchersList.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vouchersList.map((v) => {
                  const isOngkir =
                    (v.discountType || '').toLowerCase().includes('ongkir') ||
                    v.code.toLowerCase().includes('freeship');

                  const isVip =
                    v.code.toLowerCase().includes('vip') ||
                    (v.title || '').toLowerCase().includes('vip') ||
                    (v.description || '').toLowerCase().includes('vip');

                  const validityText =
                    v.periodLabel ||
                    (v.validUntil
                      ? new Date(v.validUntil).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : 'Selalu Berlaku');

                  // Hanya tampilkan gambar jika voucher terikat spesifik ke 1 produk
                  const specificProductImg = (v as any).product_image || (v as any).productImage || null;

                  return (
                    <div
                      key={v.code}
                      className="relative bg-white rounded-3xl border border-gray-200/90 shadow-xs hover:shadow-md transition-all overflow-hidden p-4 sm:p-5 flex flex-col justify-between group"
                    >
                      {/* Ticket Notch Cutout on the Left */}
                      <div className="absolute -left-2.5 top-9 w-5 h-5 rounded-full bg-[#f8fafc] border-r border-gray-200 shadow-inner z-10" />

                      <div>
                        {/* Card Top Row: Brand pill & Discount Value Badge */}
                        <div className="flex items-center justify-between gap-2 pl-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-white shadow-2xs ${
                                isOngkir ? 'bg-emerald-500' : isVip ? 'bg-amber-500' : 'bg-sky-600'
                              }`}
                            >
                              {isOngkir ? <Truck size={12} /> : isVip ? <Crown size={12} /> : <Ticket size={12} />}
                            </div>
                            <span className="text-xs font-black font-headline tracking-wider text-gray-800 uppercase">
                              {isOngkir ? 'NEXA ONGKIR' : isVip ? 'VIP REWARD' : 'NEXA EXCLUSIVE'}
                            </span>
                          </div>

                          <span
                            className={`text-[11px] font-label font-black px-2.5 py-0.5 rounded-full border ${
                              isOngkir
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : isVip
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-sky-50 text-sky-800 border-sky-200'
                            }`}
                          >
                            {v.discountLabel}
                          </span>
                        </div>

                        {/* Perforated dashed divider */}
                        <div className="border-b border-dashed border-gray-200 my-3 -ml-4 pl-4" />

                        {/* Main Body: Universal vs Specific Product Layout */}
                        {specificProductImg ? (
                          <div className="flex items-start justify-between gap-3 pl-1">
                            <div className="flex-1 min-w-0 pr-1">
                              <h4 className="text-sm sm:text-base font-black font-headline text-gray-900 leading-snug group-hover:text-sky-600 transition-colors line-clamp-2">
                                {v.title}
                              </h4>
                              <p className="text-[11px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                                {v.description}
                              </p>

                              {/* Offer Info Pill */}
                              <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px]">
                                <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 font-black text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                                  🪙
                                </span>
                                <span className="font-extrabold text-gray-800">
                                  Min. Rp {(v.minPurchase || 0).toLocaleString('id-ID')}
                                </span>
                                <span className="text-gray-300">•</span>
                                <span className="text-amber-600 font-bold">
                                  {validityText}
                                </span>
                              </div>
                            </div>

                            {/* Right Specific Product Thumbnail */}
                            <div className="w-24 sm:w-28 h-24 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-gray-100 bg-gradient-to-br from-slate-100 to-gray-50 relative shadow-2xs">
                              <img
                                src={specificProductImg}
                                alt={v.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 text-white font-mono text-[9px] font-bold uppercase backdrop-blur-xs">
                                {v.code}
                              </span>
                            </div>
                          </div>
                        ) : (
                          /* Universal Voucher Layout: Clean & Spacious */
                          <div className="pl-1 space-y-2">
                            <h4 className="text-sm sm:text-base font-black font-headline text-gray-900 leading-snug group-hover:text-sky-600 transition-colors">
                              {v.title}
                            </h4>
                            <p className="text-xs text-gray-500 leading-relaxed">
                              {v.description}
                            </p>

                            {/* Offer Info Pill */}
                            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/60 text-amber-900 font-bold">
                                <span>🪙</span>
                                <span>Min. belanja Rp {(v.minPurchase || 0).toLocaleString('id-ID')}</span>
                              </span>
                              <span className="text-gray-300">•</span>
                              <span className="inline-flex items-center gap-1 text-gray-500 font-medium">
                                <span>📅</span>
                                <span>{validityText}</span>
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card Footer: Code Pill & Copy Button */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] pl-1">
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="text-gray-400 text-[10px] font-bold">KODE:</span>
                          <span className="font-black text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-lg border border-gray-200/80">
                            {v.code}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => copy(v.code, v.code)}
                          className={`flex items-center gap-1.5 font-label font-bold cursor-pointer shrink-0 px-3 py-1.5 rounded-xl text-xs transition-colors shadow-2xs ${
                            isCopied(v.code)
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-900 text-white hover:bg-sky-600'
                          }`}
                        >
                          {isCopied(v.code) ? (
                            <>
                              <Check size={13} className="text-emerald-600 stroke-[2.5]" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              <span>Salin Kode</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-500 bg-gray-50/50">
                <Ticket size={24} className="mx-auto text-gray-300 mb-2" />
                <p className="font-semibold text-gray-700">Belum Ada Kupon Aktif</p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Nantikan promo dan rilis kupon terbaru berikutnya dari NEXA.
                </p>
              </div>
            )}
          </div>

          {/* Usage History Section */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-2">
              <History size={16} className="text-gray-500" />
              <h3 className="text-sm font-extrabold font-headline text-gray-900">
                Riwayat Pemakaian Promo & Poin
              </h3>
            </div>

            {historyList.length > 0 ? (
              <div className="space-y-2">
                {historyList.map((h) => {
                  const dateStr = h.created_at
                    ? new Date(h.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '-';

                  // Helper to get featured streetwear coupon thumbnail (Grab-style)
  const getVoucherImage = (v: { code: string; title?: string; description?: string }) => {
    const code = (v.code || '').toLowerCase();
    const title = (v.title || '').toLowerCase();
    const desc = (v.description || '').toLowerCase();
    if (code.includes('freeship') || code.includes('ongkir') || title.includes('ongkir') || desc.includes('ongkir')) {
      return '/img/products/product-converse-chuck-70-vintage-high-top-black.webp';
    }
    if (code.includes('vip') || title.includes('vip') || desc.includes('vip')) {
      return '/img/products/product-double-monk-strap-formal.webp';
    }
    if (code.includes('newmember') || code.includes('member')) {
      return '/img/products/product-adidas-samba-og-cloud-white-core-black.webp';
    }
    return '/img/products/product-910-nineten-geist-ekiden-hyperpulse.webp';
  };

  return (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70 hover:bg-gray-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {h.voucher_code && (
                            <span className="font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-100">
                              {h.voucher_code}
                            </span>
                          )}
                          {h.shipping_voucher_code && (
                            <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                              {h.shipping_voucher_code} (Ongkir)
                            </span>
                          )}
                          {Boolean(h.points_used && h.points_used > 0) && (
                            <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                              {h.points_used} Pts
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Pesanan <strong className="text-gray-700 font-mono">#{h.order_number}</strong> • {dateStr}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-emerald-600 block">
                          -Rp {Number((h.discount_amount || 0) + (h.points_discount || 0)).toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] text-gray-400 capitalize">Status: {h.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 text-xs text-gray-500">
                Belum ada riwayat pemakaian voucher atau penukaran poin. Salin salah satu kode promo aktif di atas untuk digunakan saat checkout!
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
