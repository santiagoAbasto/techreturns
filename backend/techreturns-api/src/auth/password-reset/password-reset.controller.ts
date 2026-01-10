import { Body, Controller, Post } from '@nestjs/common';
import { PasswordResetService } from './password-reset.service';

@Controller('auth')
export class PasswordResetController {
  constructor(private readonly passwordResetService: PasswordResetService) {}

  // ✅ 1) Request reset link (SMTP)
  @Post('forgot-password')
  forgotPassword(@Body('email') email: string) {
    return this.passwordResetService.requestReset(email);
  }

  // ✅ 2) Reset password using token + new password
  @Post('reset-password')
  resetPassword(
    @Body('token') token: string,
    @Body('newPassword') newPassword: string,
  ) {
    return this.passwordResetService.resetPassword(token, newPassword);
  }
}
