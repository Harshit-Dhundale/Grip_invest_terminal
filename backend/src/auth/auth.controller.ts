// src/auth/auth.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RequestResetDto } from './dto/request-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private svc: AuthService) {}
  @Post('signup') signup(@Body() dto: SignupDto) { return this.svc.signup(dto); }
  @Post('login') login(@Body() dto: LoginDto) { return this.svc.login(dto); }
  @Post('request-password-reset') request(@Body() dto: RequestResetDto) { return this.svc.requestPasswordReset(dto.email); }
  @Post('reset-password') reset(@Body() dto: ResetPasswordDto) { return this.svc.resetPassword(dto.email, dto.otp, dto.newPassword); }
}
