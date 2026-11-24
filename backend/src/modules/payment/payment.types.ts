export interface CreatePaymentDTO {
  order_id: number;
  payment_type: string;
}

export interface PaymentResponse {
  id: number;
  order_id: number;
  order_status?: string;
  payment_type: string;
  transaction_status: string;
  payment_url: string;
  transaction_order_id?: string;
  snap_token?: string;
  va_number?: string;
  bank?: string;
  bill_key?: string;
  biller_code?: string;
  qr_code_url?: string;
  expiry_time?: string;
  gross_amount?: number;
  created_at: Date;
}
