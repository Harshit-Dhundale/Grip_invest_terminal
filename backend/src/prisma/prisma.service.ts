// src/prisma/prisma.service.ts
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  INestApplication,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  /**
   * Cross-engine graceful shutdown:
   * - Always wire process.once('beforeExit', ...) (works for library & binary engines)
   * - Best effort: also register Prisma $on('beforeExit', ...) but swallow the
   *   library-engine error (“not applicable to the library engine”).
   */
  async enableShutdownHooks(app: INestApplication) {
    const handler = async () => {
      try {
        await app.close();
      } catch {
        /* noop */
      }
    };

    // Node.js process hook (reliable on all engines)
    process.once('beforeExit', handler);

    // Optional Prisma hook (binary engine only); ignore library-engine complaint
    const self: any = this as any;
    if (typeof self.$on === 'function') {
      try {
        self.$on('beforeExit', handler);
      } catch {
        // Ignore: library engine doesn't support $on('beforeExit')
      }
    }
  }
}
