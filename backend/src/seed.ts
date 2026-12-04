import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import bcrypt from 'bcryptjs';
import { AppModule } from './app.module.js';
import { Foto } from './fotos/entities/foto.entity.js';
import { Album } from './albumes/entities/album.entity.js';
import { Etiqueta } from './fotos/entities/etiqueta.entity.js';
import { Rol, Usuario } from './usuarios/entities/usuario.entity.js';

const app = await NestFactory.createApplicationContext(AppModule);

const ds = app.get(DataSource);
await ds.query(
  'TRUNCATE fotos_etiquetas, fotos, etiquetas, albumes RESTART IDENTITY CASCADE',
);

// Usuarios de prueba (no se borran al re-ejecutar el seed)
const usuarios = ds.getRepository(Usuario);
for (const [nombre, email, password, rol] of [
  ['Admin', 'admin@album.com', 'Admin12345', Rol.ADMIN],
  ['Usuario', 'usuario@album.com', 'Usuario12345', Rol.USUARIO],
] as const) {
  if (!(await usuarios.findOneBy({ email }))) {
    await usuarios.save({ nombre, email, rol, password: await bcrypt.hash(password, 10) });
  }
}

const albumes = await ds.getRepository(Album).save(
  ['Viajes', 'Guayaquil', 'Naturaleza'].map((nombre) => ({ nombre })),
);
const etiquetas = await ds.getRepository(Etiqueta).save(
  ['playa', 'ciudad', 'noche', 'cielo', 'montaña', 'rio'].map((texto) => ({
    texto,
  })),
);
const azar = <T>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

for (let i = 1; i <= 20; i++) {
  await ds.getRepository(Foto).save({
    titulo: `Foto ${i}`,
    calificacion: Math.round(Math.random() * 50) / 10,
    ruta: `https://picsum.photos/id/${i * 10}/600/400`,
    album: azar(albumes),
    etiquetas: [...new Set([azar(etiquetas), azar(etiquetas)])],
  });
}

console.log('✔ Seed con relaciones listo');
await app.close();
