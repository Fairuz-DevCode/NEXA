import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import nodemailer from 'nodemailer';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { RedisService } from '../../../core/redis/redis.service';
import { AuditService } from '../../../common/services/audit.service';
import {
  EmailOtpRequestDto,
  EmailOtpVerifyDto,
  TwoFactorLoginDto,
  TwoFactorTokenDto,
} from '../dto';
import { TokenService } from './token.service';

export interface RequestMeta {
  ip: string;
  userAgent?: string;
}

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly auditLog: AuditService,
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
  ) {}

  private encryptSecret(plain: string): string {
    const key = crypto
      .createHash('sha256')
      .update(this.configService.getOrThrow<string>('jwt.accessSecret'))
      .digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([
      cipher.update(plain, 'utf8'),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
  }

  private decryptSecret(stored?: string | null): string | null {
    if (!stored) return null;
    const parts = stored.split(':');
    if (parts.length !== 3) return stored;
    try {
      const key = crypto
        .createHash('sha256')
        .update(this.configService.getOrThrow<string>('jwt.accessSecret'))
        .digest();
      const [ivHex, tagHex, dataHex] = parts;
      const decipher = crypto.createDecipheriv(
        'aes-256-gcm',
        key,
        Buffer.from(ivHex, 'hex'),
      );
      decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
      return Buffer.concat([
        decipher.update(Buffer.from(dataHex, 'hex')),
        decipher.final(),
      ]).toString('utf8');
    } catch {
      return null;
    }
  }

  private async sendEmailOtp(params: {
    to: string;
    name: string;
    code: string;
  }) {
    const host = this.configService.get<string>('smtp.host');
    if (!host) {
      this.logger.warn(`SMTP not configured; skipping OTP email to ${params.to}`);
      return;
    }
    const transporter = nodemailer.createTransport({
      host,
      port: this.configService.get<number>('smtp.port') ?? 587,
      auth: {
        user: this.configService.get<string>('smtp.user'),
        pass: this.configService.get<string>('smtp.pass'),
      },
    });
    await transporter.sendMail({
      from: this.configService.get<string>('smtp.from') || 'noreply@nexa.com',
      to: params.to,
      subject: 'Your 2FA Verification Code',
      text: `Hello ${params.name}, your verification code is: ${params.code}`,
    });
  }

  async setup(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const secret = authenticator.generateSecret();
    const otpAuthUrl = authenticator.keyuri(
      user.email,
      'Streetwear Store',
      secret,
    );
    const qrCodeDataUrl = await QRCode.toDataURL(otpAuthUrl);

    await this.prisma.users.update({
      where: { id: userId },
      data: { two_factor_secret: this.encryptSecret(secret) },
    });

    return {
      manualKey: secret,
      qrCode: qrCodeDataUrl,
    };
  }

  async verifyAndEnable(userId: number, payload: TwoFactorTokenDto) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { two_factor_secret: true },
    });

    const secret = this.decryptSecret(user?.two_factor_secret);
    if (!secret) {
      throw new BadRequestException('Please run /2fa/setup first');
    }

    const isValid = authenticator.verify({ token: payload.token, secret });
    if (!isValid) {
      throw new BadRequestException('Invalid 2FA code. Please try again.');
    }

    await this.prisma.users.update({
      where: { id: userId },
      data: { is_two_factor_enabled: true },
    });

    return { enabled: true };
  }

  async disable(userId: number, payload: TwoFactorTokenDto) {
    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { two_factor_secret: true, is_two_factor_enabled: true },
    });

    if (!user || !user.is_two_factor_enabled || !user.two_factor_secret) {
      throw new BadRequestException('2FA is not enabled on this account');
    }

    const decryptedSecret = this.decryptSecret(user.two_factor_secret);
    if (!decryptedSecret) {
      throw new BadRequestException('Invalid 2FA secret');
    }

    const isValid = authenticator.verify({
      token: payload.token,
      secret: decryptedSecret,
    });
    if (!isValid) {
      throw new BadRequestException('Invalid 2FA code');
    }

    await this.prisma.users.update({
      where: { id: userId },
      data: {
        is_two_factor_enabled: false,
        two_factor_secret: null,
      },
    });

    return { enabled: false };
  }

  async loginWithTotp(payload: TwoFactorLoginDto, meta: RequestMeta) {
    const tempPayload = this.tokenService.verify2FATempToken(payload.tempToken);
    if (!tempPayload || !tempPayload.id) {
      throw new UnauthorizedException(
        'Invalid or expired 2FA session. Please log in again.',
      );
    }

    const userId = tempPayload.id;

    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        two_factor_secret: true,
        is_two_factor_enabled: true,
      },
    });

    if (!user || !user.is_two_factor_enabled || !user.two_factor_secret) {
      throw new BadRequestException('2FA is not enabled on this account');
    }

    const decryptedSecret = this.decryptSecret(user.two_factor_secret);
    if (!decryptedSecret) {
      throw new BadRequestException('Invalid 2FA secret configuration');
    }

    const isValid = authenticator.verify({
      token: payload.token,
      secret: decryptedSecret,
    });
    if (!isValid) {
      throw new BadRequestException(
        'Invalid 2FA code. Please check your authenticator app.',
      );
    }

    // Anti-Replay Protection (60s)
    const replayKey = `2fa_used:${userId}:${payload.token}`;
    const wasAlreadyUsed = await this.redis.set(replayKey, '1', 'EX', 60, 'NX');
    if (!wasAlreadyUsed) {
      throw new BadRequestException(
        'This 2FA code has already been used. Please wait for the next code.',
      );
    }

    const userRole = (user.role as string) || 'user';
    const { accessToken, refreshToken } =
      await this.tokenService.issueAuthTokens({
        id: user.id,
        role: userRole,
      });

    await this.auditLog.record({
      userId: user.id,
      action: 'AUTH_2FA_LOGIN_SUCCESS',
      method: 'POST',
      path: '/api/auth/2fa/login',
      statusCode: 200,
      ip: meta.ip,
      details: { email: user.email },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async requestEmailOtp(payload: EmailOtpRequestDto, meta: RequestMeta) {
    const tempPayload = this.tokenService.verify2FATempToken(payload.tempToken);
    if (!tempPayload || !tempPayload.id) {
      throw new UnauthorizedException(
        'Invalid or expired 2FA session. Please log in again.',
      );
    }

    const userId = tempPayload.id;

    const cooldownKey = `email_otp_cooldown:${userId}`;
    const isCoolingDown = await this.redis.get(cooldownKey);
    if (isCoolingDown) {
      throw new HttpException(
        'Mohon tunggu 60 detik sebelum meminta kode baru ke email.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpKey = `email_otp:${userId}`;

    await this.redis.set(otpKey, otpCode, 'EX', 300);
    await this.redis.set(cooldownKey, '1', 'EX', 60);

    await this.sendEmailOtp({
      to: user.email,
      name: user.name,
      code: otpCode,
    });

    await this.auditLog.record({
      userId: user.id,
      action: 'AUTH_2FA_EMAIL_OTP_REQUESTED',
      method: 'POST',
      path: '/api/auth/2fa/email/request',
      statusCode: 200,
      ip: meta.ip,
      details: { email: user.email },
    });

    return { email: user.email };
  }

  async verifyEmailOtp(payload: EmailOtpVerifyDto, meta: RequestMeta) {
    const tempPayload = this.tokenService.verify2FATempToken(payload.tempToken);
    if (!tempPayload || !tempPayload.id) {
      throw new UnauthorizedException(
        'Invalid or expired 2FA session. Please log in again.',
      );
    }

    const userId = tempPayload.id;
    const otpKey = `email_otp:${userId}`;
    const storedOtp = await this.redis.get(otpKey);

    if (!storedOtp) {
      throw new BadRequestException(
        'Kode verifikasi email telah kedaluwarsa atau belum diminta. Silakan minta kode baru.',
      );
    }

    if (storedOtp !== payload.code) {
      throw new BadRequestException(
        'Kode verifikasi email salah. Silakan periksa kembali.',
      );
    }

    await this.redis.del(otpKey);

    const user = await this.prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const userRole = (user.role as string) || 'user';
    const { accessToken, refreshToken } =
      await this.tokenService.issueAuthTokens({
        id: user.id,
        role: userRole,
      });

    await this.auditLog.record({
      userId: user.id,
      action: 'AUTH_2FA_EMAIL_LOGIN_SUCCESS',
      method: 'POST',
      path: '/api/auth/2fa/email/verify',
      statusCode: 200,
      ip: meta.ip,
      details: { email: user.email },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}