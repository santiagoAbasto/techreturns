import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { MailModule } from './mail/mail.module';
import { PaymentsModule } from './payments/payments.module';
import { WebhooksModule } from './webhooks/webhooks.module';





@Module({
  imports: [
    // ENV
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    ThrottlerModule.forRoot({
      errorMessage:
        'Too many requests from this IP. Please wait a moment and try again.',
      throttlers: [
        {
          name: 'default',
          ttl: 60_000,
          limit: 30,
          blockDuration: 60_000,
        },
      ],
    }),

    // Core
    PrismaModule,

    // Infra
    HealthModule,
    MailModule,

    // Auth
    AuthModule,

    // Business
    ProductsModule,
    OrdersModule,
    PaymentsModule,
    WebhooksModule,

    // 👈🔥 ESTA LÍNEA ES LA QUE FALTABA REALMENTE
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule { }
