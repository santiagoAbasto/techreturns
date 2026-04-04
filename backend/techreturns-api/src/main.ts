import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import * as bodyParser from 'body-parser';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false, // 🔥 Stripe
  });

  /* =====================================
     🔐 Stripe webhook (raw body)
     ===================================== */
  app.use(
    '/webhooks/stripe',
    bodyParser.raw({ type: 'application/json' }),
  );

  /* =====================================
     📦 JSON normal
     ===================================== */
  app.use(bodyParser.json());

  /* =====================================
     🖼️ Archivos estáticos (IMÁGENES)
     ===================================== */
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
  });

  /* =====================================
     🌐 CORS
     ===================================== */
  app.enableCors({
    origin: ['http://localhost:4200'],
    credentials: false,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  /* =====================================
     ❗ Errores globales
     ===================================== */
  app.useGlobalFilters(new HttpExceptionFilter());

  /* =====================================
     ✅ Validaciones
     ===================================== */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3000);
  console.log('🚀 API running on http://localhost:3000');
}

bootstrap();
