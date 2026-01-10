import { Module } from '@nestjs/common';
import { PasswordResetController } from './password-reset.controller';
import { PasswordResetService } from './password-reset.service';
import { PrismaService } from '../../prisma/prisma.service';
import { MailModule } from '../../mail/mail.module';

@Module({
  imports: [
    MailModule, // 👈 IMPORTÁS EL MÓDULO, NO EL SERVICIO
  ],
  controllers: [PasswordResetController],
  providers: [
    PasswordResetService,
    PrismaService,
  ],
})
export class PasswordResetModule {}