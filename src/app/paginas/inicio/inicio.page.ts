import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonButton, IonIcon, IonBadge, IonSearchbar, IonChip, IonSpinner, SearchbarCustomEvent,
} from '@ionic/angular';
import { Dificultad, Receta, RecetaTarjeta } from '../../modelos/receta';
import {FiltrosReceta, RecetaService} from '../../servicios/receta';
import { TarjetaRecetaComponent } from '../../componentes/tarjeta-receta/tarjeta-receta.component';
import { EstadoVacioComponent } from '../../componentes/estado-vacio/estado-vacio.component';
import { NOTIFICACIONES } from '../../datos/notificaciones';

type Filtro = 'ECONOMICO' | 'SIN_GLUTEN' | 'RAPIDO' | 'VEGETARIANO';


@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
    RouterLink, IonContent, IonButton, IonIcon, IonBadge, IonSearchbar, IonChip, IonSpinner,
    TarjetaRecetaComponent, EstadoVacioComponent,
  ],
})
export class InicioPage implements OnInit {

  private recetaService = inject(RecetaService);
  nombre = 'Julián';
  iniciales = 'JR';
  recetas = signal<Receta[]>([]);   // lo que llega de la API → signal
  cargando = signal(true);
  error = signal('');
  hayMas = signal(false);
  private pagina = 0;

  filtros: { valor: Filtro; texto: string }[] = [
    { valor: 'ECONOMICO', texto: 'Económico' },
    { valor: 'SIN_GLUTEN', texto: 'Sin gluten' },
    { valor: 'RAPIDO', texto: 'Rápido' },
    { valor: 'VEGETARIANO', texto: 'Vegetariano' },
  ];

  sinLeer = NOTIFICACIONES.filter(n => !n.leida).length;

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.pagina = 0;
    this.recetaService.listar(0, this.filtrosActuales()).subscribe({
      next: p => {
        this.recetas.set(p.content.map(r => this.aReceta(r)));
        this.hayMas.set(p.content.length === 20);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se han podido cargar las recetas');
        this.cargando.set(false);
      },
    });
  }

  cargarMas() {
    this.pagina++;
    this.recetaService.listar(this.pagina, this.filtrosActuales()).subscribe(p => {
      this.recetas.set([...this.recetas(), ...p.content.map(r => this.aReceta(r))]);
      this.hayMas.set(p.content.length === 20);
    });
  }

  private filtrosActuales(): FiltrosReceta {
    const activos = this.activos();
    return {
      nombre: this.busqueda().trim(),
      vegetariana: activos.includes('VEGETARIANO'),
      sinGluten: activos.includes('SIN_GLUTEN'),
      rapida: activos.includes('RAPIDO'),
      economica: activos.includes('ECONOMICO'),
    };
  }

// De lo que manda la API a lo que pinta la tarjeta
  private aReceta(r: RecetaTarjeta): Receta {
    return {
      id: r.id,
      titulo: r.nombre,
      descripcion: '',
      tiempoMin: r.tiempo,
      raciones: r.raciones,
      dificultad: r.dificultad as Dificultad,
      costeRacion: 0,
      nutricion: { calorias: r.calorias, proteinas: 0, hidratos: 0, grasas: 0 },
      vegetariana: false,
      sinGluten: false,
      rapida: r.tiempo <= 30,
      economica: false,
      favorita: false,
      foto: r.fotoPortada,
      ingredientes: [],
      pasos: [],
    };
  }

  // Lo que guarda la página: dos señales
  busqueda = signal('');
  activos = signal<Filtro[]>([]);

  // Lo que se calcula a partir de ellas
  hayFiltros = computed(() => this.busqueda().trim() !== '' || this.activos().length > 0);

  buscar(evento: SearchbarCustomEvent) {
    this.busqueda.set(evento.detail.value ?? '');
    this.cargar();
  }

  alternar(filtro: Filtro) {
    this.activos.update(lista =>
      lista.includes(filtro) ? lista.filter(f => f !== filtro) : [...lista, filtro]
    );
    this.cargar();
  }

  estaActivo(filtro: Filtro): boolean {
    return this.activos().includes(filtro);
  }

  limpiar() {
    this.busqueda.set('');
    this.activos.set([]);
    this.cargar();
  }
}
