import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegistroDto {
  @IsNotEmpty() // sin decorador, whitelist borra el campo
  nombre: string;

  @IsEmail()
  email: string;

  @MinLength(8)
  password: string;
}
