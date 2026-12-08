import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { RedisService } from '../../../core/redis/redis.service';

const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 hari
const REFRESH_TOKEN_TTL_MS = REFRESH_TOKEN_TTL_SECONDS * 1000;

export interface JwtUserPayload {
  id: number;
  role: string;
}

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly configService: ConfigService,
  ) {}

  generateAccessToken(payload: JwtUserPayload): string {
    return jwt.sign(
      payload,
      this.configService.getOrThrow<string>('jwt.accessSecret'),
      { algorithm: 'HS256', expiresIn: '15m' },
    );
  }

  generateRefreshToken(payload: JwtUserPayload): string {
    return jwt.sign(
      payload,
      this.configService.getOrThrow<string>('jwt.refreshSecret'),
      { algorithm: 'HS256', expiresIn: '7d' },
    );
  }

  generate2FATempToken(userId: number): string {
    return jwt.sign(
      { id: userId, type: '2fa_temp', is2FAChallenge: true },
      this.configService.getOrThrow<string>('jwt.accessSecret'),
      { algorithm: 'HS256', expiresIn: '5m' },
    );
  }

  verifyRefreshToken(token: string): JwtUserPayload | null {
    try {
      return jwt.verify(
        token,
        this.configService.getOrThrow<string>('jwt.refreshSecret'),
        { algorithms: ['HS256'] },
      ) as JwtUserPayload;
    } catch {
      return null;
    }
  }

  verify2FATempToken(token: string): { id: number; type?: string } | null {
    try {
      const decoded = jwt.verify(
        token,
        this.configService.getOrThrow<string>('jwt.accessSecret'),
        { algorithms: ['HS256'] },
      ) as { id: number; type?: string };
      if (decoded.type && decoded.type !== '2fa_temp') return null;
      return decoded;
    } catch {
      return null;
    }
  }

  async issueAuthTokens(user: JwtUserPayload) {
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);
    await this.saveRefreshToken(user.id, refreshToken);
    return { accessToken, refreshToken };
  }

  async saveRefreshToken(userId: number, token: string): Promise<void> {
    try {
      await this.redis.set(
        `refresh_token:${userId}`,
        token,
        'EX',
        REFRESH_TOKEN_TTL_SECONDS,
      );
    } catch (err) {
      this.logger.warn(
        `Redis saveRefreshToken error, fallback to PostgreSQL: ${err}`,
      );
    }

    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    await this.prisma.refresh_tokens.deleteMany({
      where: {
        OR: [{ user_id: userId }, { expires_at: { lt: new Date() } }],
      },
    });

    await this.prisma.refresh_tokens.create({
      data: {
        user_id: userId,
        token,
        expires_at: expiresAt,
      },
    });
  }

  async refresh(
    token: string,
  ): Promise<{ accessToken: string; newRefreshToken: string }> {
    const decoded = this.verifyRefreshToken(token);
    if (!decoded) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokenInDb = await this.findRefreshToken(decoded.id, token);

    if (!tokenInDb) {
      const isGrace = await this.checkGracePeriod(decoded.id, token);
      if (isGrace) {
        const currentToken = await this.getCurrentToken(decoded.id);
        const newAccessToken = this.generateAccessToken({
          id: decoded.id,
          role: decoded.role,
        });
        return {
          accessToken: newAccessToken,
          newRefreshToken: currentToken || token,
        };
      }

      this.logger.warn(
        `Sesi kedaluwarsa atau percobaan reuse token untuk user ID ${decoded.id}. Menutup sesi.`,
      );
      await this.revokeAllUserTokens(decoded.id);
      throw new UnauthorizedException(
        'Sesi Anda telah berakhir. Silakan login kembali.',
      );
    }

    const newAccessToken = this.generateAccessToken({
      id: decoded.id,
      role: decoded.role,
    });

    const newRefreshToken = this.generateRefreshToken({
      id: decoded.id,
      role: decoded.role,
    });

    await this.rotateRefreshToken(decoded.id, token, newRefreshToken);

    return { accessToken: newAccessToken, newRefreshToken };
  }

  async revokeToken(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;

    try {
      const existing = await this.prisma.refresh_tokens.findFirst({
        where: { token: refreshToken },
      });

      if (existing) {
        await this.prisma.refresh_tokens.delete({
          where: { id: existing.id },
        });
        await this.redis.del(`refresh_token:${existing.user_id}`);
        await this.redis.del(`previous_refresh_token:${existing.user_id}`);
      }
    } catch (err) {
      this.logger.warn(`Failed to delete refresh token on logout: ${err}`);
    }
  }

  private async findRefreshToken(userId: number, token: string) {
    try {
      const cachedToken = await this.redis.get(`refresh_token:${userId}`);
      if (cachedToken) {
        return cachedToken === token ? { user_id: userId, token } : null;
      }
    } catch (err) {
      this.logger.warn(
        `Redis findRefreshToken error, fallback to PostgreSQL: ${err}`,
      );
    }

    return this.prisma.refresh_tokens.findFirst({
      where: {
        user_id: userId,
        token,
      },
    });
  }

  private async getCurrentToken(userId: number): Promise<string | null> {
    try {
      const cachedToken = await this.redis.get(`refresh_token:${userId}`);
      if (cachedToken) return cachedToken;
    } catch (err) {
      this.logger.warn(`Redis getCurrentToken error: ${err}`);
    }

    const row = await this.prisma.refresh_tokens.findFirst({
      where: { user_id: userId, expires_at: { gt: new Date() } },
      orderBy: { created_at: 'desc' },
    });

    return row ? row.token : null;
  }

  private async rotateRefreshToken(
    userId: number,
    oldToken: string,
    newToken: string,
  ): Promise<void> {
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    try {
      await this.redis.set(`previous_refresh_token:${userId}`, oldToken, 'EX', 60);
      await this.redis.set(
        `refresh_token:${userId}`,
        newToken,
        'EX',
        REFRESH_TOKEN_TTL_SECONDS,
      );
    } catch (err) {
      this.logger.warn(
        `Redis rotateRefreshToken error, fallback to PostgreSQL: ${err}`,
      );
    }

    await this.prisma.refresh_tokens.deleteMany({
      where: {
        OR: [{ token: oldToken }, { expires_at: { lt: new Date() } }],
      },
    });

    await this.prisma.refresh_tokens.create({
      data: {
        user_id: userId,
        token: newToken,
        expires_at: expiresAt,
      },
    });
  }

  private async checkGracePeriod(
    userId: number,
    token: string,
  ): Promise<boolean> {
    try {
      const prevToken = await this.redis.get(`previous_refresh_token:${userId}`);
      return prevToken === token;
    } catch {
      return false;
    }
  }

  async revokeAllUserTokens(userId: number): Promise<void> {
    try {
      await this.redis.del(`refresh_token:${userId}`);
      await this.redis.del(`previous_refresh_token:${userId}`);
    } catch (err) {
      this.logger.warn(`Redis revokeAllUserTokens error: ${err}`);
    }

    await this.prisma.refresh_tokens.deleteMany({
      where: { user_id: userId },
    });
  }
}