# Sistema de Punto de Venta - Papelería

Sistema POS completo para una papelería, conectado a una base de datos **MongoDB Atlas ya existente** (`Papeleria.Productos`). No reemplaza ni reinicia tus datos: trabaja directamente con los documentos que ya tienes.

## Objetivo
Administrar productos, vender con carrito (validando stock), descontar inventario automáticamente y consultar indicadores, todo sobre la colección real `Productos`.

## Características
- **Dashboard**: total de productos, con stock, stock bajo, sin stock, valor del inventario, ventas de hoy y lista de productos por reponer.
- **Productos**: consultar, buscar por nombre, agregar, editar y desactivar (con confirmación).
- **Punto de venta**: buscar, agregar al carrito, cambiar cantidades, subtotales y total, validación de stock, efectivo/cambio, confirmación y ticket.
- **Inventario**: Producto / Precio / Stock / Estado con filtros (suficiente, bajo, sin stock).
- **Ventas**: historial con detalle de cada ticket.

## Qué se encontró en la captura de MongoDB (Fase 1)
| Dato | Valor observado |
|---|---|
| Cluster | `Cluster0` (también aparece la base `sample_mflix`) |
| Base de datos | `Papeleria` |
| Colección | `Productos` — **21 documentos**, 1 índice (el de `_id`) |
| Campos | `_id` ObjectId · `nombre` String · `precio` **Mixed** · `stock` Int32 |
| Ejemplos | Cartulinas (5, 100), Gomas (6, 75), Hojas Blancas Carta (45, 120), Pegamento en Barra 20g (16.5, 85), Folder Color (4.5, 250)… |

Notas importantes:
- La captura muestra **12 de los 21** documentos; los otros 9 no se ven.
- `precio` es *Mixed*: hay enteros (`5`) y decimales (`16.5`). El backend lo normaliza siempre a número decimal.
- **No existen** en la colección: `activo`, categoría, código de barras, fecha ni proveedor. Por eso este sistema **no** ofrece búsqueda por código de barras ni categorías.
- No aparece ninguna colección de ventas.

## Decisiones de diseño
1. **Eliminar vs desactivar.** Borrar un documento deja sin referencia a las ventas pasadas. Se implementó *desactivar* (`activo: false`). **No hace falta modificar tus 21 documentos**: un documento sin el campo `activo` se considera activo (filtro `activo != false`). El campo solo se escribe al desactivar. Los productos nuevos se insertan con la misma estructura que los existentes (`nombre`, `precio`, `stock`). Si de verdad quieres borrar: `DELETE /api/productos/{id}?definitivo=true`.
2. **Colección nueva `Ventas`.** `Productos` solo guarda el estado *actual*; una venta necesita una copia histórica del nombre y precio al vender (el precio puede cambiar). MongoDB la crea sola al registrar la primera venta. Estructura:
   ```json
   { "_id": "...", "folio": "A1B2C3", "fecha": "2026-11-29T18:00:00Z",
     "items": [{ "producto_id": ObjectId("..."), "nombre": "Cartulinas", "precio": 5.0, "cantidad": 3, "subtotal": 15.0 }],
     "total": 15.0, "recibido": 20.0, "cambio": 5.0 }
   ```
   Relación: `items[].producto_id` → `Productos._id`. `Productos` solo cambia en `stock`.
3. **Stock seguro.** El backend lee precio y stock de MongoDB (nunca confía en lo que envía el navegador) y descuenta con `update_one({_id, stock: {$gte: cantidad}}, {$inc: {stock: -cantidad}})`, que es atómico. Si algo falla a mitad de una venta con varios productos, revierte lo ya descontado.
4. **Estructura backend.** Se agregaron `config.py`, `errors.py`, `utils/objectid.py` y `routes/dashboard.py` a la estructura sugerida: separan configuración, errores de dominio y validación de ObjectId para que routes/services queden limpios.

## Arquitectura y flujo de datos
```
React (Vite + Tailwind)
   │  HTTP / JSON  (fetch)
   ↓
FastAPI  ──  routes → services → schemas (Pydantic)
   │  PyMongo
   ↓
MongoDB Atlas
   ↓
Papeleria
   ├── Productos   (existente)
   └── Ventas      (nueva, se crea al vender)
```
Ejemplo — cobrar: el carrito envía `{items:[{producto_id, cantidad}], recibido}` → `POST /api/ventas` → el servicio valida y descuenta stock en `Productos` → inserta el ticket en `Ventas` → responde el ticket → React lo muestra y recarga el stock.

## Requisitos recomendados
Python **3.11 o superior** · Node.js **20 LTS o superior** · una cuenta/cluster de MongoDB Atlas.

## Instalación y ejecución (Windows)
**1. MongoDB Atlas** — En *Database Access* usa un usuario con permisos de lectura/escritura sobre `Papeleria`; en *Network Access* agrega tu IP. Copia tu URI (Connect → Drivers).

**2. Backend** (PowerShell o CMD)
```powershell
cd backend
python -m venv venv
venv\Scripts\activate           # PowerShell: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env          # luego edita .env y pon tu MONGODB_URI real
uvicorn app.main:app --reload
```
Comprueba: http://localhost:8000/api/health y la documentación interactiva http://localhost:8000/docs

**3. Frontend** (otra terminal)
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Abre http://localhost:5173

## Estructura del proyecto
```
papeleria-pos/
├── README.md
├── backend/   (FastAPI)  → ver backend/README.md
└── frontend/  (React)    → ver frontend/README.md
```

## Seguridad
Credenciales solo en `.env` (ignorado por git), `.env.example` sin secretos, validación con Pydantic (precio > 0, stock entero ≥ 0, campos extra rechazados), validación de ObjectId, CORS restringido a los orígenes configurados, errores de MongoDB sin detalles sensibles hacia el cliente.

## Usuarios y roles (login)
El sistema exige inicio de sesión. Hay dos roles: **administrador** (todo) y **usuario** (puede ver y vender, pero no crear, editar ni eliminar productos, ni gestionar usuarios). Los usuarios viven en la colección nueva `Papeleria.Usuarios` (estructura en `backend/README.md`).

Pasos para activarlo: `pip install -r requirements.txt` → añadir `JWT_SECRET` (y opcionalmente `MONGODB_COLLECTION_USUARIOS`) a `backend/.env` → crear el primer admin con `python -m scripts.crear_admin` → reiniciar backend e iniciar sesión.
