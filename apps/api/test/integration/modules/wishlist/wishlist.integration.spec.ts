import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { WishlistController } from '../../../../src/modules/wishlist/wishlist.controller';
import { WishlistService } from '../../../../src/modules/wishlist/wishlist.service';
describe('Integrasi HTTP Wishlist', () => {
  let app: INestApplication;
  const service = { get: jest.fn(), toggle: jest.fn() };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [WishlistController],
      providers: [{ provide: WishlistService, useValue: service }],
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
  it('GET /wishlist mengambil wishlist', async () => {
    service.get.mockResolvedValue([]);
    await request(app.getHttpServer()).get('/wishlist').expect(200);
    expect(service.get).toHaveBeenCalledWith(8);
  });
  it('POST /wishlist/toggle menolak productId kosong', async () => {
    await request(app.getHttpServer())
      .post('/wishlist/toggle')
      .send({})
      .expect(400);
  });
  it('POST /wishlist/toggle meneruskan productId valid', async () => {
    service.toggle.mockResolvedValue({ inWishlist: true });
    await request(app.getHttpServer())
      .post('/wishlist/toggle')
      .send({ productId: 4 })
      .expect(200);
    expect(service.toggle).toHaveBeenCalledWith(8, 4);
  });
});
