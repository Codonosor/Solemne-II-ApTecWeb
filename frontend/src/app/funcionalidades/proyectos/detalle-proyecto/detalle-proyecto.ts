import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FreeworksService } from '../../../nucleo/servicios/freeworks.service';
import { EstadoProyecto, Proyecto } from '../../../nucleo/modelos/freeworks.modelos';
import { InsigniaEstadoComponent } from '../../../compartido/insignia-estado/insignia-estado';
import { FormularioEntregableComponent } from '../formulario-entregable/formulario-entregable';

@Component({
  selector: 'app-detalle-proyecto',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatSnackBarModule,
    InsigniaEstadoComponent,
  ],
  templateUrl: './detalle-proyecto.html',
  styleUrl: './detalle-proyecto.scss',
})
export class DetalleProyectoComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private servicio = inject(FreeworksService);
  private fb = inject(FormBuilder);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  proyecto = signal<Proyecto | null>(null);
  cargando = signal(false);
  proyectoId = 0;

  formComentario = this.fb.group({
    autor: ['', Validators.required],
    contenido: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit(): void {
    this.proyectoId = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarDetalle();
  }

  cargarDetalle(): void {
    this.cargando.set(true);
    this.servicio.obtenerProyecto(this.proyectoId).subscribe({
      next: (datos) => {
        this.proyecto.set(datos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  cambiarEstado(nuevoEstado: EstadoProyecto): void {
    this.servicio.cambiarEstadoProyecto(this.proyectoId, nuevoEstado).subscribe({
      next: (actualizado) => {
        this.proyecto.set(actualizado);
        this.snack.open('Estado actualizado.', 'Cerrar', { duration: 2500 });
      },
      error: (err) => {
        const mensaje = err?.error?.detail || 'No se pudo cambiar el estado.';
        this.snack.open(mensaje, 'Cerrar', { duration: 4000 });
        this.cargarDetalle();
      },
    });
  }

  abrirDialogoEntregable(): void {
    const ref = this.dialog.open(FormularioEntregableComponent, {
      width: '440px',
      data: { proyectoId: this.proyectoId },
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) {
        this.snack.open('Entregable agregado.', 'Cerrar', { duration: 2500 });
        this.cargarDetalle();
      }
    });
  }

  completarEntregable(entregableId: number): void {
    this.servicio.completarEntregable(entregableId).subscribe({
      next: () => {
        this.snack.open('Entregable marcado como entregado.', 'Cerrar', { duration: 2500 });
        this.cargarDetalle();
      },
    });
  }

  agregarComentario(): void {
    if (this.formComentario.invalid) {
      this.formComentario.markAllAsTouched();
      return;
    }
    this.servicio
      .crearComentario({
        proyecto: this.proyectoId,
        autor: this.formComentario.value.autor!,
        contenido: this.formComentario.value.contenido!,
      })
      .subscribe({
        next: () => {
          this.formComentario.reset();
          this.snack.open('Comentario registrado.', 'Cerrar', { duration: 2500 });
          this.cargarDetalle();
        },
      });
  }
}
