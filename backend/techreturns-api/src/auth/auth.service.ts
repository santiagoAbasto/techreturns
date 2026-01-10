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
    private prisma: PrismaService,
    private jwt: JwtService,
    private mail: MailService, // Inyectado correctamente aquí
  ) { }

  /* =========================
     LOGIN
  ========================= */
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Credenciales inválidas o cuenta inactiva');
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

    const token = await this.jwt.signAsync(payload);

    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    };
  }

  /* =========================
     REGISTER (Flujo tipo Amazon)
  ========================= */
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

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const token = await this.jwt.signAsync(payload);

    return {
      access_token: token,
      user,
    };
  }

  /* =========================
     ME (Obtener perfil actual)
  ========================= */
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

    if (!user) throw new UnauthorizedException();
    return user;
  }

  /* =========================
     FORGOT PASSWORD
  ========================= */
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    // 🔐 Respuesta genérica SIEMPRE
    if (!user) {
      return { message: 'If the email exists, a reset link was sent.' };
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

    return { message: 'If the email exists, a reset link was sent.' };
  }

  /* =========================
     RESET PASSWORD
  ========================= */
  async resetPassword(token: string, newPassword: string) {
    if (!token || !newPassword) {
      throw new UnauthorizedException('Token o contraseña no proporcionados');
    }

    // Buscamos tokens no usados y no expirados
    const tokens = await this.prisma.passwordResetToken.findMany({
      where: {
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });

    let validTokenRecord = null;

    // Comparar el token raw con los hashes de la DB
    for (const record of tokens) {
      const isMatch = await bcrypt.compare(token, record.tokenHash);
      if (isMatch) {
        validTokenRecord = record;
        break;
      }
    }

    if (!validTokenRecord) {
      throw new UnauthorizedException('Token inválido o expirado');
    }

    // Hashear nueva contraseña
    const newHash = await bcrypt.hash(newPassword, 10);

    // Actualizar usuario y marcar token como usado en una transacción (opcional pero recomendado)
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: validTokenRecord.userId },
        data: { password: newHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: validTokenRecord.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return { message: 'Contraseña actualizada con éxito' };
  }
}