# Etapa 1: Compilar el frontend en Angular
FROM node:22-alpine AS constructor-frontend
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Etapa 2: Servir backend Django + frontend compilado con WhiteNoise y Gunicorn
FROM python:3.12-slim
WORKDIR /app/backend

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt gunicorn

COPY backend/ ./
COPY --from=constructor-frontend /app/frontend/dist/frontend/browser ./frontend_dist

RUN python manage.py collectstatic --noinput

EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && python manage.py cargar_datos && gunicorn configuracion.wsgi:application --bind 0.0.0.0:8000"]
