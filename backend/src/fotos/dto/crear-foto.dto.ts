import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CrearFotoDto {
  @MinLength(1)
  @MaxLength(100)
  titulo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string | null;

  @ApiPropertyOptional({ minimum: 0, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  calificacion?: number;

  @IsUrl()
  ruta: string;

  @ApiPropertyOptional({ type: [String], description: 'Textos; se crean si no existen' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  etiquetas?: string[];
}
