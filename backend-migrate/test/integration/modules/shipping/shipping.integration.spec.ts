import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../src/common/guards/roles.guard';
import { ShippingController } from '../../../../src/modules/shipping/shipping.controller';
import { ShippingService } from '../../../../src/modules/shipping/shipping.service';
describe('Integrasi HTTP Pengiriman', () => {
  let app: INestApplication;
  const service = {
    calculate: jest.fn(),
    update: jest.fn(),
    get: jest.fn(),
    complete: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ShippingController],
      providers: [{ provide: ShippingService, useValue: service }],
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
  it('POST /shipping/calculate meneruskan permintaan ke service', async () => {
    service.calculate.mockResolvedValue({ options: [] });
    await request(app.getHttpServer())
      .post('/shipping/calculate')
      .send({})
      .expect(200);
    expect(service.calculate).toHaveBeenCalledWith({});
  });
  it('GET /shipping/order/:id meneruskan kepemilikan', async () => {
    service.get.mockResolvedValue({ order_id: 3 });
    await request(app.getHttpServer()).get('/shipping/order/3').expect(200);
    expect(service.get).toHaveBeenCalledWith(8, 3, 'admin');
  });
  it('PATCH /shipping/order/:id menerima pembaruan valid', async () => {
    service.update.mockResolvedValue({ order_id: 3 });
    await request(app.getHttpServer())
      .patch('/shipping/order/3')
      .send({
        courier: 'JNE',
        tracking_number: 'ABC',
        shipping_status: 'shipped',
      })
      .expect(200);
  });
});
