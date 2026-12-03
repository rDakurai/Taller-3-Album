import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';

@Component({
  imports: [FormsModule],
  selector: 'app-registro',
  templateUrl: './registro.html',
})
export class Registro {
  private auth = inject(AuthService);
  private router = inject(Router);
  protected nombre = signal('');
  protected email = signal('');
  protected password = signal('');
  protected errores = signal<string[]>([]);

  registrar() {
    this.auth.registro(this.nombre(), this.email(), this.password()).subscribe({
      next: () =>
        this.auth.login(this.email(), this.password()).subscribe(() => this.router.navigate(['/'])),
      error: (e) => this.errores.set([e.error?.message].flat()),
    });
  }
}
