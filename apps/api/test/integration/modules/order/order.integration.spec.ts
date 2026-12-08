import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../src/common/guards/roles.guard';
import { OrderController } from '../../../../src/modules/order/order.controller';
import { OrderService } from '../../../../src/modules/order/order.service';
describe('Integrasi HTTP Pesanan', () => {
  let app: INestApplication;
  const service = {
    create: jest.fn(),
    validatePromo: jest.fn(),
    list: jest.fn(),
    detail: jest.fn(),
    cancel: jest.fn(),
    adminList: jest.fn(),
    updateStatus: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: any) => {
          context.switchToHttp().getRequest().user = { id: 8, role: 'admin' };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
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
  it('POST /orders menolak ongkir negatif', async () => {
    await request(app.getHttpServer())
      .post('/orders')
      .send({ address_id: 4, shipping_cost: -1 })
      .expect(400);
  });
  it('GET /orders/:id meneruskan user dan role', async () => {
    service.detail.mockResolvedValue({ id: 9 });
    await request(app.getHttpServer()).get('/orders/9').expect(200);
    expect(service.detail).toHaveBeenCalledWith(8, 9, 'admin');
  });
  it('PATCH /orders/:id/cancel membatalkan pesanan pengguna', async () => {
    service.cancel.mockResolvedValue({ id: 9, status: 'cancel' });
    await request(app.getHttpServer()).patch('/orders/9/cancel').expect(200);
    expect(service.cancel).toHaveBeenCalledWith(8, 9);
  });
  it('PATCH /orders/:id/status menolak status tidak valid', async () => {
    await request(app.getHttpServer())
      .patch('/orders/9/status')
      .send({ status: 'unknown' })
      .expect(400);
  });
});
