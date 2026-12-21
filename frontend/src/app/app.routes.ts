import { Routes } from '@angular/router';
import { TableroComponent } from './funcionalidades/tablero/tablero';
import { ListaProyectosComponent } from './funcionalidades/proyectos/lista-proyectos/lista-proyectos';
import { FormularioProyectoComponent } from './funcionalidades/proyectos/formulario-proyecto/formulario-proyecto';
import { DetalleProyectoComponent } from './funcionalidades/proyectos/detalle-proyecto/detalle-proyecto';

export const routes: Routes = [
  { path: '', redirectTo: 'tablero', pathMatch: 'full' },
  { path: 'tablero', component: TableroComponent },
  { path: 'proyectos', component: ListaProyectosComponent },
  { path: 'proyectos/nuevo', component: FormularioProyectoComponent },
  { path: 'proyectos/:id/editar', component: FormularioProyectoComponent },
  { path: 'proyectos/:id', component: DetalleProyectoComponent },
  { path: '**', redirectTo: 'tablero' },
];
