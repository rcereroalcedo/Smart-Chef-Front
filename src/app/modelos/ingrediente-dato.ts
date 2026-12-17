/** Lo que devuelve GET /api/v1/ingredientes (un ingrediente del catálogo) */
export interface IngredienteDato {
  id: number;
  nombre: string;
  vegetariano: boolean;
  sinGluten: boolean;
  tipoCantidad: string;   // GRAMOS, MILILITROS o UNIDADES
  precio: number;
  calorias: number;
}
