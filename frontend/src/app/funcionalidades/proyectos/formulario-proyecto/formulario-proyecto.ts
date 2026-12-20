import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FreeworksService } from '../../../nucleo/servicios/freeworks.service';
import { Cliente } from '../../../nucleo/modelos/freeworks.modelos';

function validarRangoFechas(grupo: AbstractControl): ValidationErrors | null {
  const inicio = grupo.get('fecha_inicio')?.value;
  const entrega = grupo.get('fecha_entrega')?.value;
  if (inicio && entrega && entrega < inicio) {
    return { fechasInvalidas: true };
  }
  return null;
}

@Component({
  selector: 'app-formulario-proyecto',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  templateUrl: './formulario-proyecto.html',
  styleUrl: './formulario-proyecto.scss',
})
export class FormularioProyectoComponent implements OnInit {
  private fb = inject(FormBuilder);
  private servicio = inject(FreeworksService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  clientes = signal<Cliente[]>([]);
  esEdicion = signal<boolean>(false);
  guardando = signal<boolean>(false);
  mostrarNuevoCliente = signal<boolean>(false);
  proyectoId: number | null = null;

  formulario = this.fb.group(
    {
      titulo: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      cliente: [null as number | null, Validators.required],
      prioridad: ['MEDIA', Validators.required],
      fecha_inicio: ['', Validators.required],
      fecha_entrega: ['', Validators.required],
    },
    { validators: validarRangoFechas }
  );

  formCliente = this.fb.group({
    nombre: ['', Validators.required],
    empresa: [''],
    correo: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    this.servicio.obtenerClientes().subscribe({
      next: (datos) => this.clientes.set(datos),
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.proyectoId = Number(idParam);
      this.esEdicion.set(true);
      this.servicio.obtenerProyecto(this.proyectoId).subscribe({
        next: (p) => {
          this.formulario.patchValue({
            titulo: p.titulo,
            descripcion: p.descripcion,
            cliente: p.cliente,
            prioridad: p.prioridad,
            fecha_inicio: p.fecha_inicio,
            fecha_entrega: p.fecha_entrega,
          });
        },
      });
    }
  }

  crearClienteRapido(): void {
    if (this.formCliente.invalid) {
      this.formCliente.markAllAsTouched();
      return;
    }
    this.servicio.crearCliente(this.formCliente.value as Partial<Cliente>).subscribe({
      next: (nuevo) => {
        this.clientes.update((lista) => [...lista, nuevo]);
        this.formulario.patchValue({ cliente: nuevo.id });
        this.formCliente.reset();
        this.mostrarNuevoCliente.set(false);
        this.snack.open('Cliente registrado correctamente.', 'Cerrar', { duration: 2500 });
      },
      error: () => {
        this.snack.open('Error al crear cliente (verifica que el correo no esté repetido).', 'Cerrar', {
          duration: 3500,
        });
      },
    });
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    const datos = this.formulario.value as any;

    const peticion =
      this.esEdicion() && this.proyectoId
        ? this.servicio.actualizarProyecto(this.proyectoId, datos)
        : this.servicio.crearProyecto(datos);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.snack.open(
          this.esEdicion() ? 'Proyecto actualizado.' : 'Proyecto creado correctamente.',
          'Cerrar',
          { duration: 2500 }
        );
        this.router.navigate(['/proyectos']);
      },
      error: () => {
        this.guardando.set(false);
        this.snack.open('Revisa los datos ingresados e intenta nuevamente.', 'Cerrar', {
          duration: 3500,
        });
      },
    });
  }
}
