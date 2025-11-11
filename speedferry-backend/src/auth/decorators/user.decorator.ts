import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const User = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    // Se data for fornecido, retorna apenas essa propriedade do user
    // Caso contrário, retorna o objeto user completo
    return data ? user?.[data] : user;
  },
);

