import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsModule } from '../payments/payments.module'; // 👈
import { AuthModule } from '../auth/auth.module'; // 👈 IMPORTANTE


@Module({
  imports: [
    PaymentsModule,
    AuthModule, 
  ],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    PrismaService,
  ],
  exports: [
    OrdersService,
  ],
})
export class OrdersModule { }
