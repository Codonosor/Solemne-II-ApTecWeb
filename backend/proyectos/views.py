from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Cliente, Proyecto, Entregable, Comentario
from .serializers import (
    ClienteSerializer,
    ProyectoSerializer,
    EntregableSerializer,
    ComentarioSerializer,
)


class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer


class ProyectoViewSet(viewsets.ModelViewSet):
    serializer_class = ProyectoSerializer

    def get_queryset(self):
        queryset = Proyecto.objects.select_related('cliente').prefetch_related(
            'entregables', 'comentarios'
        )
        cliente = self.request.query_params.get('cliente')
        estado = self.request.query_params.get('estado')
        prioridad = self.request.query_params.get('prioridad')
        buscar = self.request.query_params.get('buscar')

        if cliente:
            queryset = queryset.filter(cliente_id=cliente)
        if estado:
            queryset = queryset.filter(estado=estado)
        if prioridad:
            queryset = queryset.filter(prioridad=prioridad)
        if buscar:
            queryset = queryset.filter(
                Q(titulo__icontains=buscar)
                | Q(descripcion__icontains=buscar)
                | Q(entregables__titulo__icontains=buscar)
            ).distinct()

        return queryset

    @action(detail=True, methods=['patch'], url_path='cambiar-estado')
    def cambiar_estado(self, request, pk=None):
        """Permite cambiar el estado del proyecto validando transiciones."""
        proyecto = self.get_object()
        nuevo_estado = request.data.get('estado')
        try:
            proyecto.cambiar_estado(nuevo_estado)
        except DjangoValidationError as e:
            return Response({'detail': e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
        return Response(self.get_serializer(proyecto).data)

    @action(detail=False, methods=['get'], url_path='resumen')
    def resumen(self, request):
        """Devuelve métricas y alertas de entregas atrasadas para el tablero."""
        proyectos = Proyecto.objects.prefetch_related('entregables').all()
        total = proyectos.count()
        por_estado = {
            'PENDIENTE': proyectos.filter(estado='PENDIENTE').count(),
            'EN_PROGRESO': proyectos.filter(estado='EN_PROGRESO').count(),
            'FINALIZADO': proyectos.filter(estado='FINALIZADO').count(),
            'ATRASADO': proyectos.filter(estado='ATRASADO').count(),
        }
        progreso_promedio = round(sum(p.progreso for p in proyectos) / total) if total else 0

        entregables_pendientes = Entregable.objects.select_related('proyecto').filter(estado='PENDIENTE')
        alertas = [
            {
                'id': e.id,
                'proyecto_id': e.proyecto_id,
                'proyecto_titulo': e.proyecto.titulo,
                'entregable_titulo': e.titulo,
                'fecha_limite': e.fecha_limite,
                'dias_restantes': e.dias_restantes,
                'atrasado': e.esta_atrasado,
            }
            for e in entregables_pendientes
            if e.dias_restantes <= 3
        ]

        return Response({
            'total_proyectos': total,
            'por_estado': por_estado,
            'progreso_promedio': progreso_promedio,
            'alertas': alertas,
        })


class EntregableViewSet(viewsets.ModelViewSet):
    serializer_class = EntregableSerializer

    def get_queryset(self):
        queryset = Entregable.objects.select_related('proyecto').all()
        proyecto_id = self.request.query_params.get('proyecto')
        if proyecto_id:
            queryset = queryset.filter(proyecto_id=proyecto_id)
        return queryset

    @action(detail=True, methods=['patch'], url_path='completar')
    def completar(self, request, pk=None):
        """Marca el entregable como entregado."""
        entregable = self.get_object()
        entregable.marcar_entregado()
        return Response(self.get_serializer(entregable).data)


class ComentarioViewSet(viewsets.ModelViewSet):
    serializer_class = ComentarioSerializer

    def get_queryset(self):
        queryset = Comentario.objects.select_related('proyecto').all()
        proyecto_id = self.request.query_params.get('proyecto')
        if proyecto_id:
            queryset = queryset.filter(proyecto_id=proyecto_id)
        return queryset
