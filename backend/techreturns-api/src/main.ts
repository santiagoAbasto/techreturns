import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import * as bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false, // 🔥 Stripe
  });

  /* =====================================
     🍪 Cookies (NO usadas para auth)
     ===================================== */
  app.use(cookieParser());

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
     🌐 CORS (JWT POR HEADER)
     ===================================== */
  app.enableCors({
    origin: ['http://localhost:4200'],
    credentials: false, // 🔥 CLAVE
    allowedHeaders: [
      'Content-Type',
      'Authorization',
    ],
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
