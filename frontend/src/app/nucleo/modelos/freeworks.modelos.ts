export type EstadoProyecto = 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADO' | 'ATRASADO';
export type PrioridadProyecto = 'BAJA' | 'MEDIA' | 'ALTA';
export type EstadoEntregable = 'PENDIENTE' | 'ENTREGADO';

export interface Cliente {
  id: number;
  nombre: string;
  empresa: string;
  correo: string;
  telefono: string;
}

export interface Entregable {
  id: number;
  proyecto: number;
  titulo: string;
  descripcion: string;
  fecha_limite: string;
  estado: EstadoEntregable;
  estado_display: string;
  archivo_nombre: string;
  archivo_tipo: string;
  archivo_tamano_kb: number | null;
  fecha_entregado: string | null;
  dias_restantes: number;
  esta_atrasado: boolean;
}

export interface Comentario {
  id: number;
  proyecto: number;
  autor: string;
  contenido: string;
  creado_en: string;
}

export interface Proyecto {
  id: number;
  titulo: string;
  descripcion: string;
  cliente: number;
  cliente_nombre: string;
  cliente_empresa: string;
  estado: EstadoProyecto;
  estado_display: string;
  prioridad: PrioridadProyecto;
  prioridad_display: string;
  fecha_inicio: string;
  fecha_entrega: string;
  progreso: number;
  dias_restantes: number;
  esta_atrasado: boolean;
  entregables: Entregable[];
  comentarios: Comentario[];
}

export interface AlertaEntrega {
  id: number;
  proyecto_id: number;
  proyecto_titulo: string;
  entregable_titulo: string;
  fecha_limite: string;
  dias_restantes: number;
  atrasado: boolean;
}

export interface ResumenTablero {
  total_proyectos: number;
  por_estado: Record<EstadoProyecto, number>;
  progreso_promedio: number;
  alertas: AlertaEntrega[];
}
