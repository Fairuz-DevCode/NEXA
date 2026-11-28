import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../cart';
import { useToast } from '../../../shared/components/Toast';
import { Order } from '../../../types';
import { createOrder, createPayment } from '../services/checkoutApi';

interface UseCheckoutOrderParams {
  selectedAddressId: number | string | null;
  shippingCost: number;
  productVoucherCode: string | null;
  shippingVoucherCode: string | null;
  usePoints: boolean;
  totalGrand: number;
  paymentType: string;
  storeConfigured: boolean;
  shippingOptionsCount: number;
  shippingNotice: string | null;
}

export const useCheckoutOrder = ({
  selectedAddressId,
  shippingCost,
  productVoucherCode,
  shippingVoucherCode,
  usePoints,
  totalGrand,
  paymentType,
  storeConfigured,
  shippingOptionsCount,
  shippingNotice,
}: UseCheckoutOrderParams) => {
  const navigate = useNavigate();
  const toast = useToast();
  const { clearCart } = useCart();

  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState<{
    order: Order;
    payment: any;
    totalAmount?: number;
  } | null>(null);

  const handlePlaceOrder = useCallback(async () => {
    if (!selectedAddressId) {
      alert('Silakan pilih atau tambahkan alamat pengiriman terlebih dahulu.');
      navigate('/checkout/address');
      return;
    }

    if (!storeConfigured || shippingOptionsCount === 0) {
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
  }, [
    selectedAddressId,
    shippingCost,
    productVoucherCode,
    shippingVoucherCode,
    usePoints,
    totalGrand,
    paymentType,
    storeConfigured,
    shippingOptionsCount,
    shippingNotice,
    navigate,
    toast,
    clearCart,
  ]);

  const handlePayWithSnap = useCallback(() => {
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
  }, [orderSuccessData]);

  return {
    submittingOrder,
    orderSuccessData,
    handlePlaceOrder,
    handlePayWithSnap,
  };
};

export default useCheckoutOrder;
