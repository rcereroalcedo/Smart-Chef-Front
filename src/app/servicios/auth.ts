import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, TokenRespuesta } from '../modelos/auth';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/auth`;

  /** POST /auth/login */
  login(datos: LoginRequest): Observable<TokenRespuesta> {
    return this.http.post<TokenRespuesta>(`${this.url}/login`, datos);
  }

  guardarToken(token: string) { localStorage.setItem('token', token); }
  token(): string | null { return localStorage.getItem('token'); }
  logueado(): boolean { return this.token() !== null; }
  cerrarSesion() { localStorage.removeItem('token'); }
}
