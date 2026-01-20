import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🌐 CORS para Angular local
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });

  // ❗ Filtro global de errores (formato uniforme)
  app.useGlobalFilters(new HttpExceptionFilter());

  // ✅ Validaciones globales (DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // elimina props no permitidas
      forbidNonWhitelisted: true, // error si mandan props extras
      transform: true,            // transforma payloads a DTOs
    }),
  );

  await app.listen(3000);
  console.log('🚀 API running on http://localhost:3000');
}

bootstrap();