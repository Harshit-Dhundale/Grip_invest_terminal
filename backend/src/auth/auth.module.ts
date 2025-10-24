// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { AIModule } from '../ai/ai.module';
// import { AuthGuard } from './auth.guard';

@Module({
  imports: [JwtModule.register({}), AIModule],
  providers: [AuthService, JwtStrategy,],
  controllers: [AuthController],
  exports: [AuthService, ],
})
export class AuthModule {}
