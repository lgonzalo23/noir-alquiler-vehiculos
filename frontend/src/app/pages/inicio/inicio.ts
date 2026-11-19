import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { timeout } from 'rxjs';
import { Categoria } from '../../models';
import { CategoriaService } from '../../services/categoria';
@Component({
  imports: [RouterLink, FormsModule],
  selector: 'app-inicio',
  templateUrl: './inicio.html',
})
export class Inicio {
  route = inject(ActivatedRoute);
  private router = inject(Router);
  private servicio = inject(CategoriaService);
  categorias = signal<Categoria[]>([]);
  marca = '';
  categoria = '';
  constructor() {
    this.servicio
      .listar()
      .pipe(timeout(10000))
      .subscribe({
        next: (datos) => this.categorias.set(datos),
        error: () => this.categorias.set([]),
      });
  }
  buscar(): void {
    this.router.navigate(['/vehiculos'], {
      queryParams: { marca: this.marca.trim() || null, categoria: this.categoria || null },
    });
  }
}
