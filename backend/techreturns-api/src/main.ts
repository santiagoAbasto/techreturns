import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS para Angular local
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });

  // Validaciones globales (DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // elimina campos extra
      forbidNonWhitelisted: true, // error si mandan campos no permitidos
      transform: true,            // transforma tipos
    }),
  );

  await app.listen(3000);
}
bootstrap();
