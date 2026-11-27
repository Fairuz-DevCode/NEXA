import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../cart';
import { useToast } from '../../../shared/components/Toast';
import { Address, Order } from '../../../types';
import {
  getAddresses,
  calculateShippingCost,
  createOrder,
  createPayment,
  validatePromo,
  getUserVouchersAndPoints,
} from '../services/checkoutApi';
import {
  DEFAULT_SHIPPING_COST,
  DEFAULT_COURIER,
  DEFAULT_PAYMENT_TYPE,
} from '../constants';

export const useCheckout = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { cartData, clearCart, cartLoading } = useCart();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | string | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  // Shipping & Payment
  const [shippingCost, setShippingCost] = useState(DEFAULT_SHIPPING_COST);
  const [courier, setCourier] = useState(DEFAULT_COURIER);
  const [shippingOptions, setShippingOptions] = useState<any[]>([]);
  const [loadingShipping, setLoadingShipping] = useState(false);
  const [storeConfigured, setStoreConfigured] = useState(true);
  const [originInfo, setOriginInfo] = useState<any>(null);
  const [shippingNotice, setShippingNotice] = useState<string | null>(null);
  const [paymentType, setPaymentType] = useState(DEFAULT_PAYMENT_TYPE);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Vouchers, Loyalty Points & Promo Stacking
  const [availableVouchers, setAvailableVouchers] = useState<any[]>([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [productVoucherCode, setProductVoucherCode] = useState<string | null>(null);
  const [shippingVoucherCode, setShippingVoucherCode] = useState<string | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const [promoBreakdown, setPromoBreakdown] = useState<any | null>(null);
  const [isAutoApplied, setIsAutoApplied] = useState(false);
  const [autoApplyDone, setAutoApplyDone] = useState(false);
  const [activeVoucherModal, setActiveVoucherModal] = useState<'product' | 'shipping' | null>(null);

  // Success modal state
  const [orderSuccessData, setOrderSuccessData] = useState<{ order: Order; payment: any; totalAmount?: number } | null>(null);

  const items = cartData?.items || [];
  const totalHargaProduk = cartData?.total_price || 0;
  const totalGrand = promoBreakdown ? promoBreakdown.finalTotalAmount : totalHargaProduk + shippingCost;

  // Load user vouchers & loyalty points on mount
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

  // Auto-Select "Promo Paling Hemat" (Shopee-Style Smart Recommendation)
  useEffect(() => {
    if (autoApplyDone || availableVouchers.length === 0 || totalHargaProduk <= 0) return;

    const now = new Date();
    // 1. Cari voucher diskon produk terbaik
    const eligibleProd = availableVouchers.filter((v: any) => {
      const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
      if (isOngkir) return false;
      if (!v.active) return false;
      if (v.validUntil && new Date(v.validUntil) < now) return false;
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

    // 2. Cari voucher ongkir terbaik
    const eligibleShip = availableVouchers.filter((v: any) => {
      const isOngkir = (v.discountType || '').toLowerCase().includes('ongkir');
      if (!isOngkir) return false;
      if (!v.active) return false;
      if (v.validUntil && new Date(v.validUntil) < now) return false;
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

  // Validasi Real-time Promo Preview ke Backend
  useEffect(() => {
    if (items.length === 0) {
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
  }, [productVoucherCode, shippingVoucherCode, usePoints, shippingCost, totalHargaProduk, items.length]);

  useEffect(() => {
    let isMounted = true;
    setLoadingAddresses(true);
    getAddresses()
      .then((data) => {
        if (isMounted && data) {
          setAddresses(data);
          const activeCheckoutId = localStorage.getItem('nexa_checkout_address_id');
          const savedDefaultId = localStorage.getItem('nexa_default_address_id');

          const matchedCheckout = activeCheckoutId
            ? data.find((a: any) => String(a.id) === String(activeCheckoutId))
            : null;
          const matchedDbDefault = data.find((a: any) => Boolean(a.is_default));
          const matchedDefault = savedDefaultId
            ? data.find((a: any) => String(a.id) === String(savedDefaultId))
            : null;

          if (matchedCheckout && matchedCheckout.id) {
            setSelectedAddressId(matchedCheckout.id);
          } else if (matchedDbDefault && matchedDbDefault.id) {
            setSelectedAddressId(matchedDbDefault.id);
          } else if (matchedDefault && matchedDefault.id) {
            setSelectedAddressId(matchedDefault.id);
          } else if (data.length > 0 && data[0].id) {
            setSelectedAddressId(data[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingAddresses(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedAddressId) {
      setLoadingShipping(true);
      calculateShippingCost({ address_id: selectedAddressId, courier })
        .then((res) => {
          if (res?.store_configured === false) {
            setStoreConfigured(false);
            setOriginInfo(null);
            setShippingOptions([]);
            setCourier('');
            setShippingCost(0);
            setShippingNotice(
              res?.message || 'Alamat asal toko belum diatur oleh admin.'
            );
            return;
          }

          setStoreConfigured(true);
          setOriginInfo(res?.origin || null);
          setShippingNotice(null);

          if (res?.options && res.options.length > 0) {
            setShippingOptions(res.options);
            const sorted = [...res.options]
              .filter((o: any) => o.shipping_type !== 'freight')
              .sort((a: any, b: any) => a.price - b.price);
            const bestOption = sorted[0] || res.options[0];
            if (bestOption) {
              setCourier(bestOption.full_name);
              setShippingCost(Number(bestOption.price));
            }
          } else if (res?.cost) {
            setShippingCost(Number(res.cost));
          }
        })
        .catch(() => {
          setShippingOptions([]);
          setShippingCost(0);
          setShippingNotice('Gagal menghitung ongkos kirim.');
        })
        .finally(() => {
          setLoadingShipping(false);
        });
    }
  }, [selectedAddressId]);

  const handleSelectShippingOption = (opt: any) => {
    setCourier(opt.full_name || `${opt.courier_name} ${opt.service_name}`);
    if (opt.price) {
      setShippingCost(Number(opt.price));
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert('Silakan pilih atau tambahkan alamat pengiriman terlebih dahulu.');
      navigate('/checkout/address');
      return;
    }

    if (!storeConfigured || shippingOptions.length === 0) {
      toast.error(
        shippingNotice || 'Alamat asal toko belum diatur oleh admin sehingga pengiriman belum tersedia.'
      );
      return;
    }

    try {
      setSubmittingOrder(true);
      const order = await createOrder({
        address_id: selectedAddressId,
        shipping_cost: shippingCost,
        voucher_code: productVoucherCode,
        shipping_voucher_code: shippingVoucherCode,
        use_points: usePoints,
      });

      let paymentRes = null;
      if (order?.id) {
        try {
          paymentRes = await createPayment({
            order_id: order.id,
            payment_type: paymentType,
          });
        } catch (err: any) {
          console.error('Payment creation failed:', err);
          const msg =
            err.response?.data?.message ||
            err.message ||
            'Gagal membuat transaksi pembayaran ke Midtrans';
          toast.error(msg);
          setSubmittingOrder(false);
          return;
        }
      }

      localStorage.removeItem('nexa_checkout_address_id');
      const finalGrandTotal = Number((order as any)?.total_amount || totalGrand);
      clearCart();
      setOrderSuccessData({ order, payment: paymentRes, totalAmount: finalGrandTotal });

      // Only trigger Snap Popup if explicitly selected card/snap option
      if (paymentType === 'midtrans_snap') {
        const snapToken = paymentRes?.snap_token;
        if ((window as any).snap && snapToken && !snapToken.startsWith('snap_sim_')) {
          try {
            (window as any).snap.pay(snapToken, {
              onSuccess: () => {
                window.dispatchEvent(new CustomEvent('payment:check-now'));
              },
              onPending: () => {
                window.dispatchEvent(new CustomEvent('payment:check-now'));
              },
              onError: (err: any) => console.error('Midtrans Snap Error:', err),
              onClose: () => {
                window.dispatchEvent(new CustomEvent('payment:check-now'));
              },
            });
          } catch (snapErr) {
            console.error('Snap open error:', snapErr);
          }
        }
      }
    } catch (err: any) {
      alert('Gagal membuat order: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handlePayWithSnap = () => {
    const snapToken = orderSuccessData?.payment?.snap_token;
    if ((window as any).snap && snapToken && !snapToken.startsWith('snap_sim_')) {
      (window as any).snap.pay(snapToken, {
        onSuccess: () => {
          window.dispatchEvent(new CustomEvent('payment:check-now'));
        },
        onPending: () => {
          window.dispatchEvent(new CustomEvent('payment:check-now'));
        },
        onError: (err: any) => console.error('Midtrans Snap Error:', err),
        onClose: () => {
          window.dispatchEvent(new CustomEvent('payment:check-now'));
        },
      });
    } else if (orderSuccessData?.payment?.payment_url) {
      window.open(orderSuccessData.payment.payment_url, '_blank');
    }
  };

  return {
    navigate,
    cartLoading,
    loadingAddresses,
    items,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    courier,
    setCourier,
    paymentType,
    setPaymentType,
    shippingCost,
    shippingOptions,
    loadingShipping,
    storeConfigured,
    originInfo,
    shippingNotice,
    handleSelectShippingOption,
    submittingOrder,
    totalHargaProduk,
    totalGrand,
    orderSuccessData,
    handlePlaceOrder,
    handlePayWithSnap,
    // Promo Stacking & Vouchers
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
  };
};
