import { Controller, Get, Inject, Logger } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { HealthStatus } from '@readup/types';
import type { Firestore } from 'firebase-admin/firestore';
import { Public } from '../common/decorators/auth.decorators';
import { Collections, FIRESTORE } from '../firebase/firebase';

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  /** Liveness plus a cheap Firestore read, for load balancers and uptime monitors. */
  @Public()
  @SkipThrottle()
  @Get()
  async check(): Promise<HealthStatus> {
    let firestore: HealthStatus['firestore'] = 'up';
    try {
      await this.db.collection(Collections.passages).limit(1).get();
    } catch (error) {
      firestore = 'down';
      this.logger.error(
        'Firestore health check failed',
        error instanceof Error ? error.stack : String(error),
      );
    }
    return {
      status: firestore === 'up' ? 'ok' : 'degraded',
      firestore,
      timestamp: new Date().toISOString(),
    };
  }
}
