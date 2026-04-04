import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { createHash } from 'crypto';

@Injectable()
export class PasswordResetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) { }

  /* =====================================================
     ISO / OWASP PASSWORD POLICY
     ===================================================== */
  private readonly PASSWORD_REGEX =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

  /* =====================================================
     TOKEN HELPERS
     ===================================================== */
  private generateToken(): string {
    // Codigo numerico facil de ingresar desde el correo.
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  /* =====================================================
     PASSWORD VALIDATION
     ===================================================== */
  private validatePassword(password: string): void {
    if (!this.PASSWORD_REGEX.test(password)) {
      throw new BadRequestException(
        'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.',
      );
    }
  }

  /* =====================================================
     REQUEST PASSWORD RESET
     POST /auth/forgot-password
     ===================================================== */
  async requestReset(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // 🔒 Anti-enumeration (ISO / OWASP)
    if (!user) {
      return {
        message:
          'Si el email existe, recibirás un enlace para restablecer tu contraseña.',
      };
    }

    const token = this.generateToken();
    const tokenHash = this.hashToken(token);

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // ⏱ 30 min

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await this.mail.sendResetPasswordEmail(user.email, resetUrl, token);

    return {
      message:
        'Si el email existe, recibirás un enlace para restablecer tu contraseña.',
    };
  }

  /* =====================================================
     RESET PASSWORD
     POST /auth/reset-password
     ===================================================== */
  async resetPassword(token: string, newPassword: string) {
    this.validatePassword(newPassword);

    const tokenHash = this.hashToken(token);

    const record = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!record) {
      throw new BadRequestException('Token inválido o expirado.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: record.userId },
      data: { password: passwordHash },
    });

    await this.prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });

    return {
      message: 'Contraseña restablecida correctamente.',
    };
  }
}
