import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { Address } from '../../../types';
import { getAddresses } from '../services/checkoutApi';

export const useCheckoutAddress = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | string | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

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

  const selectedAddress = useMemo(() => {
    return (
      addresses.find((a) => String(a.id) === String(selectedAddressId)) ||
      addresses[0] ||
      null
    );
  }, [addresses, selectedAddressId]);

  const recipientName = useMemo(() => {
    return (
      selectedAddress?.recipient_name ||
      currentUser?.name ||
      currentUser?.username ||
      'Penerima'
    );
  }, [selectedAddress, currentUser]);

  const handleGoToAddressSelection = useCallback(() => {
    navigate('/checkout/address');
  }, [navigate]);

  return {
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    selectedAddress,
    recipientName,
    loadingAddresses,
    handleGoToAddressSelection,
  };
};

export default useCheckoutAddress;
