import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../../../core/prisma/prisma.service';
import { AuditService } from '../../../common/services/audit.service';
import { GoogleLoginDto, LoginDto, RegisterDto } from '../dto';
import { TokenService } from './token.service';
import { RequestMeta } from './two-factor.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly auditLog: AuditService,
    private readonly tokenService: TokenService,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get<string>('google.clientId'),
    );
  }

  async register(payload: RegisterDto) {
    const userExists = await this.prisma.users.findFirst({
      where: { email: payload.email, deleted_at: null },
      select: { id: true },
    });

    if (userExists) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);

    const createdUser = await this.prisma.users.create({
      data: {
        name: payload.name,
        email: payload.email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    const user = {
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      role: (createdUser.role as string) || 'user',
    };

    const { accessToken, refreshToken } =
      await this.tokenService.issueAuthTokens({
        id: user.id,
        role: user.role,
      });

    return { user, accessToken, refreshToken };
  }

  async login(payload: LoginDto) {
    const userData = await this.prisma.users.findFirst({
      where: { email: payload.email, deleted_at: null },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        is_two_factor_enabled: true,
      },
    });

    if (!userData) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(payload.password, userData.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (userData.is_two_factor_enabled) {
      const tempToken = this.tokenService.generate2FATempToken(userData.id);
      return {
        mfaRequired: true,
        tempToken,
        user: {
          id: userData.id,
          email: userData.email,
        },
      };
    }

    const user = {
      id: userData.id,
      name: userData.name,
      email: userData.email,
      role: (userData.role as string) || 'user',
    };

    const { accessToken, refreshToken } =
      await this.tokenService.issueAuthTokens({
        id: user.id,
        role: user.role,
      });

    return { mfaRequired: false, user, accessToken, refreshToken };
  }

  async googleLogin(payload: GoogleLoginDto, meta: RequestMeta) {
    const { idToken, accessToken: googleAccessToken } = payload;

    if (!idToken && !googleAccessToken) {
      throw new BadRequestException('Google token is required');
    }

    let email = '';
    let googleId = '';
    let name = 'Google User';

    if (idToken) {
      try {
        const ticket = await this.googleClient.verifyIdToken({
          idToken,
          audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
        });
        const ticketPayload = ticket.getPayload();
        if (ticketPayload && ticketPayload.email) {
          if (!ticketPayload.email_verified) {
            throw new ForbiddenException('Google account email is not verified');
          }
          email = ticketPayload.email.toLowerCase();
          googleId = ticketPayload.sub;
          name = ticketPayload.name || 'Google User';
        }
      } catch (err) {
        if (err instanceof HttpException) throw err;
        // Fallback jika token yang dikirim adalah OAuth2 access_token
      }
    }

    if (!email && (googleAccessToken || idToken)) {
      const tokenToFetch = googleAccessToken || idToken;
      try {
        const userInfoRes = await fetch(
          'https://www.googleapis.com/oauth2/v3/userinfo',
          {
            headers: { Authorization: `Bearer ${tokenToFetch}` },
          },
        );
        if (userInfoRes.ok) {
          const info = (await userInfoRes.json()) as {
            email?: string;
            email_verified?: boolean;
            sub?: string;
            name?: string;
          };
          if (info.email_verified === false) {
            throw new ForbiddenException('Google account email is not verified');
          }
          email = info.email?.toLowerCase() ?? '';
          googleId = info.sub ?? '';
          name = info.name || 'Google User';
        }
      } catch (err) {
        if (err instanceof HttpException) throw err;
        this.logger.warn(`Failed to fetch Google userinfo: ${err}`);
      }
    }

    if (!email) {
      throw new BadRequestException('Could not retrieve profile from Google');
    }

    let user = await this.prisma.users.findFirst({
      where: {
        OR: [{ google_id: googleId }, { email }],
      },
    });

    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const randomSecret = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomSecret, 10);

      try {
        user = await this.prisma.users.create({
          data: {
            name,
            email,
            password: hashedPassword,
            google_id: googleId,
            role: 'user',
          },
        });
      } catch (err: any) {
        if (err.code === 'P2002') {
          user = await this.prisma.users.findFirst({
            where: { OR: [{ google_id: googleId }, { email }] },
          });
          if (!user) throw err;
        } else {
          throw err;
        }
      }
    } else if (!user.google_id) {
      user = await this.prisma.users.update({
        where: { id: user.id },
        data: { google_id: googleId },
      });
    }

    const userRole = (user.role as string) || 'user';
    const { accessToken, refreshToken } =
      await this.tokenService.issueAuthTokens({
        id: user.id,
        role: userRole,
      });

    await this.auditLog.record({
      userId: user.id,
      action: isNewUser ? 'AUTH_GOOGLE_REGISTER' : 'AUTH_GOOGLE_LOGIN',
      method: 'POST',
      path: '/api/auth/google',
      statusCode: 200,
      ip: meta.ip,
      details: {
        email: user.email,
        google_id: googleId,
        is_new_user: isNewUser,
      },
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

  refreshToken(token: string) {
    return this.tokenService.refresh(token);
  }

  logout(refreshToken?: string) {
    return this.tokenService.revokeToken(refreshToken);
  }
}