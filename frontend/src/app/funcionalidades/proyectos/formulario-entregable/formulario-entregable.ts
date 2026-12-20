import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FreeworksService } from '../../../nucleo/servicios/freeworks.service';

@Component({
  selector: 'app-formulario-entregable',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './formulario-entregable.html',
  styleUrl: './formulario-entregable.scss',
})
export class FormularioEntregableComponent {
  private fb = inject(FormBuilder);
  private servicio = inject(FreeworksService);
  private dialogRef = inject(MatDialogRef<FormularioEntregableComponent>);
  private snack = inject(MatSnackBar);
  private data = inject<{ proyectoId: number }>(MAT_DIALOG_DATA);

  guardando = signal(false);
  archivoNombre = signal('');
  archivoTipo = signal('');
  archivoTamanoKb = signal<number | null>(null);

  formulario = this.fb.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required, Validators.minLength(5)]],
    fecha_limite: ['', Validators.required],
  });

  alSeleccionarArchivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    this.archivoNombre.set(archivo.name);
    this.archivoTipo.set(archivo.type || 'application/octet-stream');
    this.archivoTamanoKb.set(Math.max(1, Math.round(archivo.size / 1024)));
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.servicio
      .crearEntregable({
        proyecto: this.data.proyectoId,
        titulo: this.formulario.value.titulo!,
        descripcion: this.formulario.value.descripcion!,
        fecha_limite: this.formulario.value.fecha_limite!,
        archivo_nombre: this.archivoNombre(),
        archivo_tipo: this.archivoTipo(),
        archivo_tamano_kb: this.archivoTamanoKb(),
      })
      .subscribe({
        next: (creado) => {
          this.guardando.set(false);
          this.dialogRef.close(creado);
        },
        error: () => {
          this.guardando.set(false);
          this.snack.open(
            'Error: verifica que la fecha límite no sea anterior al inicio del proyecto.',
            'Cerrar',
            { duration: 3500 }
          );
        },
      });
  }

  cerrar(): void {
    this.dialogRef.close(null);
  }
}
