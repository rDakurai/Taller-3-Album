import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { AlbumesService } from './albumes.service.js';
import { Public } from '../auth/decorators.js';

@Public()
@Controller('albumes')
export class AlbumesController {
  constructor(private readonly albumesService: AlbumesService) {}

  @Get()
  findAll() {
    return this.albumesService.findAll();
  }

  @Get(':id/fotos')
  findFotos(@Param('id', ParseIntPipe) id: number) {
    return this.albumesService.findFotos(id);
  }
}
