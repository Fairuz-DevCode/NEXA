import { useState, useCallback, useEffect } from 'react';
import { getPaymentStatusByOrder } from '../services/checkoutApi';

export interface UsePaymentInstructionsOptions {
  initialTab?: string;
  orderId?: number | string;
  initialStatus?: string;
  onPaymentSuccess?: () => void;
}

export const usePaymentInstructions = ({
  initialTab = 'mbanking',
  orderId,
  initialStatus = 'pending',
  onPaymentSuccess,
}: UsePaymentInstructionsOptions = {}) => {
  const [activeAccordion, setActiveAccordion] = useState<string>(initialTab);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<string>(initialStatus);
  const [isPaid, setIsPaid] = useState(
    initialStatus === 'paid' || initialStatus === 'settlement' || initialStatus === 'capture'
  );

  const toggleAccordion = useCallback((tabName: string) => {
    setActiveAccordion((prev) => (prev === tabName ? '' : tabName));
  }, []);

  const checkStatusNow = useCallback(async () => {
    if (!orderId || isCheckingStatus || isPaid) return;

    try {
      setIsCheckingStatus(true);
      const data = await getPaymentStatusByOrder(orderId);
      const status = (data?.transaction_status || data?.order_status || '').toLowerCase();

      if (status === 'settlement' || status === 'capture' || status === 'paid') {
        setPaymentStatus('settlement');
        setIsPaid(true);
        if (onPaymentSuccess) {
          onPaymentSuccess();
        }
      } else if (status) {
        setPaymentStatus(status);
      }
    } catch (err) {
      console.error('Failed to check payment status:', err);
    } finally {
      setIsCheckingStatus(false);
    }
  }, [orderId, isCheckingStatus, isPaid, onPaymentSuccess]);

  // Auto-polling status setiap 3.5 detik selama status belum lunas
  useEffect(() => {
    if (!orderId || isPaid) return;

    let isMounted = true;
    const interval = setInterval(async () => {
      try {
        const data = await getPaymentStatusByOrder(orderId);
        if (!isMounted) return;

        const status = (data?.transaction_status || data?.order_status || '').toLowerCase();
        if (status === 'settlement' || status === 'capture' || status === 'paid') {
          setPaymentStatus('settlement');
          setIsPaid(true);
          if (onPaymentSuccess) {
            onPaymentSuccess();
          }
        }
      } catch (err) {
        // Abaikan error saat polling di background
      }
    }, 3500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [orderId, isPaid, onPaymentSuccess]);

  return {
    activeAccordion,
    toggleAccordion,
    isCheckingStatus,
    paymentStatus,
    isPaid,
    checkStatusNow,
  };
};

export default usePaymentInstructions;
