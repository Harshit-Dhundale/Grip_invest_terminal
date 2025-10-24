import { createParamDecorator, ExecutionContext, BadRequestException } from '@nestjs/common';
export const IdempotencyKey = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  const key = req.header('Idempotency-Key');
  if (!key) throw new BadRequestException('Missing Idempotency-Key header');
  return key;
});
