# Backend - API POS Papelería

API REST en **FastAPI** que lee y escribe en **MongoDB Atlas**: base `Papeleria`, colección `Productos` (existente) y `Ventas` (nueva).

## Tecnologías
Python 3.11+ · FastAPI · Uvicorn · PyMongo · Pydantic v2 · python-dotenv

## Estructura
```
backend/
├── app/
│   ├── main.py                  # App, CORS, manejadores de error, /api/health
│   ├── config.py                # Variables de entorno
│   ├── errors.py                # Errores de dominio -> códigos HTTP
│   ├── database/connection.py   # Conexión a MongoDB (Productos / Ventas)
│   ├── routes/                  # productos.py, ventas.py, dashboard.py  (HTTP)
│   ├── schemas/                 # producto.py, venta.py, dashboard.py    (Pydantic)
│   ├── services/                # producto_service.py, venta_service.py  (negocio)
│   └── utils/objectid.py        # string <-> ObjectId validado
├── .env  .env.example  .gitignore  requirements.txt
```
Flujo: `route` (HTTP) → `service` (reglas + PyMongo) → MongoDB. Los `_id` se convierten a `str` al responder, por lo que no ocurre el error "ObjectId is not JSON serializable".

## Instalación
```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```
Edita `.env`:
```env
MONGODB_URI=mongodb+srv://USUARIO:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE=Papeleria
MONGODB_COLLECTION=Productos
MONGODB_COLLECTION_VENTAS=Ventas
LOW_STOCK_THRESHOLD=10
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```
Si tu contraseña tiene caracteres especiales (`@ : / ? # %`), codifícala (URL-encode). En Atlas agrega tu IP en *Network Access*.

## Ejecutar
```powershell
uvicorn app.main:app --reload
```
Comprobar: `GET http://localhost:8000/api/health` → `{"status":"ok","database":"Papeleria","collection":"Productos"}`. Swagger: http://localhost:8000/docs. Si falla la conexión responde `503` con un mensaje claro.

## Reglas sobre los datos existentes
- `precio` es *Mixed*: se lee y normaliza a decimal (redondeado a 2).
- `stock` (Int32) define el `estado`: `sin_stock` (≤ 0), `bajo` (1 a `LOW_STOCK_THRESHOLD`), `suficiente` (mayor).
- `activo` no existe en tus documentos: sin el campo = activo. Desactivar escribe `activo: false`.

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Prueba la conexión con MongoDB |
| GET | `/api/productos?buscar=&estado=&incluir_inactivos=&skip=&limit=` | Listar/buscar (por nombre) |
| GET | `/api/productos/{id}` | Un producto |
| POST | `/api/productos` | Crear (201) |
| PUT | `/api/productos/{id}` | Editar (campos opcionales) |
| DELETE | `/api/productos/{id}` | Desactivar · `?definitivo=true` borra el documento |
| POST | `/api/ventas` | Registrar venta y descontar stock (201) |
| GET | `/api/ventas` · `/api/ventas/{id}` | Historial / detalle |
| GET | `/api/dashboard/estadisticas` | Indicadores |

Códigos: `200/201` ok · `400` id inválido · `404` no existe · `409` duplicado o stock insuficiente · `422` datos inválidos · `503` sin base de datos · `500` error interno.

## Ejemplos
```bash
curl "http://localhost:8000/api/productos?buscar=cartul"
```
```json
[{"id":"6ada539f2aec3...","nombre":"Cartulinas","precio":5.0,"stock":100,"estado":"suficiente","activo":true}]
```
```bash
curl -X POST http://localhost:8000/api/productos -H "Content-Type: application/json" \
  -d '{"nombre":"Regla 30cm","precio":12.5,"stock":40}'
```
```bash
curl -X POST http://localhost:8000/api/ventas -H "Content-Type: application/json" \
  -d '{"items":[{"producto_id":"<ID>","cantidad":3}],"recibido":20}'
```
```json
{"id":"...","folio":"A1B2C3","fecha":"2026-11-29T18:00:00Z",
 "items":[{"producto_id":"<ID>","nombre":"Cartulinas","precio":5.0,"cantidad":3,"subtotal":15.0}],
 "total":15.0,"recibido":20.0,"cambio":5.0}
```
Error de stock: `409 {"detail":"Stock insuficiente de «Cartulinas». Disponible: 100."}`

