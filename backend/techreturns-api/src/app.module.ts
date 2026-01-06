import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    // Variables de entorno (.env)
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Prisma
    PrismaModule,

    // Health check (/health)
    HealthModule,

    // Auth JWT + Roles
    AuthModule,

    // Products API (protegida por roles)
    ProductsModule,
  ],
})
export class AppModule {}
