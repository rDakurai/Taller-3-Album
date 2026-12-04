import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, ILike, Repository } from 'typeorm';
import { Foto } from './entities/foto.entity.js';
import { Etiqueta } from './entities/etiqueta.entity.js';
import { CrearFotoDto } from './dto/crear-foto.dto.js';
import { ActualizarFotoDto } from './dto/actualizar-foto.dto.js';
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
    @InjectRepository(Etiqueta)
    private readonly etiquetasRepo: Repository<Etiqueta>,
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

  async create(datos: CrearFotoDto, autorId: number): Promise<Foto> {
    const { etiquetas, ...campos } = datos;
    const foto = this.fotosRepo.create({
      ...campos,
      autor: { id: autorId } as Usuario,
      etiquetas: await this.resolverEtiquetas(etiquetas),
    });
    return this.fotosRepo.save(foto);
  }

  async update(id: number, datos: ActualizarFotoDto, usuario: UsuarioToken): Promise<Foto> {
    const foto = await this.findOne(id);
    const puede =
      usuario.rol === Rol.ADMIN ||
      (await this.fotosRepo.existsBy({ id, autor: { id: usuario.sub } }));
    if (!puede) throw new ForbiddenException('Solo el autor o un admin puede editar');
    const { etiquetas, ...cambios } = datos;
    this.fotosRepo.merge(foto, cambios);
    if (etiquetas) foto.etiquetas = await this.resolverEtiquetas(etiquetas);
    return this.fotosRepo.save(foto);
  }

  async remove(id: number): Promise<void> {
    const foto = await this.findOne(id);
    await this.fotosRepo.remove(foto);
  }

  // Reutiliza las etiquetas que ya existen y crea las nuevas
  private async resolverEtiquetas(textos: string[] = []): Promise<Etiqueta[]> {
    const unicos = [...new Set(textos.map((t) => t.trim()).filter(Boolean))];
    return Promise.all(
      unicos.map(async (texto) => (await this.etiquetasRepo.findOneBy({ texto })) ?? this.etiquetasRepo.save({ texto })),
    );
  }
}
