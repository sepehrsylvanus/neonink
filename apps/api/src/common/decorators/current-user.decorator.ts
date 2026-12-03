import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthUser } from "@neonink/shared";
import type { Request } from "express";

export const CurrentUser = createParamDecorator(
  (field: keyof AuthUser | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) return undefined;
    return field ? user[field] : user;
  },
);
