export type Dificultad = 'FACIL' | 'MEDIA' | 'DIFICIL';
export type Unidad = 'GRAMOS' | 'MILILITROS' | 'UNIDADES';

export interface IngredienteReceta {
  id: number;
  nombre: string;
  cantidad: number;
  unidad: Unidad;
}

export interface Paso {
  orden: number;
  titulo?: string;
  texto: string;
}

export interface Nutricion {
  calorias: number;
  proteinas: number;
  hidratos: number;
  grasas: number;
}

export interface Receta {
  id: number;
  titulo: string;
  descripcion: string;
  tiempoMin: number;
  raciones: number;
  dificultad: Dificultad;
  costeRacion: number;
  nutricion: Nutricion;
  vegetariana: boolean;
  sinGluten: boolean;
  rapida: boolean;
  economica: boolean;
  valoracion?: number;
  favorita: boolean;
  foto: string;
  ingredientes: IngredienteReceta[];
  pasos: Paso[];
}
export const TEXTO_DIFICULTAD: Record<Dificultad, string> = {
  FACIL: 'Fácil',
  MEDIA: 'Media',
  DIFICIL: 'Difícil',
};

export interface RecetaTarjeta {
  id: number;
  nombre: string;
  raciones: number;
  tiempo: number;
  calorias: number;
  dificultad: string;
  fotoPortada: string;
  autor: string;
}
export interface RecetaDetalle {
  id: number;
  nombre: string;
  descripcion: string;
  raciones: number;
  tiempo: number;
  dificultad: string;
  autor: string;
  calorias: number;
  costeTotal: number;
  costePorRacion: number;
  vegetariana: boolean;
  sinGluten: boolean;
  rapida: boolean;
  economica: boolean;
  ingredientes: {
    ingredienteId: number;
    nombre: string;
    cantidad: number;
    unidad: string;
    coste: number;
    vegetariano: boolean;
    sinGluten: boolean;
  }[];
  pasos: { numero: number; descripcion: string }[];
  fotos: { id: number; url: string; esPortada: boolean }[];
}

export interface FaltaIngrediente {
  ingredienteId: number;
  nombre: string;
  cantidad: number;
  unidad: string;
}

export interface RecetaPropuesta {
  id: number;
  nombre: string;
  raciones: number;
  tiempo: number;
  calorias: number;
  dificultad: string;
  fotoPortada: string;
  porcentajeCoincidencia: number;
  ingredientesDisponibles: number;
  ingredientesTotales: number;
  faltan: FaltaIngrediente[];
}
