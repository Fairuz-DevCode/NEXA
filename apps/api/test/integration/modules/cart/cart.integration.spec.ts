import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { CartController } from '../../../../src/modules/cart/cart.controller';
import { CartService } from '../../../../src/modules/cart/cart.service';

describe('Integrasi HTTP Keranjang', () => {
  let app: INestApplication;
  const service = {
    get: jest.fn(),
    add: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [CartController],
      providers: [{ provide: CartService, useValue: service }],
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

  it('GET /cart mengembalikan keranjang pengguna terautentikasi', async () => {
    service.get.mockResolvedValue({ id: 3, items: [], total_price: 0 });
    await request(app.getHttpServer()).get('/cart').expect(200);
    expect(service.get).toHaveBeenCalledWith(8);
  });
  it('POST /cart/items memvalidasi ID dan kuantitas', async () => {
    service.add.mockResolvedValue({ id: 9 });
    await request(app.getHttpServer())
      .post('/cart/items')
      .send({ product_id: 2, product_variant_id: 5, quantity: 1 })
      .expect(201);
    expect(service.add).toHaveBeenCalledWith(8, {
      product_id: 2,
      product_variant_id: 5,
      quantity: 1,
    });
  });
  it('POST /cart/items menolak kuantitas nol', async () => {
    await request(app.getHttpServer())
      .post('/cart/items')
      .send({ product_id: 2, quantity: 0 })
      .expect(400);
    expect(service.add).not.toHaveBeenCalled();
  });
  it('PATCH /cart/items/:id memperbarui kuantitas', async () => {
    service.update.mockResolvedValue({ id: 9, quantity: 3 });
    await request(app.getHttpServer())
      .patch('/cart/items/9')
      .send({ quantity: 3 })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(8, 9, 3);
  });
  it('DELETE /cart/items/:id menghapus item', async () => {
    service.remove.mockResolvedValue(undefined);
    await request(app.getHttpServer()).delete('/cart/items/9').expect(200);
    expect(service.remove).toHaveBeenCalledWith(8, 9);
  });
});
