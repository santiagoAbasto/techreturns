import { Body, Controller, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { PasswordResetService } from './password-reset.service';

@Controller('auth')
export class PasswordResetController {
  constructor(private readonly passwordResetService: PasswordResetService) {}

  // ✅ 1) Request reset link (SMTP)
  @Post('forgot-password')
  @Throttle({
    default: {
      limit: 3,
      ttl: 15 * 60_000,
      blockDuration: 30 * 60_000,
    },
  })
  forgotPassword(@Body('email') email: string) {
    return this.passwordResetService.requestReset(email);
  }

  // ✅ 2) Reset password using token + new password
  @Post('reset-password')
  @Throttle({
    default: {
      limit: 5,
      ttl: 15 * 60_000,
      blockDuration: 30 * 60_000,
    },
  })
  resetPassword(
    @Body('token') token: string,
    @Body('newPassword') newPassword: string,
  ) {
    return this.passwordResetService.resetPassword(token, newPassword);
  }
}
