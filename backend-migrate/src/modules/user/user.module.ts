import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UserLoyaltyService, UserService } from './services';
import { UserController } from './user.controller';

@Module({
  imports: [AuthModule],
  controllers: [UserController],
  providers: [UserService, UserLoyaltyService],
  exports: [UserService, UserLoyaltyService],
})
export class UserModule {}