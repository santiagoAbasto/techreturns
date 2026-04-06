import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import * as bcrypt from 'bcrypt';
import { createHash, randomInt } from 'crypto';

@Injectable()
export class PasswordResetService {
  private static readonly TOKEN_LENGTH = 8;
  private static readonly TOKEN_TTL_MS = 15 * 60 * 1000;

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
    const max = 10 ** PasswordResetService.TOKEN_LENGTH;
    return String(randomInt(0, max)).padStart(
      PasswordResetService.TOKEN_LENGTH,
      '0',
    );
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
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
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
    const frontendUrl = process.env.FRONTEND_URL?.trim();
    if (!frontendUrl) {
      throw new InternalServerErrorException(
        'FRONTEND_URL is not configured for password recovery.',
      );
    }

    const expiresAt = new Date(Date.now() + PasswordResetService.TOKEN_TTL_MS);

    await this.prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        usedAt: new Date(),
      },
    });

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    const resetUrl =
      `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}` +
      `&email=${encodeURIComponent(user.email)}`;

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

    const normalizedToken = token.trim();
    if (
      normalizedToken.length !== PasswordResetService.TOKEN_LENGTH ||
      !/^\d+$/.test(normalizedToken)
    ) {
      throw new BadRequestException('Codigo inválido o expirado.');
    }

    const tokenHash = this.hashToken(normalizedToken);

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
      throw new BadRequestException('Codigo inválido o expirado.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.user.update({
      where: { id: record.userId },
      data: { password: passwordHash },
    });

    await this.prisma.passwordResetToken.updateMany({
      where: {
        userId: record.userId,
        usedAt: null,
      },
      data: { usedAt: new Date() },
    });

    return {
      message: 'Contraseña restablecida correctamente.',
    };
  }
}
