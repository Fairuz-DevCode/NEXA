import { useState, useEffect, useMemo, useCallback } from 'react';
import { VoucherItem } from '../../../types';
import { getUserVouchersAndPoints, validatePromo } from '../services/checkoutApi';

interface UseCheckoutPromoParams {
  totalHargaProduk: number;
  shippingCost: number;
  itemsLength: number;
}

export const useCheckoutPromo = ({
  totalHargaProduk,
  shippingCost,
  itemsLength,
}: UseCheckoutPromoParams) => {
  const [availableVouchers, setAvailableVouchers] = useState<VoucherItem[]>([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [productVoucherCode, setProductVoucherCode] = useState<string | null>(null);
  const [shippingVoucherCode, setShippingVoucherCode] = useState<string | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [promoBreakdown, setPromoBreakdown] = useState<any | null>(null);
  const [isAutoApplied, setIsAutoApplied] = useState(false);
  const [autoApplyDone, setAutoApplyDone] = useState(false);
  const [activeVoucherModal, setActiveVoucherModal] = useState<'product' | 'shipping' | null>(null);

  const [voucherModalActiveTab, setVoucherModalActiveTab] = useState<'eligible' | 'ineligible'>('eligible');
  const [voucherManualCode, setVoucherManualCode] = useState('');
  const [voucherManualError, setVoucherManualError] = useState<string | null>(null);

  const now = useMemo(() => new Date(), [activeVoucherModal]);

  const slotVouchers = useMemo(() => {
    if (!activeVoucherModal) return [];
    return availableVouchers.filter((v: VoucherItem) => {
      const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
      return activeVoucherModal === 'shipping' ? isOngkir : !isOngkir;
    });
  }, [availableVouchers, activeVoucherModal]);

  const eligibleVouchers = useMemo(() => {
    return slotVouchers.filter((v: VoucherItem) => {
      if (!v.active) return false;
      if (v.validUntil && new Date(v.validUntil) < now) return false;
      if (v.quota !== null && v.quota !== undefined && (v.usedCount ?? 0) >= v.quota) return false;
      if (totalHargaProduk < v.minPurchase) return false;
      return true;
    });
  }, [slotVouchers, now, totalHargaProduk]);

  const ineligibleVouchers = useMemo(() => {
    return slotVouchers.filter((v: VoucherItem) => !eligibleVouchers.includes(v));
  }, [slotVouchers, eligibleVouchers]);

  useEffect(() => {
    let isMounted = true;
    getUserVouchersAndPoints()
      .then((data) => {
        if (isMounted && data) {
          setAvailableVouchers(data.availableVouchers || []);
          setLoyaltyPoints(data.loyaltyPoints || 0);
        }
      })
      .catch((err) => {
        console.warn('Failed to load user vouchers & points:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (autoApplyDone || availableVouchers.length === 0 || totalHargaProduk <= 0) return;

    const currentTime = new Date();
    const eligibleProd = availableVouchers.filter((v: any) => {
      const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
      if (isOngkir) return false;
      if (!v.active) return false;
      if (v.validUntil && new Date(v.validUntil) < currentTime) return false;
      if (v.quota !== null && v.quota !== undefined && (v.usedCount ?? 0) >= v.quota) return false;
      if (totalHargaProduk < v.minPurchase) return false;
      return true;
    });

    let bestP: any = null;
    let maxPDisc = 0;
    for (const v of eligibleProd) {
      let disc = 0;
      if (v.discountType?.includes('%') || v.discountType?.toLowerCase().includes('persentase')) {
        disc = Math.round((totalHargaProduk * v.discountValue) / 100);
        if (v.maxDiscount && disc > v.maxDiscount) disc = v.maxDiscount;
      } else {
        disc = v.discountValue;
      }
      if (disc > maxPDisc) {
        maxPDisc = disc;
        bestP = v;
      }
    }

    const eligibleShip = availableVouchers.filter((v: any) => {
      const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
      if (!isOngkir) return false;
      if (!v.active) return false;
      if (v.validUntil && new Date(v.validUntil) < currentTime) return false;
      if (v.quota !== null && v.quota !== undefined && (v.usedCount ?? 0) >= v.quota) return false;
      if (totalHargaProduk < v.minPurchase) return false;
      return true;
    });

    let bestS: any = null;
    let maxSDisc = 0;
    for (const v of eligibleShip) {
      const disc = v.discountValue > 0 ? Math.min(shippingCost, v.discountValue) : shippingCost;
      if (disc > maxSDisc) {
        maxSDisc = disc;
        bestS = v;
      }
    }

    if (bestP || bestS) {
      if (bestP) setProductVoucherCode(bestP.code);
      if (bestS) setShippingVoucherCode(bestS.code);
      setIsAutoApplied(true);
    }
    setAutoApplyDone(true);
  }, [availableVouchers, totalHargaProduk, shippingCost, autoApplyDone]);

  useEffect(() => {
    if (itemsLength === 0) {
      setPromoBreakdown(null);
      return;
    }

    validatePromo({
      product_voucher_code: productVoucherCode,
      shipping_voucher_code: shippingVoucherCode,
      shipping_cost: shippingCost,
      use_points: usePoints,
    })
      .then((data) => {
        setPromoBreakdown(data);
      })
      .catch((err) => {
        console.warn('Validate promo error:', err?.response?.data?.message || err.message);
        setPromoBreakdown(null);
      });
  }, [productVoucherCode, shippingVoucherCode, usePoints, shippingCost, totalHargaProduk, itemsLength]);

  const handleApplyManualVoucher = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setVoucherManualError(null);
      const clean = voucherManualCode.trim().toUpperCase();
      if (!clean) return;

      const eligibleMatch = eligibleVouchers.find((v) => v.code.toUpperCase() === clean);
      if (eligibleMatch) {
        if (activeVoucherModal === 'product') {
          setProductVoucherCode(eligibleMatch.code);
        } else {
          setShippingVoucherCode(eligibleMatch.code);
        }
        setIsAutoApplied(false);
        setVoucherManualCode('');
        setActiveVoucherModal(null);
        return;
      }

      const ineligMatch = ineligibleVouchers.find((v) => v.code.toUpperCase() === clean);
      if (ineligMatch) {
        if (totalHargaProduk < ineligMatch.minPurchase) {
          const diff = ineligMatch.minPurchase - totalHargaProduk;
          setVoucherManualError(
            `Belum memenuhi syarat: belanja Rp ${diff.toLocaleString('id-ID')} lagi.`
          );
        } else {
          setVoucherManualError('Voucher ini sudah tidak berlaku atau kuota telah habis.');
        }
        return;
      }

      const otherSlot = availableVouchers.find((v) => v.code.toUpperCase() === clean);
      if (otherSlot) {
        if (
          activeVoucherModal === 'product' &&
          otherSlot.discountType?.toLowerCase().includes('ongkir')
        ) {
          setVoucherManualError(
            'Kode ini adalah voucher gratis ongkir. Silakan gunakan di slot Voucher Ongkir.'
          );
          return;
        }
        if (
          activeVoucherModal === 'shipping' &&
          !otherSlot.discountType?.toLowerCase().includes('ongkir')
        ) {
          setVoucherManualError(
            'Kode ini adalah voucher belanja produk. Silakan gunakan di slot Voucher Belanja.'
          );
          return;
        }
      }

      if (activeVoucherModal === 'product') {
        setProductVoucherCode(clean);
      } else {
        setShippingVoucherCode(clean);
      }
      setIsAutoApplied(false);
      setVoucherManualCode('');
      setActiveVoucherModal(null);
    },
    [
      voucherManualCode,
      eligibleVouchers,
      ineligibleVouchers,
      availableVouchers,
      activeVoucherModal,
      totalHargaProduk,
    ]
  );

  const handleSelectVoucher = useCallback(
    (code: string | null) => {
      if (activeVoucherModal === 'product') {
        setProductVoucherCode(code);
      } else {
        setShippingVoucherCode(code);
      }
      setIsAutoApplied(false);
    },
    [activeVoucherModal]
  );

  return {
    availableVouchers,
    loyaltyPoints,
    productVoucherCode,
    setProductVoucherCode: (code: string | null) => {
      setProductVoucherCode(code);
      setIsAutoApplied(false);
    },
    shippingVoucherCode,
    setShippingVoucherCode: (code: string | null) => {
      setShippingVoucherCode(code);
      setIsAutoApplied(false);
    },
    usePoints,
    setUsePoints,
    promoBreakdown,
    isAutoApplied,
    activeVoucherModal,
    setActiveVoucherModal,
    voucherModalActiveTab,
    setVoucherModalActiveTab,
    voucherManualCode,
    setVoucherManualCode,
    voucherManualError,
    setVoucherManualError,
    eligibleVouchers,
    ineligibleVouchers,
    handleApplyManualVoucher,
    handleSelectVoucher,
    now,
  };
};

export default useCheckoutPromo;
