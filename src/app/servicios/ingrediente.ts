import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pagina } from '../modelos/pagina';
import { IngredienteDato } from '../modelos/ingrediente-dato';

@Service()
export class IngredienteService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/ingredientes`;

  /** GET /ingredientes?texto=…&size=100 */
  buscar(texto = ''): Observable<Pagina<IngredienteDato>> {
    let params = new HttpParams().set('size', 100);
    if (texto) {
      params = params.set('texto', texto);
    }
    return this.http.get<Pagina<IngredienteDato>>(this.url, { params });
  }
}
