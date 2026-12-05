import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../core/prisma/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { compare, hash } from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import crypto from 'node:crypto';

type TokenUser = { id: number; role: string };

@Injectable()
export class AuthService {
  private readonly refreshTtl = 7 * 24 * 60 * 60;
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    this.rejectForbidden(dto.name, dto.email);
    const existing = await this.prisma.users.findFirst({
      where: { email: dto.email.toLowerCase(), deleted_at: null },
      select: { id: true },
    });
    if (existing) throw new ConflictException('Email sudah terdaftar');
    const user = await this.prisma.users.create({
      data: {
        name: dto.name,
        email: dto.email.toLowerCase(),
        password: await hash(dto.password, 10),
      },
      select: { id: true, name: true, email: true, role: true },
    });
    const tokens = await this.issueTokens({
      id: user.id,
      role: user.role ?? 'user',
    });
    return { user: { ...user, role: user.role ?? 'user' }, ...tokens };
  }

  async login(dto: LoginDto): Promise<
    | {
        mfaRequired: true;
        tempToken: string;
        user: { id: number; email: string };
      }
    | {
        mfaRequired: false;
        user: { id: number; name: string; email: string; role: string };
        accessToken: string;
        refreshToken: string;
      }
  > {
    const user = await this.prisma.users.findFirst({
      where: { email: dto.email.toLowerCase(), deleted_at: null },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        is_two_factor_enabled: true,
      },
    });
    if (!user || !(await compare(dto.password, user.password)))
      throw new UnauthorizedException('Email atau password tidak valid');
    if (user.is_two_factor_enabled)
      return {
        mfaRequired: true,
        tempToken: this.sign({ id: user.id, purpose: '2fa' }, '5m'),
        user: { id: user.id, email: user.email },
      };
    const tokens = await this.issueTokens({
      id: user.id,
      role: user.role ?? 'user',
    });
    return {
      mfaRequired: false,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? 'user',
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    if (!refreshToken)
      throw new UnauthorizedException(
        'Refresh token tidak ditemukan atau tidak valid',
      );
    let decoded: TokenUser;
    try {
      decoded = jwt.verify(
        refreshToken,
        this.config.getOrThrow<string>('jwt.refreshSecret'),
        { algorithms: ['HS256'] },
      ) as TokenUser;
    } catch {
      throw new UnauthorizedException(
        'Refresh token tidak valid atau sudah kedaluwarsa',
      );
    }
    const current = await this.findRefreshToken(decoded.id, refreshToken);
    if (!current) {
      await this.revokeAll(decoded.id);
      throw new UnauthorizedException(
        'Sesi telah berakhir. Silakan login kembali',
      );
    }
    const accessToken = this.sign(
      { id: decoded.id, role: decoded.role },
      '15m',
    );
    const newRefreshToken = this.sign(
      { id: decoded.id, role: decoded.role },
      '7d',
    );
    await this.rotateRefreshToken(decoded.id, refreshToken, newRefreshToken);
    return { accessToken, newRefreshToken };
  }

  async logout(refreshToken?: string) {
    if (!refreshToken)
      throw new UnauthorizedException(
        'Sesi tidak ditemukan atau sudah berakhir',
      );
    const token = await this.prisma.refresh_tokens.findFirst({
      where: { token: refreshToken },
      select: { id: true, user_id: true },
    });
    if (token) {
      await this.prisma.refresh_tokens.delete({ where: { id: token.id } });
      await this.redis.del(`refresh_token:${token.user_id}`);
      await this.redis.del(`previous_refresh_token:${token.user_id}`);
    }
  }

  private sign(payload: object, expiresIn: SignOptions['expiresIn']) {
    return jwt.sign(
      payload,
      this.config.getOrThrow<string>('jwt.accessSecret'),
      { expiresIn, algorithm: 'HS256' },
    );
  }
  private async issueTokens(user: TokenUser) {
    const accessToken = this.sign(user, '15m');
    const refreshToken = jwt.sign(
      user,
      this.config.getOrThrow<string>('jwt.refreshSecret'),
      { expiresIn: '7d', algorithm: 'HS256' },
    );
    await this.saveRefreshToken(user.id, refreshToken);
    return { accessToken, refreshToken };
  }
  private async saveRefreshToken(userId: number, token: string) {
    const expiresAt = new Date(Date.now() + this.refreshTtl * 1000);
    await this.redis.set(
      `refresh_token:${userId}`,
      token,
      'EX',
      this.refreshTtl,
    );
    await this.prisma.refresh_tokens.deleteMany({
      where: { OR: [{ user_id: userId }, { expires_at: { lt: new Date() } }] },
    });
    await this.prisma.refresh_tokens.create({
      data: { user_id: userId, token, expires_at: expiresAt },
    });
  }
  private async findRefreshToken(userId: number, token: string) {
    const cached = await this.redis.get(`refresh_token:${userId}`);
    if (cached) return cached === token ? { user_id: userId, token } : null;
    return this.prisma.refresh_tokens.findFirst({
      where: { user_id: userId, token, expires_at: { gt: new Date() } },
    });
  }
  private async rotateRefreshToken(
    userId: number,
    oldToken: string,
    newToken: string,
  ) {
    await this.redis.set(
      `previous_refresh_token:${userId}`,
      oldToken,
      'EX',
      60,
    );
    await this.redis.set(
      `refresh_token:${userId}`,
      newToken,
      'EX',
      this.refreshTtl,
    );
    await this.prisma.refresh_tokens.deleteMany({
      where: { OR: [{ token: oldToken }, { expires_at: { lt: new Date() } }] },
    });
    await this.prisma.refresh_tokens.create({
      data: {
        user_id: userId,
        token: newToken,
        expires_at: new Date(Date.now() + this.refreshTtl * 1000),
      },
    });
  }
  private async revokeAll(userId: number) {
    await this.redis.del(`refresh_token:${userId}`);
    await this.redis.del(`previous_refresh_token:${userId}`);
    await this.prisma.refresh_tokens.deleteMany({ where: { user_id: userId } });
  }
  private rejectForbidden(name: string, email: string) {
    for (const forbidden of ['admin', 'root']) {
      if (
        name.toLowerCase().includes(forbidden) ||
        email.split('@')[0].toLowerCase().includes(forbidden)
      )
        throw new ConflictException(
          `Nama atau email tidak boleh mengandung kata ${forbidden}`,
        );
    }
  }
}
