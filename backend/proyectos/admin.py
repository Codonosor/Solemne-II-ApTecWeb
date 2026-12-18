from django.contrib import admin
from .models import Cliente, Proyecto, Entregable, Comentario


@admin.register(Cliente) 
class ClienteAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'empresa', 'correo', 'telefono')
    search_fields = ('nombre', 'empresa', 'correo')


@admin.register(Proyecto)
class ProyectoAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'cliente', 'estado', 'prioridad', 'fecha_inicio', 'fecha_entrega')
    list_filter = ('estado', 'prioridad', 'cliente')
    search_fields = ('titulo', 'descripcion')


@admin.register(Entregable)
class EntregableAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'proyecto', 'estado', 'fecha_limite', 'archivo_nombre')
    list_filter = ('estado',)
    search_fields = ('titulo', 'descripcion')


@admin.register(Comentario)
class ComentarioAdmin(admin.ModelAdmin):
    list_display = ('autor', 'proyecto', 'creado_en')
    search_fields = ('autor', 'contenido')