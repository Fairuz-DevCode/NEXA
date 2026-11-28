import React, { useMemo } from 'react';
import { Crown, Sparkles, Award, Zap, Check } from 'lucide-react';
import { MembershipPassCardProps } from '../../../../types';
import { TIER_THEMES, TierType } from '../../constants';

const useMembershipPassCard = (loyaltyPoints: number) => {
  return useMemo(() => {
    const pointsCashValue = loyaltyPoints * 100;
    const isPlatinum = loyaltyPoints >= 2500;
    const isGold = loyaltyPoints >= 1000 && loyaltyPoints < 2500;
    const tier: TierType = isPlatinum ? 'platinum' : isGold ? 'gold' : 'silver';
    const theme = TIER_THEMES[tier];

    let nextTierName = 'Gold Street';
    let nextTierTarget = 1000;
    let pointsNeeded = Math.max(0, 1000 - loyaltyPoints);
    let rawPercent = (loyaltyPoints / 1000) * 50;

    if (isPlatinum) {
      nextTierName = 'Platinum VIP (Maksimal)';
      nextTierTarget = 2500;
      pointsNeeded = 0;
      rawPercent = 100;
    } else if (isGold) {
      nextTierName = 'Platinum VIP';
      nextTierTarget = 2500;
      pointsNeeded = Math.max(0, 2500 - loyaltyPoints);
      rawPercent = 50 + ((loyaltyPoints - 1000) / 1500) * 50;
    }

    const progressPercent = Math.min(100, Math.max(0, Math.round(rawPercent * 10) / 10));

    return {
      tier,
      theme,
      isPlatinum,
      isGold,
      pointsCashValue,
      nextTierName,
      nextTierTarget,
      pointsNeeded,
      progressPercent,
    };
  }, [loyaltyPoints]);
};

export const MembershipPassCard: React.FC<MembershipPassCardProps> = ({ loyaltyPoints }) => {
  const {
    theme,
    isPlatinum,
    isGold,
    pointsCashValue,
    nextTierName,
    nextTierTarget,
    pointsNeeded,
    progressPercent,
  } = useMembershipPassCard(loyaltyPoints);

  return (
    <div
      className={`w-full max-w-lg p-4 sm:p-5 rounded-2xl sm:rounded-3xl border ${theme.cardBg} ${theme.cardBorder} ${theme.cardShadow} text-white relative overflow-hidden transition-all duration-300`}
    >
      <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/10 pointer-events-none blur-xs" />
      <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-black/15 pointer-events-none blur-xs" />

      {/* Top Row: Tier Icon & Badge Info */}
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

        {/* Progress Line */}
        <div className="pt-1.5 pb-0.5 relative">
          <div className={`h-1.5 w-full ${theme.trackBg} rounded-full overflow-hidden relative shadow-inner`}>
            <div
              className={`h-full rounded-full ${theme.barColor} transition-all duration-700 ease-out shadow-xs`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Milestones */}
          <div className="relative -mt-2.5 flex justify-between pointer-events-none px-0.5">
            {/* Silver */}
            <div className="flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs ${
                  loyaltyPoints >= 0 ? `${theme.reachedDot} font-black` : theme.unreachedDot
                }`}
              >
                <Check size={8} className="stroke-[3]" />
              </div>
              <span className="text-[9px] font-bold mt-1 text-white drop-shadow-xs">Silver</span>
              <span className="text-[8px] text-white/75 -mt-0.5">0 Pts</span>
            </div>

            {/* Gold */}
            <div className="flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs relative ${
                  loyaltyPoints >= 1000 ? `${theme.reachedDot} font-black` : theme.unreachedDot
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

            {/* Platinum */}
            <div className="flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] shadow-xs relative ${
                  loyaltyPoints >= 2500 ? `${theme.reachedDot} font-black` : theme.unreachedDot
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

      <div className={`relative z-10 mt-2.5 pt-2 border-t ${theme.divider} flex flex-wrap items-center justify-between gap-1.5 text-[10px] text-white/80`}>
        <span className="flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-white" />
          Reward 5% belanja. Poin langsung memotong tagihan.
        </span>
        <span className="font-bold text-white">1 Pts = Rp 100</span>
      </div>
    </div>
  );
};
