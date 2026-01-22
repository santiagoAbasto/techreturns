import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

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
})
export class AppModule { }
