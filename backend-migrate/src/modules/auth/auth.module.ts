import { Module } from '@nestjs/common';
import { AuditService } from '../../common/services/audit.service';
import { AuthController } from './auth.controller';
import { AuthService, TokenService, TwoFactorService } from './services';

@Module({
  controllers: [AuthController],
  providers: [AuthService, TokenService, TwoFactorService, AuditService],
  exports: [AuthService, TokenService, TwoFactorService],
})
export class AuthModule {}
