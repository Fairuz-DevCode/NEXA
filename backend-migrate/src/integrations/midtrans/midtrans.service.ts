import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// midtrans-client does not expose stable TypeScript declarations.
import midtransClient from 'midtrans-client';

@Injectable()
export class MidtransService {
  readonly snap: any;
  readonly coreApi: any;

  constructor(config: ConfigService) {
    const options = {
      isProduction: config.getOrThrow<boolean>('midtrans.isProduction'),
      serverKey: config.getOrThrow<string>('midtrans.serverKey'),
      clientKey: config.getOrThrow<string>('midtrans.clientKey'),
    };
    this.snap = new midtransClient.Snap(options);
    this.coreApi = new midtransClient.CoreApi(options);
  }
}
