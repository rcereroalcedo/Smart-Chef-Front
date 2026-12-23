export interface LoginRequest { email: string; password: string; }
export interface TokenRespuesta {
  token: string;
  tipo: string;
  expiraEnSegundos: number;
  nombre: string;
  rol: string;
}
