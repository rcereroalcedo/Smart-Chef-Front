import { Component, computed, signal, inject, OnInit } from '@angular/core';
import { IonContent, IonButton, IonList, IonItem, IonLabel } from '@ionic/angular';
import { RECETAS } from '../../datos/recetas';
import { Coincidencia } from '../../modelos/coincidencia';
import { IngredienteDato } from '../../modelos/ingrediente-dato';
import { Ingrediente} from '../../servicios/ingrediente';
import { INGREDIENTES } from '../../datos/ingredientes';
import { TarjetaCoincidenciaComponent } from '../../componentes/tarjeta-coincidencia/tarjeta-coincidencia.component';
import { EstadoVacioComponent } from '../../componentes/estado-vacio/estado-vacio.component';
import { SelectorChipsComponent } from '../../componentes/selector-chips/selector-chips.component';
import { RecetaService } from '../../servicios/receta';
import { RecetaTarjeta } from '../../modelos/receta';

@Component({
  selector: 'app-buscar',
  templateUrl: './buscar.page.html',
  styleUrls: ['./buscar.page.scss'],
  imports: [IonContent, IonButton, IonList, IonItem, IonLabel, TarjetaCoincidenciaComponent, EstadoVacioComponent, SelectorChipsComponent],
})
export class BuscarPage implements OnInit {
  private ingredienteService = inject(Ingrediente);

  catalogo = signal<IngredienteDato[]>([]);   // llega de la API → signal
  seleccion = signal<number[]>([]);           // empieza sin nada elegido

  nombresElegidos = computed(() =>
    this.catalogo().filter(i => this.seleccion().includes(i.id)).map(i => i.nombre)
  );
  nombresDisponibles = computed(() =>
    this.catalogo().filter(i => !this.seleccion().includes(i.id)).map(i => i.nombre)
  );

  ngOnInit() {
    this.ingredienteService.buscar().subscribe(p => this.catalogo.set(p.content));
  }

  // Se recalcula sola cada vez que cambia la selección
  resultados = computed(() => this.calcular(this.seleccion()));

  anadir(id: number) {
    this.seleccion.update(lista => [...lista, id]);
  }

  quitar(id: number) {
    this.seleccion.update(lista => lista.filter(x => x !== id));
  }

  quitarPorNombre(nombre: string) {
    const ingrediente = this.catalogo().find(i => i.nombre === nombre);
    if (ingrediente) this.quitar(ingrediente.id);
  }

  anadirPorNombre(nombre: string) {
    const ingrediente = this.catalogo().find(i => i.nombre === nombre);
    if (ingrediente) this.anadir(ingrediente.id);
  }

  // RN-04: solo recetas de las que tienes MÁS del 50 %, de mayor a menor porcentaje
  private calcular(ids: number[]): Coincidencia[] {
    return RECETAS
      .map(receta => {
        const total = receta.ingredientes.length;
        const tengo = receta.ingredientes.filter(i => ids.includes(i.id)).length;
        const faltan = receta.ingredientes.filter(i => !ids.includes(i.id)).map(i => i.nombre);
        return { receta, tengo, total, faltan };
      })
      .filter(c => c.tengo / c.total > 0.5)
      .sort((a, b) =>
        b.tengo / b.total - a.tengo / a.total || a.receta.tiempoMin - b.receta.tiempoMin
      );
  }
}
