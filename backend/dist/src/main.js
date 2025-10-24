"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const helmet_1 = __importDefault(require("helmet"));
require("reflect-metadata");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("./prisma/prisma.service");
function parseOrigins(env) {
    if (!env)
        return true;
    const list = env.split(',').map(s => s.trim()).filter(Boolean);
    return list.length ? list : true;
}
async function bootstrap() {
    var _a, _b;
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { cors: false });
    const allowed = parseOrigins(process.env.ALLOWED_ORIGINS);
    app.enableCors({
        origin: allowed,
        credentials: true,
        exposedHeaders: ['X-Request-Id'],
    });
    app.setGlobalPrefix('api');
    app.use((0, helmet_1.default)());
    const windowMinutes = Number((_a = process.env.RATE_LIMIT_WINDOW_MINUTES) !== null && _a !== void 0 ? _a : 5);
    const maxReq = Number((_b = process.env.RATE_LIMIT_MAX) !== null && _b !== void 0 ? _b : 100);
    app.use('/api/auth', (0, express_rate_limit_1.default)({
        windowMs: windowMinutes * 60 * 1000,
        max: maxReq,
        standardHeaders: true,
        legacyHeaders: false,
        message: 'Too many requests, try later.',
    }));
    app.useGlobalPipes(new common_1.ValidationPipe({ whitelist: true, transform: true }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('GripInvest API')
        .setDescription('Mini Investment Platform Backend')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();
    const doc = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('/api/docs', app, doc);
    const prisma = app.get(prisma_service_1.PrismaService);
    prisma.enableShutdownHooks(app);
    await app.listen(Number(process.env.PORT || 8080));
}
bootstrap();
//# sourceMappingURL=main.js.map