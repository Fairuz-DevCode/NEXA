import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { Address } from '../../../types';

interface UseAddressSelectorParams {
  addresses: Address[];
  selectedAddressId?: number | string | null;
}

export const useAddressSelector = ({
  addresses,
  selectedAddressId,
}: UseAddressSelectorParams) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const selectedAddress =
    addresses.find((a) => String(a.id) === String(selectedAddressId)) ||
    addresses[0] ||
    null;

  const handleGoToAddressSelection = () => {
    navigate('/checkout/address');
  };

  const recipientName =
    currentUser?.username || currentUser?.name || 'Penerima';

  return {
    selectedAddress,
    recipientName,
    handleGoToAddressSelection,
  };
};

export default useAddressSelector;
