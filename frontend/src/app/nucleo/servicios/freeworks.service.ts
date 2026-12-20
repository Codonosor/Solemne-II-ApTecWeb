import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Cliente,
  Comentario,
  Entregable,
  EstadoProyecto,
  Proyecto,
  ResumenTablero,
} from '../modelos/freeworks.modelos';

@Injectable({
  providedIn: 'root',
})
export class FreeworksService {
  private http = inject(HttpClient);
  // En desarrollo (puerto 4200) apunta a Django local; en Docker usa ruta relativa /api
  private apiUrl =
    window.location.port === '4200' ? 'http://127.0.0.1:8000/api' : '/api';

  // --- Clientes ---
  obtenerClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes/`);
  }

  crearCliente(datos: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(`${this.apiUrl}/clientes/`, datos);
  }

  // --- Proyectos ---
  obtenerProyectos(filtros?: {
    cliente?: string;
    estado?: string;
    prioridad?: string;
    buscar?: string;
  }): Observable<Proyecto[]> {
    let params = new HttpParams();
    if (filtros?.cliente) params = params.set('cliente', filtros.cliente);
    if (filtros?.estado) params = params.set('estado', filtros.estado);
    if (filtros?.prioridad) params = params.set('prioridad', filtros.prioridad);
    if (filtros?.buscar) params = params.set('buscar', filtros.buscar);
    return this.http.get<Proyecto[]>(`${this.apiUrl}/proyectos/`, { params });
  }

  obtenerProyecto(id: number): Observable<Proyecto> {
    return this.http.get<Proyecto>(`${this.apiUrl}/proyectos/${id}/`);
  }

  crearProyecto(datos: Partial<Proyecto>): Observable<Proyecto> {
    return this.http.post<Proyecto>(`${this.apiUrl}/proyectos/`, datos);
  }

  actualizarProyecto(id: number, datos: Partial<Proyecto>): Observable<Proyecto> {
    return this.http.put<Proyecto>(`${this.apiUrl}/proyectos/${id}/`, datos);
  }

  cambiarEstadoProyecto(id: number, estado: EstadoProyecto): Observable<Proyecto> {
    return this.http.patch<Proyecto>(`${this.apiUrl}/proyectos/${id}/cambiar-estado/`, { estado });
  }

  obtenerResumen(): Observable<ResumenTablero> {
    return this.http.get<ResumenTablero>(`${this.apiUrl}/proyectos/resumen/`);
  }

  // --- Entregables ---
  crearEntregable(datos: Partial<Entregable>): Observable<Entregable> {
    return this.http.post<Entregable>(`${this.apiUrl}/entregables/`, datos);
  }

  completarEntregable(id: number): Observable<Entregable> {
    return this.http.patch<Entregable>(`${this.apiUrl}/entregables/${id}/completar/`, {});
  }

  // --- Comentarios ---
  crearComentario(datos: Partial<Comentario>): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.apiUrl}/comentarios/`, datos);
  }
}
