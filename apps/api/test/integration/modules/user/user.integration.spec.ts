import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../../../../src/common/guards/jwt-auth.guard';
import { UserController } from '../../../../src/modules/user/user.controller';
import { UserService } from '../../../../src/modules/user/user.service';

describe('Integrasi HTTP Pengguna', () => {
  let app: INestApplication;
  const service = {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    updateAvatar: jest.fn(),
    changePassword: jest.fn(),
    getSessions: jest.fn(),
    logoutAll: jest.fn(),
    getVouchers: jest.fn(),
    exportData: jest.fn(),
    deleteAccount: jest.fn(),
    submitFeedback: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: service }],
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

  it('GET /users/me mengembalikan profil pengguna', async () => {
    service.getProfile.mockResolvedValue({ id: 8, name: 'Pengguna' });
    await request(app.getHttpServer())
      .get('/users/me')
      .expect(200)
      .expect(({ body }) =>
        expect(body.payload).toEqual({ id: 8, name: 'Pengguna' }),
      );
    expect(service.getProfile).toHaveBeenCalledWith(8);
  });

  it('PATCH /users/me meneruskan data yang valid', async () => {
    service.updateProfile.mockResolvedValue({ id: 8, name: 'Nama Baru' });
    await request(app.getHttpServer())
      .patch('/users/me')
      .send({ name: 'Nama Baru' })
      .expect(200);
    expect(service.updateProfile).toHaveBeenCalledWith(8, {
      name: 'Nama Baru',
    });
  });

  it('PATCH /users/me menolak jenis kelamin yang tidak didukung', async () => {
    await request(app.getHttpServer())
      .patch('/users/me')
      .send({ gender: 'lainnya' })
      .expect(400);
    expect(service.updateProfile).not.toHaveBeenCalled();
  });

  it('GET /users/me/sessions mengembalikan ringkasan sesi', async () => {
    service.getSessions.mockResolvedValue([{ id: 1 }]);
    await request(app.getHttpServer())
      .get('/users/me/sessions')
      .expect(200)
      .expect(({ body }) =>
        expect(body.payload).toEqual({
          activeCount: 1,
          httpOnlyCookieActive: false,
          sessions: [{ id: 1 }],
        }),
      );
  });

  it('POST /users/me/feedback menolak pesan kosong', async () => {
    await request(app.getHttpServer())
      .post('/users/me/feedback')
      .send({ message: '' })
      .expect(400);
    expect(service.submitFeedback).not.toHaveBeenCalled();
  });

  it('POST /users/me/feedback menyimpan masukan valid', async () => {
    service.submitFeedback.mockResolvedValue({ id: 4 });
    await request(app.getHttpServer())
      .post('/users/me/feedback')
      .send({ message: 'Terima kasih', category: 'Layanan', rating: 5 })
      .expect(201);
    expect(service.submitFeedback).toHaveBeenCalledWith(8, {
      message: 'Terima kasih',
      category: 'Layanan',
      rating: 5,
    });
  });
});
