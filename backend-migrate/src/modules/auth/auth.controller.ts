import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

type CookieRequest = { cookies?: Record<string, string> };

@Controller('auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}
  private cookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite:
        process.env.NODE_ENV === 'production'
          ? ('strict' as const)
          : ('lax' as const),
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.service.register(dto);
    response.cookie('refreshToken', result.refreshToken, this.cookieOptions());
    return {
      status: 'success',
      message: 'Registrasi berhasil',
      payload: { user: result.user, accessToken: result.accessToken },
    };
  }
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.service.login(dto);
    if (result.mfaRequired)
      return {
        status: '2fa_required',
        message: 'Kode autentikasi dua faktor diperlukan',
        payload: {
          mfaRequired: true,
          tempToken: result.tempToken,
          user: result.user,
        },
      };
    response.cookie('refreshToken', result.refreshToken, this.cookieOptions());
    return {
      status: 'success',
      message: 'Login berhasil',
      payload: { user: result.user, accessToken: result.accessToken },
    };
  }
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.service.refresh(
      request.cookies?.refreshToken as string,
    );
    response.cookie(
      'refreshToken',
      result.newRefreshToken,
      this.cookieOptions(),
    );
    return {
      status: 'success',
      message: 'Token akses berhasil diperbarui',
      payload: { accessToken: result.accessToken },
    };
  }
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.service.logout(request.cookies?.refreshToken);
    response.clearCookie('refreshToken', this.cookieOptions());
    return { status: 'success', message: 'Logout berhasil' };
  }
}
