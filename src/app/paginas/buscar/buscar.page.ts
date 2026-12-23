import { Component, computed, signal, inject, OnInit } from '@angular/core';
import { IonContent, IonButton, IonSpinner } from '@ionic/angular';
import { Coincidencia } from '../../modelos/coincidencia';
import { Dificultad, Receta, RecetaPropuesta } from '../../modelos/receta';
import { IngredienteDato } from '../../modelos/ingrediente-dato';
import { IngredienteService } from '../../servicios/ingrediente';
import { RecetaService } from '../../servicios/receta';
import {TarjetaCoincidenciaComponent} from "../../componentes/tarjeta-coincidencia/tarjeta-coincidencia.component";
import {EstadoVacioComponent} from "../../componentes/estado-vacio/estado-vacio.component";
import {SelectorChipsComponent} from "../../componentes/selector-chips/selector-chips.component";

@Component({
  selector: 'app-buscar',
  templateUrl: './buscar.page.html',
  styleUrls: ['./buscar.page.scss'],
  imports: [IonContent, IonButton, IonSpinner , TarjetaCoincidenciaComponent, EstadoVacioComponent, SelectorChipsComponent],
})
export class BuscarPage implements OnInit {
  private ingredienteService = inject(IngredienteService);
  private recetaService = inject(RecetaService);

  catalogo = signal<IngredienteDato[]>([]);
  seleccion = signal<number[]>([]);

  nombresElegidos = computed(() =>
    this.catalogo().filter(i => this.seleccion().includes(i.id)).map(i => i.nombre)
  );
  nombresDisponibles = computed(() =>
    this.catalogo().filter(i => !this.seleccion().includes(i.id)).map(i => i.nombre)
  );

  ngOnInit() {
    this.ingredienteService.buscar().subscribe(p => this.catalogo.set(p.content));
  }

  resultados = signal<Coincidencia[]>([]);
  cargando = signal(false);
  error = signal('');
  buscado = signal(false);

  buscar() {
    this.cargando.set(true);
    this.error.set('');
    this.recetaService.buscarPorIngredientes(this.seleccion()).subscribe({
      next: lista => {
        this.resultados.set(lista.map(p => this.aCoincidencia(p)));
        this.buscado.set(true);
        this.cargando.set(false);
      },
      error: err => {
        this.error.set(err.status === 401
          ? 'Inicia sesión para buscar recetas'
          : 'No se han podido buscar recetas');
        this.cargando.set(false);
      },
    });
  }

  private aCoincidencia(p: RecetaPropuesta): Coincidencia {
    const receta: Receta = {
      id: p.id,
      titulo: p.nombre,
      descripcion: '',
      tiempoMin: p.tiempo,
      raciones: p.raciones,
      dificultad: p.dificultad as Dificultad,
      costeRacion: 0,
      nutricion: { calorias: p.calorias, proteinas: 0, hidratos: 0, grasas: 0 },
      vegetariana: false,
      sinGluten: false,
      rapida: p.tiempo <= 30,
      economica: false,
      favorita: false,
      foto: p.fotoPortada,
      ingredientes: [],
      pasos: [],
    };
    return {
      receta,
      tengo: p.ingredientesDisponibles,
      total: p.ingredientesTotales,
      faltan: p.faltan.map(f => f.nombre),
    };
  }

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
}
