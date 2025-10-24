"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const prisma_module_1 = require("./prisma/prisma.module");
const health_controller_1 = require("./health/health.controller");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const products_module_1 = require("./products/products.module");
const wallets_module_1 = require("./wallets/wallets.module");
const investments_module_1 = require("./investments/investments.module");
const logs_module_1 = require("./logs/logs.module");
const ai_module_1 = require("./ai/ai.module");
const tx_logger_interceptor_1 = require("./common/interceptors/tx-logger.interceptor");
const request_id_middleware_1 = require("./common/middleware/request-id.middleware");
const config_1 = require("@nestjs/config");
const Joi = __importStar(require("joi"));
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(request_id_middleware_1.RequestIdMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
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
            prisma_module_1.PrismaModule,
            ai_module_1.AIModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            products_module_1.ProductsModule,
            wallets_module_1.WalletsModule,
            investments_module_1.InvestmentsModule,
            logs_module_1.LogsModule,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.HttpExceptionFilter },
            { provide: core_1.APP_INTERCEPTOR, useClass: tx_logger_interceptor_1.TxLoggerInterceptor },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map