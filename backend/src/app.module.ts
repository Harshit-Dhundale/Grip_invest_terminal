// src/app.module.ts
import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { HealthController } from './health/health.controller';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { WalletsModule } from './wallets/wallets.module';
import { InvestmentsModule } from './investments/investments.module';
import { LogsModule } from './logs/logs.module';
import { AIModule } from './ai/ai.module';
import { TxLoggerInterceptor } from './common/interceptors/tx-logger.interceptor';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
// import { PortfolioModule } from './portfolio/portfolio.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().default('development'),
        PORT: Joi.number().default(8080),
        DATABASE_URL: Joi.string().uri({ scheme: ['mysql'] }).required(),
        JWT_SECRET: Joi.string().min(12).required(),
        JWT_ISSUER: Joi.string().default('gripinvest'),
        JWT_AUDIENCE: Joi.string().default('gripinvest-clients'),
        ADMIN_EMAILS: Joi.string().default(''),
        ALLOWED_ORIGINS: Joi.string().optional(),
        SMTP_HOST: Joi.string().allow(''),
        SMTP_PORT: Joi.number().default(587),
        SMTP_USER: Joi.string().allow(''),
        SMTP_PASS: Joi.string().allow(''),
        SMTP_FROM: Joi.string().email().default('no-reply@gripinvest.in'),
        OPENAI_API_KEY: Joi.string().allow(''),
        RATE_LIMIT_WINDOW_MINUTES: Joi.number().default(5),
        RATE_LIMIT_MAX: Joi.number().default(100),
        OTP_WINDOW_MINUTES: Joi.number().default(10),
        OTP_MAX_PER_WINDOW: Joi.number().default(5),
        OTP_MAX_ATTEMPTS: Joi.number().default(5),
      }),
    }),
    PrismaModule,
    AIModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    WalletsModule,
    InvestmentsModule,
    LogsModule,
    // PortfolioModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: TxLoggerInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
