import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FotosService } from '../../services/fotos-service';

@Component({
  imports: [FormsModule],
  selector: 'app-nueva-foto',
  templateUrl: './nueva-foto.html',
})
export class NuevaFoto {
  private fotosService = inject(FotosService);
  private router = inject(Router);
  protected titulo = signal('');
  protected ruta = signal('');
  protected calificacion = signal('0');
  protected etiquetas = signal('');
  protected errores = signal<string[]>([]);

  guardar() {
    this.fotosService
      .crear({
        titulo: this.titulo(),
        descripcion: null,
        ruta: this.ruta(),
        calificacion: Number(this.calificacion()),
        etiquetas: this.etiquetas().split(',').map((t) => t.trim()).filter(Boolean),
      })
      .subscribe({
        next: () => this.router.navigate(['/']),
        // Los mensajes de validación vienen del ValidationPipe del backend
        error: (e) => this.errores.set([e.error?.message].flat()),
      });
  }
}
