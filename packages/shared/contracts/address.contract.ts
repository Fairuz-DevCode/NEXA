export interface CreateAddressRequest {
  label: string;
  recipient_name?: string | null;
  phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string | null;
  country?: string;
  postal_code: string;
  courier_notes?: string | null;
  is_default?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export type UpdateAddressRequest = Partial<CreateAddressRequest>;
