import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  EmailOtpRequestDto,
  EmailOtpVerifyDto,
  GoogleLoginDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
  TwoFactorLoginDto,
  TwoFactorTokenDto,
} from './dto';
import { AuthService, RequestMeta, TwoFactorService } from './services';

interface HttpRequest {
  headers: Record<string, string | string[] | undefined>;
  cookies?: Record<string, string | undefined>;
  ip?: string;
}

interface HttpResponse {
  cookie(
    name: string,
    val: string,
    options: {
      httpOnly: boolean;
      secure: boolean;
      sameSite: 'strict' | 'lax' | 'none';
      maxAge: number;
    },
  ): unknown;
  clearCookie(name: string): unknown;
}

type AuthenticatedRequest = HttpRequest & {
  user: { id: number; role: string };
};

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly twoFactorService: TwoFactorService,
    private readonly configService: ConfigService,
  ) {}

  private setRefreshTokenCookie(res: HttpResponse, refreshToken: string) {
    const isProd = this.configService.get<string>('nodeEnv') === 'production';
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private getRequestMeta(req: HttpRequest): RequestMeta {
    const ip =
      (req.headers['cf-connecting-ip'] as string) ||
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.ip ||
      'unknown';

    return {
      ip,
      userAgent: req.headers['user-agent'] as string | undefined,
    };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const { user, accessToken, refreshToken } =
      await this.authService.register(dto);
    this.setRefreshTokenCookie(res, refreshToken);
    return { user, accessToken };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const result = await this.authService.login(dto);
    if (!result.mfaRequired && result.refreshToken) {
      this.setRefreshTokenCookie(res, result.refreshToken);
    }
    const { refreshToken: _ignored, ...safeResult } = result;
    return safeResult;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: HttpRequest,
    @Body() dto: RefreshTokenDto,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const token = req.cookies?.refreshToken || dto.refreshToken || '';
    const { accessToken, newRefreshToken } =
      await this.authService.refreshToken(token);
    this.setRefreshTokenCookie(res, newRefreshToken);
    return { accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: HttpRequest,
    @Body() dto: RefreshTokenDto,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const token = req.cookies?.refreshToken || dto.refreshToken || '';
    await this.authService.logout(token);
    res.clearCookie('refreshToken');
    return { loggedOut: true };
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  async googleLogin(
    @Body() dto: GoogleLoginDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.googleLogin(dto, this.getRequestMeta(req));
    this.setRefreshTokenCookie(res, refreshToken);
    return { accessToken, user };
  }

  @Post('2fa/setup')
  @UseGuards(JwtAuthGuard)
  setup2FA(@Req() req: AuthenticatedRequest) {
    return this.twoFactorService.setup(req.user.id);
  }

  @Post('2fa/verify')
  @UseGuards(JwtAuthGuard)
  verifyAndEnable2FA(
    @Req() req: AuthenticatedRequest,
    @Body() dto: TwoFactorTokenDto,
  ) {
    return this.twoFactorService.verifyAndEnable(req.user.id, dto);
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard)
  disable2FA(
    @Req() req: AuthenticatedRequest,
    @Body() dto: TwoFactorTokenDto,
  ) {
    return this.twoFactorService.disable(req.user.id, dto);
  }

  @Post('2fa/login')
  async verify2FALogin(
    @Body() dto: TwoFactorLoginDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const { accessToken, refreshToken, user } =
      await this.twoFactorService.loginWithTotp(dto, this.getRequestMeta(req));
    this.setRefreshTokenCookie(res, refreshToken);
    return { accessToken, user };
  }

  @Post('2fa/email/request')
  requestEmailOtp(@Body() dto: EmailOtpRequestDto, @Req() req: HttpRequest) {
    return this.twoFactorService.requestEmailOtp(dto, this.getRequestMeta(req));
  }

  @Post('2fa/email/verify')
  async verifyEmailOtp(
    @Body() dto: EmailOtpVerifyDto,
    @Req() req: HttpRequest,
    @Res({ passthrough: true }) res: HttpResponse,
  ) {
    const { accessToken, refreshToken, user } =
      await this.twoFactorService.verifyEmailOtp(dto, this.getRequestMeta(req));
    this.setRefreshTokenCookie(res, refreshToken);
    return { accessToken, user };
  }
}