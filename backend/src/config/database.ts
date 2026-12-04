import { fileURLToPath } from 'node:url';
import type { DataSourceOptions } from 'typeorm';

const ruta = (relativa: string) => fileURLToPath(new URL(relativa, import.meta.url));

export function opcionesBD(env = process.env): DataSourceOptions {
  const produccion = env.NODE_ENV === 'production';
  return {
    type: 'postgres',
    ...(env.DATABASE_URL
      ? { url: env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
      : {
          host: env.DB_HOST,
          port: Number(env.DB_PORT ?? 5432),
          username: env.DB_USER,
          password: env.DB_PASSWORD,
          database: env.DB_NAME,
        }),
    entities: [ruta('../**/*.entity.js')],
    migrations: [ruta('../migrations/*.js')],
    synchronize: !produccion, // en producción, SOLO migraciones
    migrationsRun: produccion, // aplica migraciones pendientes al arrancar
  };
}
