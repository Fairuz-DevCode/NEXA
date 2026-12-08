import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { ReviewController } from '../../../../src/modules/review/review.controller';
import { ReviewService } from '../../../../src/modules/review/review.service';
describe('Integrasi HTTP Review', () => {
  let app: INestApplication;
  const service = { get: jest.fn(), create: jest.fn() };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ReviewController],
      providers: [{ provide: ReviewService, useValue: service }],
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
  it('GET /products/:id/reviews mengembalikan review', async () => {
    service.get.mockResolvedValue({ stats: {}, reviews: [] });
    await request(app.getHttpServer()).get('/products/2/reviews').expect(200);
  });
  it('POST /products/:id/reviews menolak rating di luar rentang', async () => {
    await request(app.getHttpServer())
      .post('/products/2/reviews')
      .send({ rating: 6 })
      .expect(400);
  });
  it('POST /products/:id/reviews menyimpan rating valid', async () => {
    service.create.mockResolvedValue({ id: 1 });
    await request(app.getHttpServer())
      .post('/products/2/reviews')
      .send({ rating: 5, comment: 'Bagus' })
      .expect(201);
    expect(service.create).toHaveBeenCalledWith(8, 2, {
      rating: 5,
      comment: 'Bagus',
    });
  });
});
