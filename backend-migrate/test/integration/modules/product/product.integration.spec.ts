import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { ProductController } from '../../../../src/modules/product/product.controller';
import { ProductService } from '../../../../src/modules/product/product.service';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../src/common/guards/roles.guard';
import { CacheService } from '../../../../src/common/services/cache.service';

describe('Integrasi HTTP Produk', () => {
  let app: INestApplication;
  const service = {
    list: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        { provide: ProductService, useValue: service },
        {
          provide: CacheService,
          useValue: { deleteByPattern: jest.fn().mockResolvedValue(undefined) },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: any) => {
          context.switchToHttp().getRequest().user = { id: 1, role: 'admin' };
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
  it('GET /products mengembalikan payload katalog', async () => {
    service.list.mockResolvedValue({
      products: [],
      totalItems: 0,
      page: 1,
      totalPages: 1,
    });
    await request(app.getHttpServer())
      .get('/products?search=hoodie')
      .expect(200)
      .expect(({ body }) => expect(body.payload.totalItems).toBe(0));
  });
  it('POST /products memvalidasi harga dan membuat produk', async () => {
    service.create.mockResolvedValue({ id: 2 });
    await request(app.getHttpServer())
      .post('/products')
      .send({ category_id: 1, name: 'Hoodie', price: 100000 })
      .expect(201);
    expect(service.create).toHaveBeenCalled();
  });
  it('POST /products menolak harga negatif', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ category_id: 1, name: 'Hoodie', price: -1 })
      .expect(400);
  });
  it('GET /products/:id mengambil detail', async () => {
    service.findOne.mockResolvedValue({ id: 2 });
    await request(app.getHttpServer()).get('/products/2').expect(200);
    expect(service.findOne).toHaveBeenCalledWith('2');
  });
});
