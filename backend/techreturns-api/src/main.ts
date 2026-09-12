import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import * as bodyParser from 'body-parser';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import type { ServerResponse } from 'http';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false, // 🔥 Stripe
  });
  app.disable('x-powered-by');

  const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:4200')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
    next();
  });

  /* =====================================
     🔐 Stripe webhook (raw body)
     ===================================== */
  app.use('/webhooks/stripe', bodyParser.raw({ type: 'application/json' }));

  /* =====================================
     📦 JSON normal
     ===================================== */
  app.use(bodyParser.json({ limit: '1mb' }));

  /* =====================================
     🖼️ Archivos estáticos (IMÁGENES)
     ===================================== */
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
    setHeaders: (res: ServerResponse) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  });

  /* =====================================
     🌐 CORS
     ===================================== */
  app.enableCors({
    origin: allowedOrigins,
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

void bootstrap();
