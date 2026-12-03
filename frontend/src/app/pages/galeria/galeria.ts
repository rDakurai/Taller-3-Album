import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth-service';
import { FotosService } from '../../services/fotos-service';
import { Foto } from '../../models/foto';

@Component({
  imports: [FormsModule],
  selector: 'app-galeria',
  templateUrl: './galeria.html',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);
  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected cargando = signal(true);
  protected busqueda = signal('');
  protected page = signal(1);
  protected limit = 12;
  protected error = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({ q: this.busqueda(), page: this.page(), limit: this.limit })
      .subscribe((pagina) => {
        this.fotos.set(pagina.data);
        this.total.set(pagina.total);
        this.cargando.set(false);
      });
  }

  anterior() {
    this.page.update((p) => p - 1);
    this.cargar();
  }

  siguiente() {
    this.page.update((p) => p + 1);
    this.cargar();
  }

  hayMas() {
    return this.page() * this.limit < this.total();
  }

  editarCalificacion(foto: Foto, valor: string) {
    this.fotosService.editarCalificacion(foto.id, Number(valor)).subscribe({
      next: (actualizada) =>
        this.fotos.update((l) => l.map((f) => (f.id === foto.id ? { ...f, calificacion: actualizada.calificacion } : f))),
      error: (e) => alert(e.status === 403 ? 'Solo el autor o un admin puede editar' : 'Error'),
    });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () => this.fotos.update((l) => l.filter((f) => f.id !== foto.id)),
      error: (e) => alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error'),
    });
  }
}
