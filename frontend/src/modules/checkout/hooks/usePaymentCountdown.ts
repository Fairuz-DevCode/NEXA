import { useState, useEffect, useCallback } from 'react';
import { PaymentCountdownTimerProps } from '../../../types';

export const usePaymentCountdown = (
  expiryTime?: string | Date | null,
  createdAt?: string | Date | null
) => {
  const calculateTarget = useCallback(() => {
    if (expiryTime) {
      if (expiryTime instanceof Date) return expiryTime.getTime();
      const iso =
        typeof expiryTime === 'string' && expiryTime.includes(' ') && !expiryTime.includes('T')
          ? expiryTime.replace(' ', 'T')
          : String(expiryTime);
      const parsed = new Date(iso).getTime();
      if (!isNaN(parsed) && parsed > Date.now()) return parsed;
    }

    if (createdAt) {
      const created = new Date(createdAt).getTime();
      if (!isNaN(created)) {
        const exp = created + 24 * 60 * 60 * 1000;
        if (exp > Date.now()) return exp;
      }
    }

    return Date.now() + 24 * 60 * 60 * 1000;
  }, [expiryTime, createdAt]);

  const [targetTime, setTargetTime] = useState<number>(calculateTarget);

  useEffect(() => {
    setTargetTime(calculateTarget());
  }, [calculateTarget]);

  const [timeLeft, setTimeLeft] = useState<number>(() =>
    Math.max(0, targetTime - Date.now())
  );

  useEffect(() => {
    const updateTime = () => {
      const remaining = Math.max(0, targetTime - Date.now());
      setTimeLeft(remaining);
      return remaining;
    };

    updateTime();
    const interval = setInterval(() => {
      const remaining = updateTime();
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetTime]);

  const totalSeconds = Math.floor(timeLeft / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const isExpired = timeLeft <= 0;

  const pad = (n: number) => String(n).padStart(2, '0');

  const countdown: PaymentCountdownTimerProps = {
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    isExpired,
  };

  return countdown;
};

export default usePaymentCountdown;
