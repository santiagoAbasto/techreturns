import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  /* =====================================================
   * 🔐 LOGIN
   * ===================================================== */
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        'Credenciales inválidas o cuenta inactiva',
      );
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwt.signAsync(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    };
  }

  /* =====================================================
   * 🆕 REGISTER
   * (NO login automático, correcto)
   * ===================================================== */
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const exists = await this.prisma.user.findUnique({
      where: { email },
    });

    if (exists) {
      throw new ConflictException('El correo ya está registrado');
    }

    const hash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.fullName.trim(),
        email,
        password: hash,
        role: 'USER',
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
      },
    });

    return { user };
  }

  /* =====================================================
   * 👤 ME
   * ===================================================== */
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        name: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no válido');
    }

    return user;
  }

  /* =====================================================
   * 🔁 FORGOT PASSWORD
   * ===================================================== */
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // 🔐 Anti-enumeración
    if (!user) {
      return {
        message: 'If the email exists, a reset link was sent.',
      };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = await bcrypt.hash(rawToken, 10);

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60), // 1h
      },
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

    await this.mail.sendResetPasswordEmail(user.email, resetLink);

    return {
      message: 'If the email exists, a reset link was sent.',
    };
  }

  /* =====================================================
   * 🔑 RESET PASSWORD
   * ===================================================== */
  async resetPassword(token: string, newPassword: string) {
    if (!token || !newPassword) {
      throw new UnauthorizedException(
        'Token o contraseña no proporcionados',
      );
    }

    const records = await this.prisma.passwordResetToken.findMany({
      where: {
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    let validToken = null;

    for (const record of records) {
      if (await bcrypt.compare(token, record.tokenHash)) {
        validToken = record;
        break;
      }
    }

    if (!validToken) {
      throw new UnauthorizedException('Token inválido o expirado');
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: validToken.userId },
        data: { password: newHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: validToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Contraseña actualizada con éxito' };
  }
}
