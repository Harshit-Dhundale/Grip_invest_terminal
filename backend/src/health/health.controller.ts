// src/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { readFileSync } from 'fs';
import * as path from 'path';

// Resolve version from package.json safely (works in varied runtimes)
const pkgJsonPath = path.join(process.cwd(), 'package.json');
let version = '0.0.0';
try {
  const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf8'));
  version = pkg.version ?? version;
} catch {
  // keep default if not found; avoids crashing in unusual envs
}

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async health() {
    const dbUp = await this.prisma.$queryRaw`SELECT 1 as ok`
      .then(() => 'up')
      .catch(() => 'down');

    return {
      status: dbUp === 'up' ? 'up' : 'degraded',
      db: dbUp,
      service: 'backend',
      version,
      time: new Date().toISOString(),
    };
  }
}
