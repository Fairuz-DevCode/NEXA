import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import {
  imageMulterOptions,
  saveAvatarImageWebp,
} from '../../common/utils/image-upload';
import {
  ChangePasswordDto,
  DeleteAccountDto,
  SubmitFeedbackDto,
  UpdateProfileDto,
} from './dto';
import { UserLoyaltyService, UserService } from './services';

type AuthenticatedRequest = { user: { id: number } };
type UploadedAvatarFile = {
  buffer?: Buffer;
  filename?: string;
  location?: string;
};

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly userLoyaltyService: UserLoyaltyService,
  ) {}

  @Get('profile')
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.userService.getUserById(req.user.id);
  }

  @Patch('profile')
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.userService.updateProfile(req.user.id, dto);
  }

  @Patch('avatar')
  @UseInterceptors(FileInterceptor('avatar', imageMulterOptions))
  async updateAvatar(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file?: UploadedAvatarFile,
    @Body('avatar_url') avatarUrlBody?: string,
  ) {
    let resolvedUrl =
      file?.location ||
      (file?.filename ? `/uploads/avatars/${file.filename}` : avatarUrlBody);

    if (file?.buffer) {
      resolvedUrl = await saveAvatarImageWebp(file.buffer, req.user.id);
    }

    if (!resolvedUrl) {
      throw new BadRequestException('Avatar file or avatar_url is required');
    }

    return this.userService.updateAvatar(req.user.id, resolvedUrl);
  }

  @Patch('password')
  changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(req.user.id, dto);
  }

  @Get('sessions')
  getActiveSessions(@Req() req: AuthenticatedRequest) {
    return this.userService.getActiveSessions(req.user.id);
  }

  @Post('sessions/logout-all')
  logoutAllSessions(@Req() req: AuthenticatedRequest) {
    return this.userService.logoutAllSessions(req.user.id);
  }

  @Get('vouchers-points')
  getVouchersAndPoints(@Req() req: AuthenticatedRequest) {
    return this.userLoyaltyService.getVouchersAndPoints(req.user.id);
  }

  @Get('export')
  exportData(@Req() req: AuthenticatedRequest) {
    return this.userService.exportUserData(req.user.id);
  }

  @Post('feedback')
  submitFeedback(
    @Req() req: AuthenticatedRequest,
    @Body() dto: SubmitFeedbackDto,
  ) {
    return this.userLoyaltyService.submitFeedback(req.user.id, dto);
  }

  @Delete('account')
  deleteAccount(
    @Req() req: AuthenticatedRequest,
    @Body() dto: DeleteAccountDto,
  ) {
    return this.userService.deleteAccount(req.user.id, dto);
  }
}