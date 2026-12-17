import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pagina } from '../modelos/pagina';
import { RecetaTarjeta } from '../modelos/receta';

@Service()
export class RecetaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/recetas`;   // → /api/v1/recetas

  /** GET /recetas?page=…&size=… */
  listar(pagina: number): Observable<Pagina<RecetaTarjeta>> {
    const params = new HttpParams()
      .set('page', pagina)
      .set('size', 20);
    return this.http.get<Pagina<RecetaTarjeta>>(this.url, { params });
  }
}
