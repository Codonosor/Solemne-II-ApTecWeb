import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-insignia-estado',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="insignia" [ngClass]="claseColor">
      {{ texto }}
    </span>
  `,
  styles: [`
    .insignia {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
    .estado-en-progreso { background: #e3f2fd; color: #1565c0; }
    .estado-finalizado  { background: #bae6fd; color: #0369a1; }
    .estado-atrasado    { background: #1d4ed8; color: #ffffff; }
    .estado-pendiente   { background: #f1f5f9; color: #475569; }
  `],
})
export class InsigniaEstadoComponent {
  @Input() codigo = '';
  @Input() texto = '';

  get claseColor(): string {
    switch (this.codigo) {
      case 'EN_PROGRESO': return 'estado-en-progreso';
      case 'FINALIZADO':
      case 'ENTREGADO':   return 'estado-finalizado';
      case 'ATRASADO':    return 'estado-atrasado';
      default:            return 'estado-pendiente';
    }
  }
}
