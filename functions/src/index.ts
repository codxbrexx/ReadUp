import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { setGlobalOptions } from 'firebase-functions/v2';
import { type HttpsFunction, onRequest } from 'firebase-functions/v2/https';
import { AppModule } from '../dist/api/app.module';
import { setupApp } from '../dist/api/setup-app';

type RequestArg = Parameters<HttpsFunction>[0];
type ResponseArg = Parameters<HttpsFunction>[1];
type ExpressHandler = (req: RequestArg, res: ResponseArg) => unknown;

setGlobalOptions({ region: 'us-central1' });

let handlerPromise: Promise<ExpressHandler> | undefined;

async function createHandler(): Promise<ExpressHandler> {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });
  setupApp(app);
  await app.init();

  const logger = new Logger('FirebaseFunction');
  logger.log('ReadUp NestJS Cloud Function initialized');

  return app.getHttpAdapter().getInstance() as ExpressHandler;
}

function getHandler(): Promise<ExpressHandler> {
  handlerPromise ??= createHandler().catch((error: unknown) => {
    // Allow subsequent requests to retry cold initialization after a transient error.
    handlerPromise = undefined;
    throw error;
  });
  return handlerPromise;
}

/**
 * Single HTTP function handling `/api/**` rewrites from Firebase Hosting (`readup-app.web.app`).
 * Auth tokens are verified inside NestJS (`FirebaseAuthGuard`); CORS is handled by `setupApp`.
 */
export const api: HttpsFunction = onRequest(
  {
    region: 'us-central1',
    memory: '512MiB',
    timeoutSeconds: 60,
    maxInstances: 10,
    invoker: 'public',
  },
  async (req, res) => {
    const handler = await getHandler();
    await handler(req, res);
  },
);
