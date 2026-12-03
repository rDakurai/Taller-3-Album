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
  return { repo, service: new FotosService(repo as never) };
}

const usuario = { sub: 7, email: 'a@b.com', rol: Rol.USUARIO };

describe('FotosService: autoría', () => {
  it('asigna el autor del token e ignora id/autor del body', async () => {
    const { service } = crear(false);
    const foto = await service.create({ id: 99, titulo: 'x', autor: { id: 1 } as never }, 7);
    expect(foto).toEqual({ titulo: 'x', autor: { id: 7 } });
  });

  it('rechaza a quien no es autor ni admin', async () => {
    const { service, repo } = crear(false);
    await expect(service.update(1, { titulo: 'x' }, usuario)).rejects.toThrow(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('permite al autor y al admin, sin cambiar el autor', async () => {
    const autor = crear(true);
    await autor.service.update(1, { titulo: 'x', autor: { id: 2 } as never }, usuario);
    expect(autor.repo.merge).toHaveBeenCalledWith({ id: 1 }, { titulo: 'x' });
    const admin = crear(false);
    await expect(admin.service.update(1, {}, { ...usuario, rol: Rol.ADMIN })).resolves.toBeDefined();
  });
});
