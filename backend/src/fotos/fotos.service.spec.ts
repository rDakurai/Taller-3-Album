import { ForbiddenException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { FotosService } from './fotos.service.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';

function crear(esAutor: boolean) {
  const repo = {
    findOne: vi.fn(async () => ({ id: 1 })),
    existsBy: vi.fn(async () => esAutor),
    create: vi.fn((d) => d),
    merge: vi.fn(),
    save: vi.fn(async (f) => f),
  };
  const etiquetas = { findOneBy: vi.fn(async () => null), save: vi.fn(async (e) => e) };
  return { repo, service: new FotosService(repo as never, etiquetas as never) };
}

const usuario = { sub: 7, email: 'a@b.com', rol: Rol.USUARIO };

describe('FotosService: autoría', () => {
  it('asigna el autor del token', async () => {
    const { service } = crear(false);
    const foto = await service.create({ titulo: 'x', ruta: 'https://a.com/x.jpg' }, 7);
    expect(foto).toMatchObject({ titulo: 'x', autor: { id: 7 } });
  });

  it('rechaza a quien no es autor ni admin', async () => {
    const { service, repo } = crear(false);
    await expect(service.update(1, { titulo: 'x' }, usuario)).rejects.toThrow(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('permite al autor y al admin', async () => {
    const autor = crear(true);
    await autor.service.update(1, { titulo: 'x' }, usuario);
    expect(autor.repo.merge).toHaveBeenCalledWith({ id: 1 }, { titulo: 'x' });
    const admin = crear(false);
    await expect(admin.service.update(1, {}, { ...usuario, rol: Rol.ADMIN })).resolves.toBeDefined();
  });
});
