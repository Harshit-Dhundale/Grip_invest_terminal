"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var HttpExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
let HttpExceptionFilter = HttpExceptionFilter_1 = class HttpExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(HttpExceptionFilter_1.name);
    }
    catch(exception, host) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        const http = host.switchToHttp();
        const req = http.getRequest();
        const res = http.getResponse();
        const path = (_c = (_b = (_a = req === null || req === void 0 ? void 0 : req.originalUrl) !== null && _a !== void 0 ? _a : req === null || req === void 0 ? void 0 : req.url) !== null && _b !== void 0 ? _b : req === null || req === void 0 ? void 0 : req.path) !== null && _c !== void 0 ? _c : undefined;
        const requestId = ((_d = req === null || req === void 0 ? void 0 : req.headers) === null || _d === void 0 ? void 0 : _d['x-request-id']) || undefined;
        const base = {
            path,
            requestId,
            timestamp: new Date().toISOString(),
        };
        const log = (level, msg, stack) => {
            if (process.env.NODE_ENV === 'test')
                return;
            if (level === 'error') {
                this.logger.error(msg, stack, requestId !== null && requestId !== void 0 ? requestId : 'no-reqid');
            }
            else {
                this.logger.log(msg, requestId !== null && requestId !== void 0 ? requestId : 'no-reqid');
            }
        };
        if (exception instanceof common_1.HttpException) {
            const status = (_f = (_e = exception.getStatus) === null || _e === void 0 ? void 0 : _e.call(exception)) !== null && _f !== void 0 ? _f : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
            const body = (_g = exception.getResponse) === null || _g === void 0 ? void 0 : _g.call(exception);
            const messageRaw = (_j = (_h = body === null || body === void 0 ? void 0 : body.message) !== null && _h !== void 0 ? _h : exception === null || exception === void 0 ? void 0 : exception.message) !== null && _j !== void 0 ? _j : exception.toString();
            const message = Array.isArray(messageRaw)
                ? messageRaw.join(', ')
                : String(messageRaw);
            const payload = {
                status,
                message,
                code: (_k = body === null || body === void 0 ? void 0 : body.code) !== null && _k !== void 0 ? _k : body === null || body === void 0 ? void 0 : body.error,
                details: body === null || body === void 0 ? void 0 : body.details,
                ...base,
            };
            log('error', `${status} ${req === null || req === void 0 ? void 0 : req.method} ${path} - ${message}`);
            return res.status(status).json(payload);
        }
        const message = (_l = exception === null || exception === void 0 ? void 0 : exception.message) !== null && _l !== void 0 ? _l : 'Internal Server Error';
        const payload = {
            status: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
            message,
            code: 'INTERNAL_ERROR',
            details: undefined,
            ...base,
        };
        log('error', `500 ${req === null || req === void 0 ? void 0 : req.method} ${path} - ${message}`, exception === null || exception === void 0 ? void 0 : exception.stack);
        return res.status(common_1.HttpStatus.INTERNAL_SERVER_ERROR).json(payload);
    }
};
exports.HttpExceptionFilter = HttpExceptionFilter;
exports.HttpExceptionFilter = HttpExceptionFilter = HttpExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], HttpExceptionFilter);
//# sourceMappingURL=http-exception.filter.js.map