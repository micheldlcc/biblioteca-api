# Biblioteca API

API REST de una biblioteca digital. Administra libros, registra préstamos y devoluciones y guarda los datos en SQLite.

**Autor:** Edgar Michel De La Cruz Castañeda  
**GitHub:** https://github.com/micheldlcc/biblioteca-api

## Instalación y ejecución

Se probó con Node.js 24.21.0. Se recomienda Node.js 24 LTS para la versión instalada de better-sqlite3.

```powershell
git clone https://github.com/micheldlcc/biblioteca-api.git
cd biblioteca-api
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

En Linux/macOS: usa `npm` y `cp .env.example .env`. Para iniciar sin nodemon ejecuta `npm start` (en PowerShell, `npm.cmd start`).

`.env` contiene `PORT=3000` y `DB_FILE=biblioteca.db`. SQLite crea las tablas al arrancar. La base de datos, `.env` y `node_modules` están excluidos de Git. Si el puerto 3000 está ocupado, cierra el otro servidor o cambia PORT y la variable base de requests.http.

## Tecnologías y estructura

Node.js, Express, better-sqlite3, SQLite, dotenv, nodemon y Git. Las pruebas usan el ejecutor integrado node:test y fetch.

```text
src/
  app.js                 # Middlewares y montaje de rutas
  server.js              # Variables de entorno e inicio HTTP
  config/db.js           # Conexion y tablas
  routes/                # Rutas HTTP
  controllers/           # Validaciones y reglas
  models/                # Consultas parametrizadas y transacciones
  middlewares/           # Logger y errores
  utils/httpError.js      # Error con estado HTTP
test/api.test.js          # Pruebas con una base en memoria
requests.http            # Peticiones manuales
PREGUNTAS.md              # Reflexiones
```

## Endpoints

Base local: `http://localhost:3000`. Los cuerpos se envían con `Content-Type: application/json`. Los puntos suspensivos en la tabla abrevian campos; requests.http contiene peticiones ejecutables completas.

| Método | Ruta | Ejemplo de petición | Respuesta de éxito |
| --- | --- | --- | --- |
| GET | `/api/libros?autor=Borges` | `Sin cuerpo` | 200: [{"id":1,"titulo":"El Aleph",...}] |
| GET | `/api/libros/:id` | `Sin cuerpo` | 200: {"id":1,"titulo":"El Aleph",...} |
| POST | `/api/libros` | `{"titulo":"El Aleph","autor":"Jorge Luis Borges","isbn":"111"}` | 201: libro creado con id y disponible: 1 |
| PUT | `/api/libros/:id` | `{"titulo":"El Aleph","autor":"Borges","anio":1949,"isbn":"111"}` | 200: libro actualizado |
| DELETE | `/api/libros/:id` | `Sin cuerpo` | 204: sin contenido |
| GET | `/api/prestamos` | `Sin cuerpo` | 200: [{"id":1,"libro_id":1,"nombre_usuario":"Ana","titulo":"El Aleph",...}] |
| POST | `/api/prestamos` | `{"libro_id":1,"nombre_usuario":"Ana"}` | 201: préstamo creado; fecha_devolucion: null |
| PUT | `/api/prestamos/:id/devolver` | `Sin cuerpo` | 200: préstamo con fecha_devolucion |

Ejemplo completo de libro devuelto:

```json
{"id":1,"titulo":"El Aleph","autor":"Jorge Luis Borges","anio":1949,"isbn":"111","disponible":1}
```

Ejemplo completo de préstamo (las fechas se generan al ejecutar):

```json
{"id":1,"libro_id":1,"nombre_usuario":"Ana","fecha_prestamo":"2026-12-05 03:00:00","fecha_devolucion":null}
```

SQLite representa la disponibilidad con 1 y 0. Los préstamos y devoluciones actualizan el registro y la disponibilidad en una transacción. No se borran libros con historial de préstamos.

## Errores

Todas las respuestas de error son JSON: `{"error":"mensaje"}`.

- 400: título o autor ausentes/vacíos; tipos inválidos; préstamo incompleto; JSON inválido.
- 404: libro, préstamo o ruta inexistente.
- 409: ISBN duplicado, libro no disponible, devolución repetida o libro con préstamos registrados.
- 500: error interno, sin exponer detalles al cliente.

## Pruebas

```powershell
npm.cmd test
```

La prueba automática realiza 26 peticiones y comprueba el CRUD, filtro por autor, préstamos, devoluciones, disponibilidad e integridad referencial. Usa SQLite en memoria, por lo que no modifica biblioteca.db. En requests.http hay peticiones para todos los endpoints y más de tres casos de error. Ejecutarlas en orden sobre una base vacía; ajustar los IDs si ya hay datos.

## Git

El historial está dividido por configuración, servidor, base de datos, libros, préstamos y pruebas/documentación. La parte de préstamos se trabaja en `feature/prestamos` y se integra mediante Pull Request a `main`.

## Alcance

Proyecto académico basado en API_Express.docx. No incluye autenticación ni despliegue público de la API; el repositorio público contiene el código. Las respuestas de reflexión están en PREGUNTAS.md.
