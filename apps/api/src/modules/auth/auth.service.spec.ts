import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { hash } from 'bcryptjs';
import jwt from 'jsonwebtoken';

describe('AuthService', () => {
  const prisma: any = {
    users: { findFirst: jest.fn(), create: jest.fn() },
    refresh_tokens: {
      findFirst: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
  };
  const redis: any = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
  const config: any = {
    getOrThrow: jest.fn((key: string) =>
      key === 'jwt.refreshSecret'
        ? 'refresh-secret-test'
        : 'access-secret-test',
    ),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    redis.get.mockResolvedValue(null);
    service = new AuthService(prisma, redis, config);
  });

  it('menolak registrasi dengan nama yang mengandung kata terlarang', async () => {
    await expect(
      service.register({
        name: 'admin palsu',
        email: 'user@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('menolak registrasi dengan email yang sudah terdaftar', async () => {
    prisma.users.findFirst.mockResolvedValue({ id: 1 });
    await expect(
      service.register({
        name: 'Pengguna',
        email: 'user@example.com',
        password: 'Password123!',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('mendaftarkan pengguna baru dan menerbitkan token', async () => {
    prisma.users.findFirst.mockResolvedValue(null);
    prisma.users.create.mockResolvedValue({
      id: 9,
      name: 'Pengguna',
      email: 'user@example.com',
      role: 'user',
    });
    prisma.refresh_tokens.create.mockResolvedValue({ id: 1 });
    const result = await service.register({
      name: 'Pengguna',
      email: 'User@Example.com',
      password: 'Password123!',
    });
    expect(prisma.users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ email: 'user@example.com' }),
      }),
    );
    expect(result.user.id).toBe(9);
    expect(result.accessToken).toBeTruthy();
    expect(redis.set).toHaveBeenCalledWith(
      'refresh_token:9',
      expect.any(String),
      'EX',
      604800,
    );
  });

  it('menolak login dengan kredensial yang salah', async () => {
    prisma.users.findFirst.mockResolvedValue(null);
    await expect(
      service.login({ email: 'user@example.com', password: 'salah' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('meminta 2FA jika akun mengaktifkannya', async () => {
    prisma.users.findFirst.mockResolvedValue({
      id: 9,
      name: 'Pengguna',
      email: 'user@example.com',
      password: await hash('Password123!', 4),
      role: 'user',
      is_two_factor_enabled: true,
    });
    const result = await service.login({
      email: 'user@example.com',
      password: 'Password123!',
    });
    expect(result.mfaRequired).toBe(true);
    expect(result).toHaveProperty('tempToken');
  });

  it('mengembalikan token saat login tanpa 2FA', async () => {
    prisma.users.findFirst.mockResolvedValue({
      id: 9,
      name: 'Pengguna',
      email: 'user@example.com',
      password: await hash('Password123!', 4),
      role: 'user',
      is_two_factor_enabled: false,
    });
    prisma.refresh_tokens.create.mockResolvedValue({ id: 1 });
    const result = await service.login({
      email: 'user@example.com',
      password: 'Password123!',
    });
    expect(result.mfaRequired).toBe(false);
    expect(result).toHaveProperty('accessToken');
    expect(result).toHaveProperty('refreshToken');
  });

  it('menolak refresh tanpa token', async () => {
    await expect(service.refresh('')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('menolak refresh token yang tidak valid', async () => {
    await expect(service.refresh('token-palsu')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('merotasikan refresh token dan menyimpan token baru', async () => {
    const token = jwt.sign({ id: 9, role: 'user' }, 'refresh-secret-test', {
      expiresIn: '7d',
      algorithm: 'HS256',
    });
    redis.get.mockResolvedValue(token);
    prisma.refresh_tokens.create.mockResolvedValue({ id: 2 });
    const result = await service.refresh(token);
    expect(result.accessToken).toBeTruthy();
    expect(result.newRefreshToken).not.toBe(token);
    expect(redis.set).toHaveBeenCalledWith(
      'previous_refresh_token:9',
      token,
      'EX',
      60,
    );
  });

  it('mencabut semua sesi jika refresh token tidak dikenal', async () => {
    const token = jwt.sign({ id: 9, role: 'user' }, 'refresh-secret-test', {
      expiresIn: '7d',
      algorithm: 'HS256',
    });
    redis.get.mockResolvedValue('token-lain');
    await expect(service.refresh(token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(prisma.refresh_tokens.deleteMany).toHaveBeenCalledWith({
      where: { user_id: 9 },
    });
  });

  it('menghapus refresh token saat logout', async () => {
    prisma.refresh_tokens.findFirst.mockResolvedValue({ id: 4, user_id: 9 });
    await service.logout('refresh-token');
    expect(prisma.refresh_tokens.delete).toHaveBeenCalledWith({
      where: { id: 4 },
    });
    expect(redis.del).toHaveBeenCalledWith('refresh_token:9');
    expect(redis.del).toHaveBeenCalledWith('previous_refresh_token:9');
  });
});
