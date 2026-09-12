import { Body, Controller, Get, Req, UseGuards, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedRequest } from './types/authenticated-request';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /* =====================================================
   * 🔐 LOGIN (JWT – BEARER TOKEN)
   * ===================================================== */
  @Post('login')
  @Throttle({
    default: {
      limit: 5,
      ttl: 60_000,
      blockDuration: 5 * 60_000,
    },
  })
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.login(dto.email, dto.password);

    return {
      access_token: result.accessToken,
      user: result.user,
    };
  }

  /* =====================================================
   * 🆕 REGISTER
   * ===================================================== */
  @Post('register')
  @Throttle({
    default: {
      limit: 5,
      ttl: 10 * 60_000,
      blockDuration: 10 * 60_000,
    },
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /* =====================================================
   * 👤 ME
   * ===================================================== */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return this.authService.me(req.user.id);
  }
}
