import { useState, useCallback, useEffect, useRef } from 'react';
import { getPaymentStatusByOrder } from '../services/checkoutApi';
import { useToast } from '../../../shared/components/Toast';

export interface UsePaymentInstructionsOptions {
  initialTab?: string;
  orderId?: number | string;
  initialStatus?: string;
  onPaymentSuccess?: () => void;
}

const PAID_STATUSES = new Set(['paid', 'settlement', 'capture']);
const TERMINAL_FAILED_STATUSES = new Set(['expire', 'cancel', 'deny']);

export const usePaymentInstructions = ({
  initialTab = 'mbanking',
  orderId,
  initialStatus = 'pending',
  onPaymentSuccess,
}: UsePaymentInstructionsOptions = {}) => {
  const toast = useToast();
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

  // Auto-polling setiap 3.5 detik + cek langsung saat tab kembali aktif setelah bayar di Simulator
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

  return {
    activeAccordion,
    toggleAccordion,
    isCheckingStatus,
    paymentStatus,
    isPaid,
    isFailedOrExpired,
    checkStatusNow,
  };
};

export default usePaymentInstructions;
