import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AlertaEntrega } from '../../nucleo/modelos/freeworks.modelos';

@Component({
  selector: 'app-banner-alertas',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule],
  template: `
    @if (alertas.length > 0) {
      <div class="banner-alertas">
        <div class="titulo-alerta">
          <span class="badge-alerta">Alertas ({{ alertas.length }})</span>
          <span>Entregas atrasadas o próximas a vencer:</span>
        </div>
        <div class="lista-alertas">
          @for (a of alertas; track a.id) {
            <div class="fila-alerta">
              <span>
                <strong>{{ a.entregable_titulo }}</strong> ({{ a.proyecto_titulo }}) —
                @if (a.atrasado) {
                  atrasado por {{ -a.dias_restantes }} día(s)
                } @else if (a.dias_restantes === 0) {
                  vence hoy
                } @else {
                  vence en {{ a.dias_restantes }} día(s)
                }
              </span>
              <a mat-button color="primary" [routerLink]="['/proyectos', a.proyecto_id]">Revisar</a>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .banner-alertas {
      background: #e3f2fd;
      border: 1px solid #90caf9;
      border-radius: 12px;
      padding: 14px 16px;
      margin-bottom: 18px;
      color: #0d47a1;
    }
    .titulo-alerta {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .badge-alerta {
      background: #1976d2;
      color: #ffffff;
      padding: 2px 10px;
      border-radius: 999px;
      font-size: 12px;
    }
    .lista-alertas {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .fila-alerta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 13px;
    }
  `],
})
export class BannerAlertasComponent {
  @Input() alertas: AlertaEntrega[] = [];
}
