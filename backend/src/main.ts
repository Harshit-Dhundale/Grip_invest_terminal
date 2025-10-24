import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import 'reflect-metadata';
import rateLimit from 'express-rate-limit';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { PrismaService } from './prisma/prisma.service';

function parseOrigins(env?: string): (string | RegExp)[] | boolean {
  if (!env) return true; // dev: allow all
  const list = env.split(',').map(s => s.trim()).filter(Boolean);
  return list.length ? list : true;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });

  const allowed = parseOrigins(process.env.ALLOWED_ORIGINS);
  app.enableCors({
    origin: allowed,
    credentials: true,
    exposedHeaders: ['X-Request-Id'],
  });

  app.setGlobalPrefix('api');
  app.use(helmet()); // security headers

  const windowMinutes = Number(process.env.RATE_LIMIT_WINDOW_MINUTES ?? 5);
  const maxReq = Number(process.env.RATE_LIMIT_MAX ?? 100);
  app.use('/api/auth', rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxReq,
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests, try later.',
  }));

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const config = new DocumentBuilder()
    .setTitle('GripInvest API')
    .setDescription('Mini Investment Platform Backend')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api/docs', app, doc);

  // Graceful shutdown (Prisma)
  const prisma = app.get(PrismaService);
  prisma.enableShutdownHooks(app);

  await app.listen(Number(process.env.PORT || 8080));
}
bootstrap();
