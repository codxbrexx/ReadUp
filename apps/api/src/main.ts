import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { API_PREFIX, setupApp } from './setup-app';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = setupApp(app);

  const port = Number(process.env.PORT || config.port);

  await app.listen(port, '0.0.0.0');

  const logger = new Logger('Bootstrap');

  logger.log(
    `ReadUp API listening on http://localhost:${port}/${API_PREFIX}`,
  );

  logger.log(
    `OpenAPI docs at http://localhost:${port}/${API_PREFIX}/docs`,
  );

  if (config.firebase.usingEmulator) {
    logger.warn(
      'Using the Firebase Emulator Suite. Do not use this configuration in production.',
    );
  }
}

void bootstrap();