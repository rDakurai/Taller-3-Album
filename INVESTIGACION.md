# Investigación: `@nestjs/authentication` vs. lo hecho en clase

Fuente: https://docs.nestjs.com/security/authentication — versión en npm al consultar: **0.1.8** (publicada por primera vez el 29-09-2026), requiere NestJS 12.

| Tema | Nuestro código (sesión 4/6) | `@nestjs/authentication` |
|---|---|---|
| Guard global | `AuthGuard` propio registrado con `APP_GUARD` | Lo registra el módulo (`AuthenticationModule.forRoot`) |
| Cómo se lee la credencial | Solo `Bearer <JWT>`, a mano | *Providers* encadenables: cookie de sesión, access token, API keys |
| Usuario actual | `@UsuarioActual()` con `createParamDecorator` (devuelve el payload del JWT) | `@CurrentUser()` (devuelve lo que cargue tu `validate()`); en servicios, `AuthenticationContext` |
| Contraseñas | `bcryptjs`, 10 rondas | `PasswordHasher` con scrypt (módulo `crypto` de Node) |
| Tokens | Un access token JWT de 1 h; no se puede revocar | Access token corto + refresh token rotativo, revocable |
| Sesiones web | No hay | Sesiones en servidor con cookie, "cerrar sesión en todos lados" |
| Extras | No hay | Verificación de email, reset de contraseña, 2FA (TOTP), magic links, Google (OIDC), API keys |
| Permisos | `RolesGuard` propio + `@Roles` | Aparte, en `@nestjs/authorization` |
| Persistencia | Solo la tabla `usuarios` | Hay que implementar *stores* (sesiones, tokens, etc.); en memoria por defecto y en producción no arranca sin ellos |

## Conclusión

Para este álbum lo nuestro alcanza: es poco código y se entiende completo. El paquete conviene cuando hacen falta revocación, refresh tokens, 2FA o login social, porque escribir eso a mano es donde aparecen los fallos de seguridad. En contra: sigue en 0.x (la API puede cambiar) y obliga a implementar los *stores* en la base de datos.
