// src/auth/dto/signup.dto.ts
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
export class SignupDto {
  @IsNotEmpty() first_name: string;
  @IsOptional() last_name?: string;
  @IsEmail() email: string;
  @MinLength(8) password: string;
  @IsOptional() @IsEnum(['low','moderate','high'] as any) risk_appetite?: 'low'|'moderate'|'high';
}