## Nota
Los mensajes de validación automáticos de Pydantic (422) salen en inglés; el frontend valida primero en español.

---

# Autenticación y roles

## Colección `Usuarios` (nueva) — `Papeleria.Usuarios`
Se crea sola al registrar el primer usuario. Estructura de cada documento:
```json
{
  "_id": "ObjectId(...)",
  "nombre": "Yael Admin",
  "usuario": "admin",
  "password_hash": "$2b$12$...",
  "rol": "admin",
  "activo": true,
  "creado": "ISODate(...)",
  "ultimo_acceso": "ISODate(...) | null"
}
```
| Campo | Tipo | Notas |
|---|---|---|
| `_id` | ObjectId | Generado por MongoDB |
| `nombre` | String | Nombre para mostrar (1–80) |
| `usuario` | String | Nombre de acceso, guardado en minúsculas, **índice único** |
| `password_hash` | String | Hash **bcrypt**; la contraseña real nunca se guarda ni se devuelve |
| `rol` | String | `"admin"` o `"usuario"` |
| `activo` | Boolean | `false` bloquea el acceso sin borrar el registro |
| `creado` | Date | Fecha de alta (UTC) |
| `ultimo_acceso` | Date / null | Último inicio de sesión (UTC) |

Las ventas nuevas guardan además `vendedor` (nombre) y `vendedor_id` (ObjectId del usuario que cobró).

## Permisos
| Acción | Administrador | Usuario |
|---|---|---|
| Ver dashboard, productos, inventario y ventas | Sí | Sí |
| Usar el punto de venta (cobrar) | Sí | Sí |
| Crear / editar / desactivar productos | Sí | No (403) |
| Gestionar usuarios | Sí | No (403) |

El rol se consulta en MongoDB en **cada petición**: si cambias el rol o desactivas a alguien, aplica de inmediato.

## Configuración nueva en `.env`
```env
MONGODB_COLLECTION_USUARIOS=Usuarios
JWT_SECRET=<valor aleatorio largo>
JWT_EXPIRE_MINUTES=480
```
Genera el secreto con: `python -c "import secrets; print(secrets.token_hex(32))"`. Si falta o tiene el valor de ejemplo, el login responde un error claro.

## Crear el primer administrador
```powershell
pip install -r requirements.txt
python -m scripts.crear_admin
```
Pide nombre, usuario y contraseña (mínimo 8 caracteres). Los demás usuarios los crea el administrador desde la pantalla **Usuarios**.

## Endpoints de autenticación y usuarios
| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/login` | Público. Body `{"usuario","password"}` → `{"access_token","token_type","usuario"}` |
| GET | `/api/auth/me` | Sesión |
| GET / POST | `/api/usuarios` | Admin |
| PUT | `/api/usuarios/{id}` | Admin (nombre, rol, activo, nueva contraseña) |

Todas las demás rutas (excepto `/api/health`) exigen el encabezado `Authorization: Bearer <token>`. Códigos nuevos: `401` sin sesión o sesión vencida · `403` sin permiso · `429` demasiados intentos de login.

```bash
curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" \
  -d '{"usuario":"admin","password":"********"}'
```

## Seguridad aplicada
- Contraseñas con bcrypt; mensaje genérico "Usuario o contraseña incorrectos" (no revela si el usuario existe).
- Tras 5 intentos fallidos para un mismo usuario, se bloquea 15 minutos (contador en memoria: se reinicia al reiniciar el backend).
- Un administrador no puede quitarse su propio rol ni desactivarse (evita quedarse sin acceso).
- Las cuentas se desactivan en lugar de borrarse, para conservar el historial de ventas.
- Los permisos se validan en el backend; ocultar botones en el frontend es solo comodidad.
- En producción usa HTTPS.
