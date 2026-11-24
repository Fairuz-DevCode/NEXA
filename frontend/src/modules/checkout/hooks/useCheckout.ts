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
  const [paymentType, setPaymentType] = useState(DEFAULT_PAYMENT_TYPE);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Success modal state
  const [orderSuccessData, setOrderSuccessData] = useState<{ order: Order; payment: any; totalAmount?: number } | null>(null);

  const items = cartData?.items || [];
  const totalHargaProduk = cartData?.total_price || 0;
  const totalGrand = totalHargaProduk + shippingCost;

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
          const matchedDefault = savedDefaultId
            ? data.find((a: any) => String(a.id) === String(savedDefaultId))
            : null;

          if (matchedCheckout && matchedCheckout.id) {
            setSelectedAddressId(matchedCheckout.id);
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
          setShippingCost(19000);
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

    try {
      setSubmittingOrder(true);
      const order = await createOrder({
        address_id: selectedAddressId,
        shipping_cost: shippingCost,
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
              onSuccess: (result: any) => console.log('Midtrans Snap Success:', result),
              onPending: (result: any) => console.log('Midtrans Snap Pending:', result),
              onError: (err: any) => console.error('Midtrans Snap Error:', err),
              onClose: () => console.log('Customer closed Snap popup'),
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
        onSuccess: (result: any) => console.log('Midtrans Snap Success:', result),
        onPending: (result: any) => console.log('Midtrans Snap Pending:', result),
        onError: (err: any) => console.error('Midtrans Snap Error:', err),
        onClose: () => console.log('Customer closed Snap popup'),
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
    handleSelectShippingOption,
    submittingOrder,
    totalHargaProduk,
    totalGrand,
    orderSuccessData,
    handlePlaceOrder,
    handlePayWithSnap,
  };
};
