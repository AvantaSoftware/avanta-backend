import 'reflect-metadata';
import { Logger } from 'nestjs-pino';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { helmetConfig } from './compartido/http/seguridad/helmet.config';
import { parseCorsOrigins } from './compartido/http/seguridad/cors.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  app.useLogger(app.get(Logger));
  app.use(helmetConfig);
  app.enableCors({
    origin: parseCorsOrigins(config.getOrThrow<string>('CORS_ORIGINS')),
  });
  app.enableShutdownHooks();

  await app.listen(config.get<number>('PORT', 3000), '0.0.0.0');
}

void bootstrap();