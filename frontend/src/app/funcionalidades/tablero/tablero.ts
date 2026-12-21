import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { FreeworksService } from '../../nucleo/servicios/freeworks.service';
import { ResumenTablero } from '../../nucleo/modelos/freeworks.modelos';
import { BannerAlertasComponent } from '../../compartido/banner-alertas/banner-alertas';

@Component({
  selector: 'app-tablero',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    BannerAlertasComponent,
  ],
  templateUrl: './tablero.html',
  styleUrl: './tablero.scss',
})
export class TableroComponent implements OnInit {
  private servicio = inject(FreeworksService);

  resumen = signal<ResumenTablero | null>(null);
  cargando = signal(false);

  ngOnInit(): void {
    this.cargando.set(true);
    this.servicio.obtenerResumen().subscribe({
      next: (datos) => {
        this.resumen.set(datos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  porcentaje(cantidad: number, total: number): number {
    return total ? Math.round((cantidad / total) * 100) : 0;
  }
}
