"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyKey = void 0;
const common_1 = require("@nestjs/common");
exports.IdempotencyKey = (0, common_1.createParamDecorator)((data, ctx) => {
    const req = ctx.switchToHttp().getRequest();
    const key = req.header('Idempotency-Key');
    if (!key)
        throw new common_1.BadRequestException('Missing Idempotency-Key header');
    return key;
});
//# sourceMappingURL=idempotency-key.decorator.js.map