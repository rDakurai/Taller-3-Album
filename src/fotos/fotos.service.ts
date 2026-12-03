import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, Repository } from 'typeorm';
import { Foto } from './entities/foto.entity.js';
import type { UsuarioToken } from '../auth/decorators.js';
import { Rol, type Usuario } from '../usuarios/entities/usuario.entity.js';


export interface FiltroFotos {
  min: number; max: number; q?: string; page: number; limit: number;
}

@Injectable()
export class FotosService {
  constructor(
    @InjectRepository(Foto)
    private readonly fotosRepo: Repository<Foto>,
  ) {}

  async findAll({ min, max, q, page, limit }: FiltroFotos) {
    const [data, total] = await this.fotosRepo.findAndCount({
      where: {
        calificacion: Between(min, max),
        ...(q && { titulo: ILike(`%${q}%`) }),
      },
      relations: { etiquetas: true },
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Foto> {
    const foto = await this.fotosRepo.findOne({
      where: { id },
      relations: { album: true, etiquetas: true },
    });
    if (!foto) {
      throw new NotFoundException(`Foto ${id} no encontrada`);
    }
    return foto;
  }

  create(datos: Partial<Foto>, autorId: number): Promise<Foto> {
    // sin id: save() con un id existente sobrescribiría la foto de otro
    const { id: _id, autor: _autor, ...campos } = datos;
    const foto = this.fotosRepo.create({ ...campos, autor: { id: autorId } as Usuario });
    return this.fotosRepo.save(foto);
  }

  async update(id: number, datos: Partial<Foto>, usuario: UsuarioToken): Promise<Foto> {
    const foto = await this.findOne(id);
    const puede =
      usuario.rol === Rol.ADMIN ||
      (await this.fotosRepo.existsBy({ id, autor: { id: usuario.sub } }));
    if (!puede) throw new ForbiddenException('Solo el autor o un admin puede editar');
    // el body no puede cambiar ni el id ni el autor
    const { id: _id, autor: _autor, ...cambios } = datos;
    this.fotosRepo.merge(foto, cambios);
    return this.fotosRepo.save(foto);
  }

  async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotosRepo.remove(foto);
  }
}
