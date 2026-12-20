import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { FreeworksService } from '../../../nucleo/servicios/freeworks.service';
import { Cliente, Proyecto } from '../../../nucleo/modelos/freeworks.modelos';
import { TarjetaProyectoComponent } from '../../../compartido/tarjeta-proyecto/tarjeta-proyecto';

@Component({
  selector: 'app-lista-proyectos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressBarModule,
    TarjetaProyectoComponent,
  ],
  templateUrl: './lista-proyectos.html',
  styleUrl: './lista-proyectos.scss',
})
export class ListaProyectosComponent implements OnInit {
  private servicio = inject(FreeworksService);

  proyectos = signal<Proyecto[]>([]);
  clientes = signal<Cliente[]>([]);
  cargando = signal<boolean>(false);

  buscarTexto = '';
  filtroCliente = '';
  filtroEstado = '';
  filtroPrioridad = '';

  ngOnInit(): void {
    this.servicio.obtenerClientes().subscribe({
      next: (datos) => this.clientes.set(datos),
    });
    this.cargarProyectos();
  }

  cargarProyectos(): void {
    this.cargando.set(true);
    this.servicio
      .obtenerProyectos({
        buscar: this.buscarTexto.trim(),
        cliente: this.filtroCliente,
        estado: this.filtroEstado,
        prioridad: this.filtroPrioridad,
      })
      .subscribe({
        next: (datos) => {
          this.proyectos.set(datos);
          this.cargando.set(false);
        },
        error: () => this.cargando.set(false),
      });
  }

  limpiarFiltros(): void {
    this.buscarTexto = '';
    this.filtroCliente = '';
    this.filtroEstado = '';
    this.filtroPrioridad = '';
    this.cargarProyectos();
  }
}
