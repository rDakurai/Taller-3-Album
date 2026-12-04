import { PartialType } from '@nestjs/swagger';
import { CrearFotoDto } from './crear-foto.dto.js';

export class ActualizarFotoDto extends PartialType(CrearFotoDto) {}
