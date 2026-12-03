import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity.js';

export const IS_PUBLIC = 'isPublic';
export const ROLES_KEY = 'roles';

export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_KEY, roles);

// payload del JWT que AuthGuard deja en req.usuario
export interface UsuarioToken {
  sub: number;
  email: string;
  rol: Rol;
}

export const UsuarioActual = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UsuarioToken =>
    context.switchToHttp().getRequest().usuario,
);
