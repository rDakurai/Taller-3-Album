import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFloatPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { FotosService } from './fotos.service.js';
import { Public, Roles, UsuarioActual, type UsuarioToken } from '../auth/decorators.js';
import { Rol } from '../usuarios/entities/usuario.entity.js';
import { CrearFotoDto } from './dto/crear-foto.dto.js';
import { ActualizarFotoDto } from './dto/actualizar-foto.dto.js';

@Controller('fotos')
export class FotosController {
  constructor(private readonly fotosService: FotosService) {}

  // /api/fotos?min=3&max=5&q=foto&page=1&limit=5
  @Public()
  @Get()
  findAll(
    @Query('min', new DefaultValuePipe(0), ParseFloatPipe) min: number,
    @Query('max', new DefaultValuePipe(5), ParseFloatPipe) max: number,
    @Query('q') q: string | undefined,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.fotosService.findAll({ min, max, q, page, limit });
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.findOne(id);
  }

  @Post()
  create(@Body() datos: CrearFotoDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.fotosService.create(datos, usuario.sub);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() datos: ActualizarFotoDto,
    @UsuarioActual() usuario: UsuarioToken,
  ) {
    return this.fotosService.update(id, datos, usuario);
  }

  @Roles(Rol.ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.fotosService.remove(id);
  }
}
