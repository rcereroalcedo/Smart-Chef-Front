import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pagina } from '../modelos/pagina';
import {RecetaDetalle, RecetaPropuesta, RecetaTarjeta} from '../modelos/receta';

export interface FiltrosReceta {
  nombre: string;
  vegetariana: boolean;
  sinGluten: boolean;
  rapida: boolean;
  economica: boolean;
}

@Service()
export class RecetaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/recetas`;

  listar(pagina: number, filtros?: FiltrosReceta): Observable<Pagina<RecetaTarjeta>> {
    let params = new HttpParams()
      .set('page', pagina)
      .set('size', 20);

    if (filtros?.nombre) params = params.set('nombre', filtros.nombre);
    if (filtros?.vegetariana) params = params.set('vegetariana', true);
    if (filtros?.sinGluten) params = params.set('sinGluten', true);
    if (filtros?.rapida) params = params.set('rapida', true);
    if (filtros?.economica) params = params.set('economica', true);

    return this.http.get<Pagina<RecetaTarjeta>>(this.url, { params });
  }

  obtener(id: number): Observable<RecetaDetalle> {
    return this.http.get<RecetaDetalle>(`${this.url}/${id}`);
  }

  buscarPorIngredientes(ids: number[]): Observable<RecetaPropuesta[]> {
    return this.http.post<RecetaPropuesta[]>(
      `${this.url}/buscar-por-ingredientes`,
      { ingredienteIds: ids });
  }
}
