export interface MidtransCustomerDetailsDto {
  first_name: string;
  email?: string;
  phone: string;
}

export interface MidtransChargeDto {
  paymentType: string;
  transactionOrderId: string;
  grossAmount: number;
  customerDetails: MidtransCustomerDetailsDto;
}

export interface MidtransChargeResultDto {
  paymentUrl: string;
  snapToken: string;
  vaNumber: string;
  bankName: string;
  billKey: string;
  billerCode: string;
  qrCodeUrl: string;
  expiryTime: string;
}

export interface MidtransVerifySignatureDto {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}
