export interface Address {
  id?: number | string;
  user_id?: number | string;
  label: string;
  recipient_name?: string | null;
  phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string | null;
  country: string;
  postal_code: string;
  courier_notes?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_default?: boolean;
}

export interface AddressFormData {
  label: string;
  recipient_name?: string;
  phone: string;
  street_address: string;
  district?: string;
  city: string;
  province?: string;
  country: string;
  postal_code: string;
  courier_notes?: string;
  is_default?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export interface SelectedLocationData {
  latitude: number;
  longitude: number;
  street_address?: string;
  city?: string;
  postal_code?: string;
}

export interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: number | string | null;
  onSelectAddress?: (id: number | string) => void;
}
