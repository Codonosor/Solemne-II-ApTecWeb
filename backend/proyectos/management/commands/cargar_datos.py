from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from proyectos.models import Cliente, Proyecto, Entregable, Comentario


class Command(BaseCommand):
    help = 'Carga datos iniciales de prueba para FreeWorks.'

    def handle(self, *args, **options):
        if Proyecto.objects.exists():
            self.stdout.write(self.style.WARNING('Ya existen proyectos cargados.'))
            return

        hoy = timezone.localdate()
        c1 = Cliente.objects.create(nombre='Camila Rojas', empresa='Café Austral', correo='camila@cafeaustral.cl')
        c2 = Cliente.objects.create(nombre='Matías Soto', empresa='Logística Norte', correo='matias@lognorte.cl')

        p1 = Proyecto.objects.create(
            titulo='Rediseño E-Commerce',
            descripcion='Actualización completa del catálogo y carrito de compras.',
            cliente=c1,
            estado='EN_PROGRESO',
            prioridad='ALTA',
            fecha_inicio=hoy - timedelta(days=10),
            fecha_entrega=hoy + timedelta(days=7),
        )
        p2 = Proyecto.objects.create(
            titulo='Portal de Seguimiento',
            descripcion='Panel web para rastreo de despachos en tiempo real.',
            cliente=c2,
            estado='ATRASADO',
            prioridad='ALTA',
            fecha_inicio=hoy - timedelta(days=20),
            fecha_entrega=hoy - timedelta(days=2),
        )
        p3 = Proyecto.objects.create(
            titulo='Landing Campaña Verano',
            descripcion='Página promocional responsiva con formulario de contacto.',
            cliente=c1,
            estado='FINALIZADO',
            prioridad='MEDIA',
            fecha_inicio=hoy - timedelta(days=15),
            fecha_entrega=hoy - timedelta(days=3),
        )

        Entregable.objects.create(
            proyecto=p1, titulo='Wireframes UI', descripcion='Bocetos principales',
            fecha_limite=hoy - timedelta(days=4), estado='ENTREGADO',
            archivo_nombre='wireframes_v2.pdf', archivo_tipo='application/pdf', archivo_tamano_kb=1420,
            fecha_entregado=hoy - timedelta(days=4),
        )
        Entregable.objects.create(
            proyecto=p1, titulo='Integración Pasarela', descripcion='Pruebas en sandbox',
            fecha_limite=hoy + timedelta(days=2), estado='PENDIENTE',
        )
        Entregable.objects.create(
            proyecto=p2, titulo='Módulo de Reportes', descripcion='Exportación CSV',
            fecha_limite=hoy - timedelta(days=3), estado='PENDIENTE',
        )
        Entregable.objects.create(
            proyecto=p3, titulo='Versión Final Producción', descripcion='Despliegue completado',
            fecha_limite=hoy - timedelta(days=4), estado='ENTREGADO',
            archivo_nombre='landing_build.zip', archivo_tipo='application/zip', archivo_tamano_kb=3200,
            fecha_entregado=hoy - timedelta(days=4),
        )

        Comentario.objects.create(
            proyecto=p1, autor='Camila Rojas',
            contenido='Me encantaron los wireframes, avancemos con la pasarela de pago.'
        )
        self.stdout.write(self.style.SUCCESS('Datos iniciales de FreeWorks cargados correctamente.'))
