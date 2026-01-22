import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /* =====================================================
   * 🔐 LOGIN (JWT – BEARER TOKEN)
   * ===================================================== */
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.login(
      dto.email,
      dto.password,
    );

    return {
      access_token: result.accessToken,
      user: result.user,
    };
  }

  /* =====================================================
   * 🆕 REGISTER
   * ===================================================== */
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /* =====================================================
   * 👤 ME
   * ===================================================== */
  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return this.authService.me(req.user.id);
  }

  /* =====================================================
   * 🔁 FORGOT PASSWORD
   * ===================================================== */
  @Post('forgot-password')
  forgotPassword(@Body('email') email: string) {
    return this.authService.forgotPassword(email);
  }

  /* =====================================================
   * 🔑 RESET PASSWORD
   * ===================================================== */
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(
      dto.token,
      dto.newPassword,
    );
  }
}
