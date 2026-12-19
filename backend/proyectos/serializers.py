from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from .models import Cliente, Proyecto, Entregable, Comentario


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = '__all__'


class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = '__all__'

    def validate(self, attrs):
        instancia = Comentario(**attrs)
        try:
            instancia.clean()
        except DjangoValidationError as e:
            raise serializers.ValidationError(e.message_dict)
        return attrs


class EntregableSerializer(serializers.ModelSerializer):
    dias_restantes = serializers.ReadOnlyField()
    esta_atrasado = serializers.ReadOnlyField()
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)

    class Meta:
        model = Entregable
        fields = '__all__'

    def validate(self, attrs):
        instancia = self.instance or Entregable()
        for campo, valor in attrs.items():
            setattr(instancia, campo, valor)
        try:
            instancia.clean()
        except DjangoValidationError as e:
            raise serializers.ValidationError(e.message_dict)
        return attrs


class ProyectoSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source='cliente.nombre', read_only=True)
    cliente_empresa = serializers.CharField(source='cliente.empresa', read_only=True)
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    prioridad_display = serializers.CharField(source='get_prioridad_display', read_only=True)
    progreso = serializers.ReadOnlyField()
    dias_restantes = serializers.ReadOnlyField()
    esta_atrasado = serializers.ReadOnlyField()
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)

    class Meta:
        model = Proyecto
        fields = '__all__'

    def validate(self, attrs):
        instancia = self.instance or Proyecto()
        for campo, valor in attrs.items():
            setattr(instancia, campo, valor)
        try:
            instancia.clean()
        except DjangoValidationError as e:
            raise serializers.ValidationError(e.message_dict)
        return attrs
