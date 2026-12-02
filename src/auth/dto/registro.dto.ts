import { IsEmail, MinLength } from 'class-validator';

export class RegistroDto {
  nombre: string;

  @IsEmail()
  email: string;

  @MinLength(8)
  password: string;
}
