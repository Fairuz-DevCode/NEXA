import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
// midtrans-client does not expose stable TypeScript declarations.
import midtransClient from 'midtrans-client';
import {
  MidtransChargeDto,
  MidtransChargeResultDto,
  MidtransVerifySignatureDto,
} from './dto';

@Injectable()
export class MidtransService {
  private readonly logger = new Logger(MidtransService.name);
  private readonly serverKey: string;
  readonly snap: any;
  readonly coreApi: any;

  constructor(config: ConfigService) {
    this.serverKey = config.getOrThrow<string>('midtrans.serverKey');
    const options = {
      isProduction: config.getOrThrow<boolean>('midtrans.isProduction'),
      serverKey: this.serverKey,
      clientKey: config.getOrThrow<string>('midtrans.clientKey'),
    };
    this.snap = new midtransClient.Snap(options);
    this.coreApi = new midtransClient.CoreApi(options);
  }

  isConfigured(): boolean {
    return Boolean(
      this.serverKey &&
        !this.serverKey.includes('xxxx') &&
        this.serverKey !== 'SB-Mid-server-placeholder',
    );
  }

  verifySignature(params: MidtransVerifySignatureDto): boolean {
    const hash = crypto
      .createHash('sha512')
      .update(
        `${params.orderId}${params.statusCode}${params.grossAmount}${this.serverKey}`,
      )
      .digest('hex');
    return hash === params.signatureKey;
  }

  async getTransactionStatus(transactionOrderId: string): Promise<{
    transaction_status?: string;
    fraud_status?: string;
    order_id?: string;
  } | null> {
    if (!this.isConfigured()) return null;
    try {
      return await this.coreApi.transaction.status(transactionOrderId);
    } catch (err) {
      this.logger.warn(
        `Midtrans status check failed for ${transactionOrderId}: ${err}`,
      );
      return null;
    }
  }

  async charge(params: MidtransChargeDto): Promise<MidtransChargeResultDto> {
    const { paymentType, transactionOrderId, grossAmount, customerDetails } =
      params;

    let paymentUrl = '';
    let snapToken = '';
    let vaNumber = '';
    let bankName = '';
    let billKey = '';
    let billerCode = '';
    let qrCodeUrl = '';
    let expiryTime = '';

    try {
      // 1. DIRECT CORE API: Bank Transfer (BCA, BNI, BRI, Permata, CIMB, Manual)
      if (
        paymentType === 'bca_va' ||
        paymentType === 'bni_va' ||
        paymentType === 'bri_va' ||
        paymentType === 'permata_va' ||
        paymentType === 'cimb_va' ||
        paymentType.startsWith('manual_')
      ) {
        const bank = paymentType.replace('_va', '').replace('manual_', '');
        bankName = bank.toUpperCase();

        const chargeRes = await this.coreApi.charge({
          payment_type: 'bank_transfer',
          transaction_details: {
            order_id: transactionOrderId,
            gross_amount: grossAmount,
          },
          bank_transfer: {
            bank:
              bank === 'cimb'
                ? 'cimb'
                : bank === 'permata'
                  ? 'permata'
                  : bank,
          },
          customer_details: customerDetails,
        });

        if (chargeRes.va_numbers && chargeRes.va_numbers.length > 0) {
          vaNumber = chargeRes.va_numbers[0].va_number;
        } else if (chargeRes.permata_va_number) {
          vaNumber = chargeRes.permata_va_number;
        }

        expiryTime = chargeRes.expiry_time || '';
        paymentUrl = JSON.stringify({
          payment_type: paymentType,
          transaction_order_id: transactionOrderId,
          bank: bankName,
          va_number: vaNumber,
          expiry_time: expiryTime,
        });
      }
      // 2. DIRECT CORE API: Mandiri Bill Payment
      else if (paymentType === 'mandiri_bill') {
        bankName = 'MANDIRI';
        const chargeRes = await this.coreApi.charge({
          payment_type: 'echannel',
          transaction_details: {
            order_id: transactionOrderId,
            gross_amount: grossAmount,
          },
          echannel: {
            bill_info1: 'Pembayaran:',
            bill_info2: 'Streetwear Order',
          },
          customer_details: customerDetails,
        });

        billKey = chargeRes.bill_key || '';
        billerCode = chargeRes.biller_code || '70012';
        expiryTime = chargeRes.expiry_time || '';
        paymentUrl = JSON.stringify({
          payment_type: paymentType,
          transaction_order_id: transactionOrderId,
          bank: bankName,
          bill_key: billKey,
          biller_code: billerCode,
          expiry_time: expiryTime,
        });
      }
      // 3. DIRECT CORE API: QRIS
      else if (paymentType === 'qris') {
        const chargeRes = await this.coreApi.charge({
          payment_type: 'qris',
          transaction_details: {
            order_id: transactionOrderId,
            gross_amount: grossAmount,
          },
          customer_details: customerDetails,
        });

        const qrAction = chargeRes.actions?.find(
          (a: { name: string; url: string }) => a.name === 'generate-qr-code',
        );
        qrCodeUrl = qrAction?.url || '';
        expiryTime = chargeRes.expiry_time || '';
        paymentUrl = JSON.stringify({
          payment_type: paymentType,
          transaction_order_id: transactionOrderId,
          qr_code_url: qrCodeUrl,
          expiry_time: expiryTime,
        });
      }
      // 4. Default / Snap Gateway fallback
      else {
        const transaction = await this.snap.createTransaction({
          transaction_details: {
            order_id: transactionOrderId,
            gross_amount: grossAmount,
          },
          customer_details: customerDetails,
          credit_card: {
            secure: true,
          },
        });
        paymentUrl = transaction.redirect_url;
        snapToken = transaction.token;
      }

      return {
        paymentUrl,
        snapToken,
        vaNumber,
        bankName,
        billKey,
        billerCode,
        qrCodeUrl,
        expiryTime,
      };
    } catch (midtransErr: any) {
      this.logger.error(`Midtrans charge error: ${midtransErr}`);
      const errorMessage =
        midtransErr?.ApiResponse?.status_message ||
        midtransErr?.message ||
        'Gagal memproses transaksi ke Midtrans';
      throw new BadGatewayException(`Midtrans Error: ${errorMessage}`);
    }
  }
}
