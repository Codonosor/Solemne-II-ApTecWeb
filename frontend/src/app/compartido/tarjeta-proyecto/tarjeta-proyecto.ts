import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Proyecto } from '../../nucleo/modelos/freeworks.modelos';
import { InsigniaEstadoComponent } from '../insignia-estado/insignia-estado';

@Component({
  selector: 'app-tarjeta-proyecto',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    InsigniaEstadoComponent,
  ],
  template: `
    <mat-card class="tarjeta-fria tarjeta-proyecto">
      <div class="cabecera">
        <div>
          <h3>{{ proyecto.titulo }}</h3>
          <p class="cliente">{{ proyecto.cliente_nombre }} · {{ proyecto.cliente_empresa || 'Independiente' }}</p>
        </div>
        <app-insignia-estado [codigo]="proyecto.estado" [texto]="proyecto.estado_display" />
      </div>

      <p class="descripcion">{{ proyecto.descripcion }}</p>

      <div class="progreso-bloque">
        <div class="progreso-texto">
          <span>Avance</span>
          <strong>{{ proyecto.progreso }}%</strong>
        </div>
        <mat-progress-bar mode="determinate" [value]="proyecto.progreso"></mat-progress-bar>
      </div>

      <div class="pie">
        <span class="meta">Prioridad: <strong>{{ proyecto.prioridad_display }}</strong> · Entrega: {{ proyecto.fecha_entrega }}</span>
        <div class="acciones">
          <a mat-stroked-button color="primary" [routerLink]="['/proyectos', proyecto.id]">Ver detalle</a>
        </div>
      </div>
    </mat-card>
  `,
  styles: [`
    .tarjeta-proyecto { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .cabecera { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    h3 { margin: 0; font-size: 16px; color: #0d47a1; }
    .cliente { margin: 2px 0 0; font-size: 12px; color: #64748b; }
    .descripcion { margin: 0; font-size: 13px; color: #334155; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .progreso-texto { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px; color: #1565c0; }
    .pie { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #64748b; }
  `],
})
export class TarjetaProyectoComponent {
  @Input({ required: true }) proyecto!: Proyecto;
}
