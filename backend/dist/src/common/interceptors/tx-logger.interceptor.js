"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TxLoggerInterceptor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TxLoggerInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
let TxLoggerInterceptor = TxLoggerInterceptor_1 = class TxLoggerInterceptor {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(TxLoggerInterceptor_1.name);
    }
    intercept(context, next) {
        var _a, _b, _c, _d, _e, _f, _g;
        const http = context.switchToHttp();
        const req = http.getRequest();
        const res = http.getResponse();
        const requestId = ((_a = req === null || req === void 0 ? void 0 : req.headers) === null || _a === void 0 ? void 0 : _a['x-request-id']) || 'no-reqid';
        const rawMethod = (_b = req === null || req === void 0 ? void 0 : req.method) !== null && _b !== void 0 ? _b : 'GET';
        const url = ((_d = (_c = req === null || req === void 0 ? void 0 : req.originalUrl) !== null && _c !== void 0 ? _c : req === null || req === void 0 ? void 0 : req.url) !== null && _d !== void 0 ? _d : '');
        const user = (req === null || req === void 0 ? void 0 : req.user) || {};
        const user_id = (_f = (_e = user === null || user === void 0 ? void 0 : user.id) !== null && _e !== void 0 ? _e : user === null || user === void 0 ? void 0 : user.sub) !== null && _f !== void 0 ? _f : null;
        const user_email = (_g = user === null || user === void 0 ? void 0 : user.email) !== null && _g !== void 0 ? _g : null;
        const allowed = ['GET', 'POST', 'PUT', 'DELETE'];
        const http_method = (allowed.includes(rawMethod)
            ? rawMethod
            : 'GET');
        const shouldLog = process.env.NODE_ENV !== 'test';
        const persist = (data) => {
            var _a, _b, _c;
            try {
                void Promise
                    .resolve((_c = (_b = (_a = this.prisma) === null || _a === void 0 ? void 0 : _a.transaction_logs) === null || _b === void 0 ? void 0 : _b.create) === null || _c === void 0 ? void 0 : _c.call(_b, { data }))
                    .catch(() => undefined);
            }
            catch {
            }
        };
        return next.handle().pipe((0, operators_1.tap)(() => {
            const status = typeof (res === null || res === void 0 ? void 0 : res.statusCode) === 'number' ? res.statusCode : 200;
            if (shouldLog)
                this.logger.log(`${status} ${http_method} ${url}`, requestId);
            persist({
                endpoint: url,
                http_method,
                status_code: status,
                user_id,
                user_email,
                error_message: null,
            });
        }), (0, operators_1.catchError)((err) => {
            var _a, _b, _c;
            const status = typeof (res === null || res === void 0 ? void 0 : res.statusCode) === 'number' ? res.statusCode : 500;
            if (shouldLog) {
                this.logger.error(`${status} ${http_method} ${url} - ${String((_a = err === null || err === void 0 ? void 0 : err.message) !== null && _a !== void 0 ? _a : err)}`, err === null || err === void 0 ? void 0 : err.stack, requestId);
            }
            persist({
                endpoint: url,
                http_method,
                status_code: status,
                user_id,
                user_email,
                error_message: String((_c = (_b = err === null || err === void 0 ? void 0 : err.message) !== null && _b !== void 0 ? _b : err) !== null && _c !== void 0 ? _c : 'error'),
            });
            throw err;
        }));
    }
};
exports.TxLoggerInterceptor = TxLoggerInterceptor;
exports.TxLoggerInterceptor = TxLoggerInterceptor = TxLoggerInterceptor_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Optional)()),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TxLoggerInterceptor);
//# sourceMappingURL=tx-logger.interceptor.js.map