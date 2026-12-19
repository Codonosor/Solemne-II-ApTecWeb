from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class Cliente(models.Model):
    """Representa a un cliente que contrata proyectos en FreeWorks."""

    nombre = models.CharField(max_length=120)
    empresa = models.CharField(max_length=120, blank=True)
    correo = models.EmailField(unique=True)
    telefono = models.CharField(max_length=30, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['nombre']
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'

    def __str__(self):
        return f"{self.nombre} ({self.empresa})" if self.empresa else self.nombre


class Proyecto(models.Model):
    """Proyecto gestionado por un freelancer para un cliente."""

    ESTADOS = [
        ('PENDIENTE', 'Pendiente'),
        ('EN_PROGRESO', 'En progreso'),
        ('FINALIZADO', 'Finalizado'),
        ('ATRASADO', 'Atrasado'),
    ]

    PRIORIDADES = [
        ('BAJA', 'Baja'),
        ('MEDIA', 'Media'),
        ('ALTA', 'Alta'),
    ]

    # Transiciones permitidas por estado para evitar cambios inválidos
    TRANSICIONES_VALIDAS = {
        'PENDIENTE': ['EN_PROGRESO', 'ATRASADO', 'FINALIZADO'],
        'EN_PROGRESO': ['FINALIZADO', 'ATRASADO', 'PENDIENTE'],
        'ATRASADO': ['EN_PROGRESO', 'FINALIZADO'],
        'FINALIZADO': ['EN_PROGRESO'],
    }

    titulo = models.CharField(max_length=150)
    descripcion = models.TextField()
    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.CASCADE,
        related_name='proyectos'
    )
    estado = models.CharField(max_length=20, choices=ESTADOS, default='PENDIENTE')
    prioridad = models.CharField(max_length=10, choices=PRIORIDADES, default='MEDIA')
    fecha_inicio = models.DateField()
    fecha_entrega = models.DateField()
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['fecha_entrega', '-prioridad']
        verbose_name = 'Proyecto'
        verbose_name_plural = 'Proyectos'

    def clean(self):
        """Valida longitud mínima de textos y coherencia de fechas."""
        if len(self.titulo.strip()) < 3:
            raise ValidationError({'titulo': 'El título debe tener al menos 3 caracteres.'})
        if len(self.descripcion.strip()) < 10:
            raise ValidationError({'descripcion': 'La descripción debe tener al menos 10 caracteres.'})
        if self.fecha_inicio and self.fecha_entrega and self.fecha_entrega < self.fecha_inicio:
            raise ValidationError({
                'fecha_entrega': 'La fecha de entrega no puede ser anterior a la fecha de inicio.'
            })

    @property
    def progreso(self):
        """Calcula el porcentaje de entregables completados (0 a 100)."""
        total = self.entregables.count()
        if total == 0:
            return 100 if self.estado == 'FINALIZADO' else 0
        completados = self.entregables.filter(estado='ENTREGADO').count()
        return round((completados / total) * 100)

    @property
    def dias_restantes(self):
        """Días faltantes hasta la fecha de entrega (negativo si está vencido)."""
        hoy = timezone.localdate()
        return (self.fecha_entrega - hoy).days

    @property
    def esta_atrasado(self):
        """Indica si el proyecto superó su fecha de entrega sin finalizar."""
        if self.estado == 'FINALIZADO':
            return False
        return self.estado == 'ATRASADO' or self.dias_restantes < 0

    def cambiar_estado(self, nuevo_estado):
        """Aplica reglas de transición y restricciones de negocio al cambiar estado."""
        estados_validos = [codigo for codigo, _ in self.ESTADOS]
        if nuevo_estado not in estados_validos:
            raise ValidationError('Estado no válido.')

        if nuevo_estado == self.estado:
            return self

        permitidos = self.TRANSICIONES_VALIDAS.get(self.estado, [])
        if nuevo_estado not in permitidos:
            raise ValidationError(
                f"No se puede pasar de '{self.get_estado_display()}' a '{dict(self.ESTADOS)[nuevo_estado]}'."
            )

        if nuevo_estado == 'FINALIZADO' and self.entregables.filter(estado='PENDIENTE').exists():
            raise ValidationError(
                'No puedes finalizar el proyecto mientras existan entregables pendientes.'
            )

        self.estado = nuevo_estado
        self.save(update_fields=['estado', 'actualizado_en'])
        return self

    def __str__(self):
        return f"{self.titulo} - {self.get_estado_display()}"


class Entregable(models.Model):
    """Entregable asociado a un proyecto, con metadatos de archivo simulado."""

    ESTADOS = [
        ('PENDIENTE', 'Pendiente'),
        ('ENTREGADO', 'Entregado'),
    ]

    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name='entregables'
    )
    titulo = models.CharField(max_length=150)
    descripcion = models.TextField()
    fecha_limite = models.DateField()
    estado = models.CharField(max_length=15, choices=ESTADOS, default='PENDIENTE')
    archivo_nombre = models.CharField(max_length=255, blank=True)
    archivo_tipo = models.CharField(max_length=100, blank=True)
    archivo_tamano_kb = models.PositiveIntegerField(null=True, blank=True)
    fecha_entregado = models.DateField(null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['fecha_limite']
        verbose_name = 'Entregable'
        verbose_name_plural = 'Entregables'

    def clean(self):
        """Valida campos obligatorios y fecha límite respecto al proyecto."""
        if len(self.titulo.strip()) < 3:
            raise ValidationError({'titulo': 'El título del entregable debe tener al menos 3 caracteres.'})
        if self.proyecto_id and self.fecha_limite:
            if self.fecha_limite < self.proyecto.fecha_inicio:
                raise ValidationError({
                    'fecha_limite': 'La fecha límite no puede ser anterior al inicio del proyecto.'
                })

    @property
    def dias_restantes(self):
        """Días hasta la fecha límite del entregable."""
        return (self.fecha_limite - timezone.localdate()).days

    @property
    def esta_atrasado(self):
        """True si el entregable sigue pendiente y su fecha límite ya pasó."""
        return self.estado == 'PENDIENTE' and self.dias_restantes < 0

    def marcar_entregado(self):
        """Marca el entregable como entregado y avanza el proyecto si estaba pendiente."""
        self.estado = 'ENTREGADO'
        self.fecha_entregado = timezone.localdate()
        self.save(update_fields=['estado', 'fecha_entregado'])
        if self.proyecto.estado == 'PENDIENTE':
            self.proyecto.cambiar_estado('EN_PROGRESO')
        return self

    def __str__(self):
        return f"{self.titulo} ({self.proyecto.titulo})"


class Comentario(models.Model):
    """Comentario registrado por el cliente sobre un proyecto."""

    proyecto = models.ForeignKey(
        Proyecto,
        on_delete=models.CASCADE,
        related_name='comentarios'
    )
    autor = models.CharField(max_length=120)
    contenido = models.TextField()
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-creado_en']
        verbose_name = 'Comentario'
        verbose_name_plural = 'Comentarios'

    def clean(self):
        if len(self.contenido.strip()) < 2:
            raise ValidationError({'contenido': 'El comentario no puede estar vacío.'})

    def __str__(self):
        return f"Comentario de {self.autor} en {self.proyecto.titulo}"