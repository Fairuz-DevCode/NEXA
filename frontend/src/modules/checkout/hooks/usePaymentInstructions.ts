import { useState, useCallback, useEffect, useRef } from 'react';
import { getPaymentStatusByOrder } from '../services/checkoutApi';
import { useToast } from '../../../shared/components/Toast';
import { usePaymentCountdown } from './usePaymentCountdown';

export interface UsePaymentInstructionsOptions {
  order?: any;
  payment?: any;
  totalGrand?: number;
  initialTab?: string;
  onPaymentSuccess?: () => void;
}

const PAID_STATUSES = new Set(['paid', 'settlement', 'capture']);
const TERMINAL_FAILED_STATUSES = new Set(['expire', 'cancel', 'deny']);

export const usePaymentInstructions = ({
  order,
  payment,
  totalGrand,
  initialTab = 'mbanking',
  onPaymentSuccess,
}: UsePaymentInstructionsOptions = {}) => {
  const toast = useToast();
  const orderId = order?.id;
  const initialStatus = payment?.transaction_status || (order as any)?.status || (order as any)?.payment_status;
  const normalizedInitial = (initialStatus || 'pending').toLowerCase();

  const [activeAccordion, setActiveAccordion] = useState<string>(initialTab);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>(normalizedInitial);
  const [isPaid, setIsPaid] = useState(
    Boolean(orderId) && PAID_STATUSES.has(normalizedInitial)
  );
  const isFetchingRef = useRef(false);

  const isFailedOrExpired =
    Boolean(orderId) && TERMINAL_FAILED_STATUSES.has(paymentStatus);

  const expiryTime = payment?.expiry_time || order?.expiry_time;
  const createdAt = order?.created_at || payment?.created_at;

  const countdown = usePaymentCountdown(expiryTime, createdAt);

  const toggleAccordion = useCallback((tabName: string) => {
    setActiveAccordion((prev) => (prev === tabName ? '' : tabName));
  }, []);

  const syncStatus = useCallback(
    async (manual: boolean) => {
      if (!orderId || isPaid || isFailedOrExpired || isFetchingRef.current) return;

      isFetchingRef.current = true;
      if (manual) {
        setIsCheckingStatus(true);
      }

      try {
        const data = await getPaymentStatusByOrder(orderId);
        const txStatus = (data?.transaction_status || '').toLowerCase();
        const orderStatus = (data?.order_status || '').toLowerCase();
        const status = PAID_STATUSES.has(orderStatus)
          ? orderStatus
          : txStatus || orderStatus;

        if (PAID_STATUSES.has(status)) {
          setPaymentStatus('settlement');
          setIsPaid(true);
          if (manual) {
            toast.success('Pembayaran berhasil dikonfirmasi!');
          }
          if (onPaymentSuccess) {
            onPaymentSuccess();
          }
        } else if (TERMINAL_FAILED_STATUSES.has(status)) {
          setPaymentStatus(status);
          if (manual) {
            toast.error('Pembayaran telah kedaluwarsa atau dibatalkan.');
          }
        } else if (status) {
          setPaymentStatus(status);
          if (manual) {
            toast.info('Pembayaran masih menunggu konfirmasi dari Midtrans.');
          }
        }
      } catch (err: any) {
        console.error('Failed to check payment status:', err);
        if (manual) {
          toast.error(
            err?.response?.data?.message ||
              'Gagal memeriksa status pembayaran ke server.'
          );
        }
      } finally {
        isFetchingRef.current = false;
        if (manual) {
          setIsCheckingStatus(false);
        }
      }
    },
    [orderId, isPaid, isFailedOrExpired, onPaymentSuccess, toast]
  );

  const checkStatusNow = useCallback(async () => {
    await syncStatus(true);
  }, [syncStatus]);

  useEffect(() => {
    if (!orderId || isPaid || isFailedOrExpired) return;

    void syncStatus(false);

    const interval = setInterval(() => {
      void syncStatus(false);
    }, 3500);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncStatus(false);
      }
    };

    const handleForceCheck = () => {
      void syncStatus(false);
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('payment:check-now', handleForceCheck);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('payment:check-now', handleForceCheck);
    };
  }, [orderId, isPaid, isFailedOrExpired, syncStatus]);

  const finalAmount = Number(
    order?.total_amount ??
    payment?.gross_amount ??
    payment?.amount ??
    order?.total_price ??
    totalGrand ??
    0
  );

  const isMandiri = payment?.bank === 'MANDIRI' || payment?.payment_type === 'mandiri_bill';
  const isQris = payment?.payment_type === 'qris' || Boolean(payment?.qr_code_url);
  const isVa = Boolean(payment?.va_number) || (!isMandiri && !isQris);
  const bankName = payment?.bank || 'BCA';
  const vaNumber = payment?.va_number || '';
  const billKey = payment?.bill_key || '';
  const billerCode = payment?.biller_code || '';
  const qrUrl =
    payment?.qr_code_url ||
    `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=MIDTRANS_QRIS_${order?.order_number || 'ORDER'}`;
  const orderNumber = order?.order_number || `#${order?.id}`;

  return {
    activeAccordion,
    toggleAccordion,
    isCheckingStatus,
    paymentStatus,
    isPaid,
    isFailedOrExpired,
    checkStatusNow,
    countdown,
    finalAmount,
    isMandiri,
    isQris,
    isVa,
    bankName,
    vaNumber,
    billKey,
    billerCode,
    qrUrl,
    orderNumber,
  };
};

export default usePaymentInstructions;
