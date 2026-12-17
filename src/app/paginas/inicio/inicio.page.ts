import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent, IonButton, IonIcon, IonBadge, IonSearchbar, IonChip, IonSpinner, SearchbarCustomEvent,
} from '@ionic/angular';
import { Dificultad, Receta, RecetaTarjeta } from '../../modelos/receta';
import { RecetaService } from '../../servicios/receta';
import { TarjetaRecetaComponent } from '../../componentes/tarjeta-receta/tarjeta-receta.component';
import { EstadoVacioComponent } from '../../componentes/estado-vacio/estado-vacio.component';
import { NOTIFICACIONES } from '../../datos/notificaciones';

type Filtro = 'ECONOMICO' | 'SIN_GLUTEN' | 'RAPIDO' | 'VEGETARIANO';

// "Rápido" y "rapido" deben coincidir: se quitan tildes y mayúsculas
const normalizar = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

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
    this.recetaService.listar(0).subscribe({
      next: p => {
        this.recetas.set(p.content.map(r => this.aReceta(r)));
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se han podido cargar las recetas');
        this.cargando.set(false);
      },
    });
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

  recetasVisibles = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    const activos = this.activos();
    return this.recetas().filter(r =>
      activos.every(f => this.cumple(r, f)) &&
      (normalizar(r.titulo).includes(texto) ||
        r.ingredientes.some(i => normalizar(i.nombre).includes(texto)))
    );
  });

  private cumple(r: Receta, f: Filtro): boolean {
    switch (f) {
      case 'ECONOMICO': return r.economica;
      case 'SIN_GLUTEN': return r.sinGluten;
      case 'RAPIDO': return r.rapida;
      case 'VEGETARIANO': return r.vegetariana;
    }
  }

  buscar(evento: SearchbarCustomEvent) {
    this.busqueda.set(evento.detail.value ?? '');
  }

  alternar(filtro: Filtro) {
    this.activos.update(lista =>
      lista.includes(filtro) ? lista.filter(f => f !== filtro) : [...lista, filtro]
    );
  }

  estaActivo(filtro: Filtro): boolean {
    return this.activos().includes(filtro);
  }

  limpiar() {
    this.busqueda.set('');
    this.activos.set([]);
  }
}
