# FreeWorks — Panel de Control para Freelancers (MVP)

Aplicación web desarrollada para la startup **FreeWorks** que permite a trabajadores autónomos gestionar proyectos, entregables, avances, comentarios de clientes y alertas de entregas atrasadas.

## Tecnologías utilizadas

* **Frontend:** Angular 22 + Angular Material
* **Backend:** Python + Django + Django REST Framework
* **Base de datos:** SQLite
* **Contenedorización:** Docker (multi-stage con WhiteNoise y Gunicorn)

## Funcionalidades principales

* Listado de proyectos activos, finalizados, pendientes y atrasados.
* Búsqueda por nombre de proyecto o entregable y filtros por cliente, estado y prioridad.
* Formularios reactivos validados para crear/editar proyectos y registrar entregables con archivos simulados.
* Cálculo automático del porcentaje de progreso (`% entregado`) y días restantes.
* Cambio manual de estado con validación de transiciones y restricciones de negocio.
* Registro y visualización de comentarios del cliente.
* Tablero visual con métricas, distribución por estado y notificaciones de entregas atrasadas o próximas a vencer.

## Datos de ejemplo (`cargar_datos`)

El backend incluye el comando personalizado `python manage.py cargar_datos`, el cual pobla la base de datos con registros iniciales de prueba para evaluar la aplicación de inmediato:

* **Clientes:** 2 clientes de ejemplo.
* **Proyectos:** 3 proyectos en distintos estados (`En progreso`, `Atrasado` y `Finalizado`).
* **Entregables y alertas:** entregables completados (con metadatos de archivos simulados) y pendientes/atrasados para visualizar el cálculo de progreso y las notificaciones en el tablero.
* **Comentarios:** un comentario de cliente de ejemplo.

> **Nota:** El comando verifica si ya existen proyectos en la base de datos antes de insertar, por lo que no duplica registros si se ejecuta más de una vez. En la versión con **Docker**, este comando se ejecuta automáticamente al iniciar el contenedor.

## Ejecución con Docker

Desde la raíz del repositorio (donde se encuentra el `Dockerfile`):

```powershell
docker build -t freeworks .
docker run -p 8000:8000 freeworks
```

Luego abre en tu navegador: `http://localhost:8000/`

---

## Ejecución local (sin Docker)

### 1. Backend (Django)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py cargar_datos
python manage.py runserver
```

La API quedará disponible en `http://127.0.0.1:8000/api/`.

### 2. Frontend (Angular)

En otra terminal, desde la raíz del proyecto:

```powershell
cd frontend
npm install
npm start
```

La aplicación web quedará disponible en `http://localhost:4200/`.

---