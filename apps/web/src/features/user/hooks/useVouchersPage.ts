import { useState, useEffect, useCallback, useMemo } from 'react';
import { getUserVouchersApi } from '../api/userApi';
import { useClipboard } from '@/lib/use-clipboard';
import { TIER_THEMES, TierType } from '../definitions/membershipConstants';

export const useVouchersPage = () => {
  const [vouchersData, setVouchersData] = useState<any>(null);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const { copy, isCopied } = useClipboard();

  const loadVouchers = useCallback(() => {
    setLoadingVouchers(true);
    getUserVouchersApi()
      .then((data) => setVouchersData(data))
      .catch(() => {})
      .finally(() => setLoadingVouchers(false));
  }, []);

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  const loyaltyPoints = vouchersData?.loyaltyPoints ?? 0;
  const vouchersList = vouchersData?.availableVouchers || [];
  const historyList = vouchersData?.usageHistory || [];

  // Membership Pass calculation for MembershipPassCard
  const passInfo = useMemo(() => {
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

  return {
    vouchersData,
    loadingVouchers,
    loadVouchers,
    loyaltyPoints,
    vouchersList,
    historyList,
    copy,
    isCopied,
    passInfo,
  };
};

export default useVouchersPage;
