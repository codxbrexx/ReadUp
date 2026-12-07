import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { APP_CONFIG, type AppConfig } from './config/env';

export const API_PREFIX = 'api';

/** Cross-cutting HTTP configuration, shared by the real server and the end-to-end tests. */
export function setupApp(app: INestApplication): AppConfig {
  const config = app.get<AppConfig>(APP_CONFIG);

  const httpAdapter = app.getHttpAdapter();
  if (httpAdapter?.getType?.() === 'express') {
    (httpAdapter.getInstance() as { set: (setting: string, val: unknown) => void }).set(
      'trust proxy',
      config.trustProxy,
    );
  }

  app.setGlobalPrefix(API_PREFIX);
  app.use(helmet());
  app.enableCors({ origin: config.webOrigins, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('ReadUp API')
      .setDescription(
        'English reading speed and comprehension trainer. Authenticate with a Firebase ID token.',
      )
      .setVersion('2.0')
      .addBearerAuth()
      .build(),
  );
  SwaggerModule.setup(`${API_PREFIX}/docs`, app, document, {
    customSiteTitle: 'ReadUp API Docs',
  });

  return config;
}
