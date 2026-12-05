import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CategoryController } from '../../../../src/modules/category/category.controller';
import { CategoryService } from '../../../../src/modules/category/category.service';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../src/common/guards/roles.guard';
import { CacheService } from '../../../../src/common/services/cache.service';

describe('Integrasi HTTP Kategori', () => {
  let app: INestApplication;
  const service = { getAll: jest.fn(), create: jest.fn(), remove: jest.fn() };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [
        { provide: CategoryService, useValue: service },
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
  beforeEach(() => {
    jest.clearAllMocks();
    const cache = app.get(CacheService) as any;
    cache.deleteByPattern.mockResolvedValue(undefined);
  });
  afterAll(async () => {
    if (app) await app.close();
  });

  it('GET /categories membungkus daftar kategori', async () => {
    service.getAll.mockResolvedValue([
      { id: 1, name: 'Atasan', slug: 'atasan', parent_id: null },
    ]);
    await request(app.getHttpServer())
      .get('/categories')
      .expect(200)
      .expect(({ body }) => expect(body.payload.categories).toHaveLength(1));
  });
  it('POST /categories menerima DTO kategori valid', async () => {
    service.create.mockResolvedValue({
      id: 2,
      name: 'Sepatu',
      slug: 'sepatu',
      parent_id: null,
    });
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: ' Sepatu ', slug: 'SEPATU' })
      .expect(201);
    expect(service.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Sepatu', slug: 'sepatu' }),
    );
  });
  it('POST /categories menolak properti yang tidak dikenal', async () => {
    await request(app.getHttpServer())
      .post('/categories')
      .send({ name: 'Sepatu', slug: 'sepatu', invalid: true })
      .expect(400);
  });
  it('DELETE /categories/:id melakukan soft delete melalui service', async () => {
    service.remove.mockResolvedValue(undefined);
    await request(app.getHttpServer()).delete('/categories/2').expect(200);
    expect(service.remove).toHaveBeenCalledWith(2);
  });
});
