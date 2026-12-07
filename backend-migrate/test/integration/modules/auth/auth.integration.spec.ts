import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AuthController } from '../../../../src/modules/auth/auth.controller';
import { AuthService } from '../../../../src/modules/auth/auth.service';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

describe('Integrasi HTTP Autentikasi', () => {
  let app: INestApplication;
  const service = {
    register: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: service },
        { provide: ConfigService, useValue: new ConfigService({ jwt: { accessSecret: 'integration-access-secret' } }) },
      ],
    }).compile();
    app = module.createNestApplication();
    app.use(cookieParser());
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

  it('POST /auth/register mengembalikan pengguna dan access token', async () => {
    service.register.mockResolvedValue({
      user: { id: 1, name: 'Pengguna', email: 'user@example.com' },
      accessToken: 'access',
      refreshToken: 'refresh',
    });
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Pengguna',
        email: 'user@example.com',
        password: 'Password123!',
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.status).toBe('success');
        expect(body.payload).toEqual({
          user: { id: 1, name: 'Pengguna', email: 'user@example.com' },
          accessToken: 'access',
        });
      });
  });

  it('POST /auth/register menolak email tidak valid', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Pengguna',
        email: 'bukan-email',
        password: 'Password123!',
      })
      .expect(400);
    expect(service.register).not.toHaveBeenCalled();
  });

  it('POST /auth/login mengembalikan status 2fa jika diperlukan', async () => {
    service.login.mockResolvedValue({
      mfaRequired: true,
      tempToken: 'temp',
      user: { id: 1, email: 'user@example.com' },
    });
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user@example.com', password: 'Password123!' })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe('2fa_required'));
  });

  it('POST /auth/login menolak body tanpa password', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'user@example.com' })
      .expect(400);
    expect(service.login).not.toHaveBeenCalled();
  });

  it('POST /auth/refresh menolak request tanpa cookie refresh', async () => {
    service.refresh.mockRejectedValue(
      new UnauthorizedException('Refresh token tidak ditemukan'),
    );
    await request(app.getHttpServer()).post('/auth/refresh').expect(401);
    expect(service.refresh).toHaveBeenCalledWith(undefined);
  });

  it('POST /auth/logout meneruskan refresh token dari cookie', async () => {
    service.logout.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Cookie', 'refreshToken=refresh-cookie')
      .expect(200);
    expect(service.logout).toHaveBeenCalledWith('refresh-cookie');
  });
});
