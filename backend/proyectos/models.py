from django.db import models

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
    # Campos para simular adjuntar archivos sin almacenamiento físico obligatorio
    archivo_nombre = models.CharField(max_length=255, blank=True)
    archivo_tipo = models.CharField(max_length=100, blank=True)
    archivo_tamano_kb = models.PositiveIntegerField(null=True, blank=True)
    fecha_entregado = models.DateField(null=True, blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['fecha_limite']
        verbose_name = 'Entregable'
        verbose_name_plural = 'Entregables'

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

    def __str__(self):
        return f"Comentario de {self.autor} en {self.proyecto.titulo}"