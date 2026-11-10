import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Auth } from 'firebase-admin/auth';
import { type AuthenticatedRequest, IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { FIREBASE_AUTH } from '../../firebase/firebase';

function extractBearer(header: string | undefined): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(' ');
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}

/** Verifies Firebase ID tokens. Applied globally; opt out per route with @Public(). */
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(FIREBASE_AUTH) private readonly auth: Auth,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearer(request.headers.authorization);

    if (!token) {
      if (isPublic) return true;
      throw new UnauthorizedException('Sign in to continue.');
    }

    try {
      const decoded = await this.auth.verifyIdToken(token);
      request.user = {
        uid: decoded.uid,
        email: decoded.email ?? '',
        name: typeof decoded.name === 'string' ? decoded.name : null,
      };
      return true;
    } catch {
      if (isPublic) return true;
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }
  }
}
