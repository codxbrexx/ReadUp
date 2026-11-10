import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ADMIN_ONLY_KEY, type AuthenticatedRequest } from '../decorators/auth.decorators';
import { UsersService } from '../../users/users.service';

/** Runs after FirebaseAuthGuard. Roles live in Firestore so they can be changed without re-issuing tokens. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const adminOnly = this.reflector.getAllAndOverride<boolean>(ADMIN_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!adminOnly) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!user) throw new ForbiddenException();
    const profile = await this.users.getOrCreate(user);
    if (profile.role !== 'ADMIN') throw new ForbiddenException('Administrator access required.');
    return true;
  }
}
