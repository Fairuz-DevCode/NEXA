import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../core/prisma/prisma.service';
import {
  OWNERSHIP_KEY,
  OwnershipOptions,
} from '../decorators/ownership.decorator';

@Injectable()
export class OwnershipGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.reflector.getAllAndOverride<OwnershipOptions>(
      OWNERSHIP_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!options) return true;
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new UnauthorizedException('Authentication required');
    if (user.role === 'admin') return true;
    const id = request.params[options.param ?? 'id'];
    if (!id) return true;
    const delegate = (this.prisma as unknown as Record<string, any>)[
      options.model
    ];
    if (!delegate?.findUnique)
      throw new Error(`Unknown Prisma model: ${options.model}`);
    const record = await delegate.findUnique({
      where: { id: Number(id) },
      select: { [options.ownerField ?? 'user_id']: true },
    });
    if (!record) throw new NotFoundException('Resource not found');
    if (record[options.ownerField ?? 'user_id'] !== user.id)
      throw new ForbiddenException(
        'You do not have permission to access or modify this resource',
      );
    return true;
  }
}
