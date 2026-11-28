// ============================================================================
// Membership Pass Theme Constants
// ============================================================================

export const TIER_THEMES = {
  platinum: {
    cardBg: 'bg-gradient-to-br from-blue-600 via-blue-500 to-sky-500',
    cardBorder: 'border-blue-400/50',
    cardShadow: 'shadow-xl shadow-blue-600/30',
    iconColor: 'text-blue-600',
    badgeText: 'Platinum VIP',
    subTextColor: 'text-blue-100',
    trackBg: 'bg-black/25',
    barColor: 'bg-white',
    reachedDot: 'bg-white text-blue-700',
    unreachedDot: 'bg-blue-900/60 border-white/40 text-blue-200',
    activePulse: 'bg-white/50',
    divider: 'border-white/20',
  },
  gold: {
    cardBg: 'bg-gradient-to-br from-[#E6A020] via-[#DF9526] to-[#B36B00]',
    cardBorder: 'border-amber-300/50',
    cardShadow: 'shadow-xl shadow-amber-600/35',
    iconColor: 'text-amber-600',
    badgeText: 'Gold Street',
    subTextColor: 'text-amber-100',
    trackBg: 'bg-black/25',
    barColor: 'bg-white',
    reachedDot: 'bg-white text-amber-700',
    unreachedDot: 'bg-amber-950/50 border-white/40 text-amber-200',
    activePulse: 'bg-white/50',
    divider: 'border-white/20',
  },
  silver: {
    cardBg: 'bg-gradient-to-br from-slate-600 via-slate-700 to-zinc-800',
    cardBorder: 'border-slate-400/50',
    cardShadow: 'shadow-xl shadow-slate-800/35',
    iconColor: 'text-slate-700',
    badgeText: 'Silver Member',
    subTextColor: 'text-slate-200',
    trackBg: 'bg-black/30',
    barColor: 'bg-white',
    reachedDot: 'bg-white text-slate-800',
    unreachedDot: 'bg-slate-900/60 border-white/40 text-slate-300',
    activePulse: 'bg-white/50',
    divider: 'border-white/20',
  },
} as const;

export type TierType = keyof typeof TIER_THEMES;
