import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { PaymentController } from '../../../../src/modules/payment/payment.controller';
import { PaymentService } from '../../../../src/modules/payment/payment.service';
describe('Integrasi HTTP Pembayaran', () => {
  let app: INestApplication;
  const service = {
    create: jest.fn(),
    notification: jest.fn(),
    detail: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [{ provide: PaymentService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: any) => {
          context.switchToHttp().getRequest().user = { id: 8 };
          return true;
        },
      })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });
  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => {
    if (app) await app.close();
  });
  it('POST /payments menolak order id tidak valid', async () => {
    await request(app.getHttpServer())
      .post('/payments')
      .send({ order_id: 0, payment_type: 'snap' })
      .expect(400);
  });
  it('POST /payments/notification memproses callback publik', async () => {
    service.notification.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .post('/payments/notification')
      .send({ order_id: 'ORD-1', transaction_status: 'settlement' })
      .expect(200);
  });
});
