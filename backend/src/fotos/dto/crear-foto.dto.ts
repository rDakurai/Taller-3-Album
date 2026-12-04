import { IsArray, IsNumber, IsOptional, IsString, IsUrl, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CrearFotoDto {
  @MinLength(1)
  @MaxLength(100)
  titulo: string;

  @IsOptional()
  @IsString()
  descripcion?: string | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  calificacion?: number;

  @IsUrl()
  ruta: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  etiquetas?: string[];
}
