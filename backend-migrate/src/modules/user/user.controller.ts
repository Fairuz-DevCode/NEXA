import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ChangeUserPasswordDto } from './dto/change-user-password.dto';
import { DeleteUserAccountDto } from './dto/delete-user-account.dto';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
import { UserService } from './user.service';
type UploadedAvatar = { buffer: Buffer; mimetype: string; size: number };

type AuthenticatedRequest = {
  user: { id: number };
  cookies?: Record<string, unknown>;
};

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly service: UserService) {}

  @Get('me')
  async getProfile(@Req() req: AuthenticatedRequest) {
    return {
      status: 'success',
      message: 'Profil pengguna berhasil diambil',
      payload: await this.service.getProfile(req.user.id),
    };
  }

  @Patch('me')
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateUserProfileDto,
  ) {
    return {
      status: 'success',
      message: 'Profil pengguna berhasil diperbarui',
      payload: await this.service.updateProfile(req.user.id, dto),
    };
  }

  @Post('me/avatar')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('avatar'))
  async updateAvatar(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: UploadedAvatar,
  ) {
    return {
      status: 'success',
      message: 'Foto profil berhasil diperbarui',
      payload: await this.service.updateAvatar(req.user.id, file),
    };
  }

  @Put('me/change-password')
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ChangeUserPasswordDto,
  ) {
    await this.service.changePassword(req.user.id, dto);
    return { status: 'success', message: 'Password berhasil diubah' };
  }

  @Get('me/sessions')
  async getSessions(@Req() req: AuthenticatedRequest) {
    const sessions = await this.service.getSessions(req.user.id);
    return {
      status: 'success',
      payload: {
        activeCount: sessions.length,
        httpOnlyCookieActive: Boolean(req.cookies?.refreshToken),
        sessions,
      },
    };
  }

  @Post('me/logout-all')
  @HttpCode(HttpStatus.OK)
  async logoutAll(@Req() req: AuthenticatedRequest) {
    await this.service.logoutAll(req.user.id);
    return {
      status: 'success',
      message: 'Semua sesi perangkat berhasil dikeluarkan',
    };
  }

  @Get('me/vouchers')
  async getVouchers(@Req() req: AuthenticatedRequest) {
    return {
      status: 'success',
      payload: await this.service.getVouchers(req.user.id),
    };
  }

  @Get('me/export')
  async exportData(@Req() req: AuthenticatedRequest) {
    return {
      status: 'success',
      payload: await this.service.exportData(req.user.id),
    };
  }

  @Delete('me')
  async deleteAccount(
    @Req() req: AuthenticatedRequest,
    @Body() dto: DeleteUserAccountDto,
  ) {
    await this.service.deleteAccount(req.user.id, dto);
    return {
      status: 'success',
      message: 'Akun dan data pribadi Anda berhasil dihapus',
    };
  }

  @Post('me/feedback')
  async submitFeedback(
    @Req() req: AuthenticatedRequest,
    @Body() dto: SubmitFeedbackDto,
  ) {
    return {
      status: 'success',
      message: 'Terima kasih atas ulasan dan masukan Anda',
      data: await this.service.submitFeedback(req.user.id, dto),
    };
  }
}
