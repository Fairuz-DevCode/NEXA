import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer '))
      throw new UnauthorizedException('Not authorized, no access token');
    try {
      request.user = jwt.verify(
        authorization.slice(7),
        this.config.getOrThrow('jwt.accessSecret'),
        { algorithms: ['HS256'] },
      );
      return true;
    } catch {
      throw new UnauthorizedException(
        'Not authorized, token failed or expired',
      );
    }
  }
}
