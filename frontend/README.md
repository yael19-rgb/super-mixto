# Frontend - POS Papelería

Interfaz **React + JavaScript + Vite + Tailwind CSS** que consume la API FastAPI (no se conecta directamente a MongoDB).

## Tecnologías
React 18 · Vite 6 · Tailwind CSS 4 (`@tailwindcss/vite`) · React Router 6. Sin otras librerías: HTTP con `fetch`.

## Estructura
```
frontend/src/
├── main.jsx, App.jsx, index.css
├── services/api.js          # Único punto de comunicación con FastAPI
├── utils/format.js          # Moneda MXN y fechas
├── context/ToastContext.jsx # Alertas
├── components/              # Sidebar, Navbar, Modal, ConfirmDialog, ProductTable,
│                            # ProductForm, Cart, Ticket, StatCard, StockBadge, Alert, Icons
└── pages/                   # Dashboard, PuntoVenta, Productos, Inventario, Ventas
```

## Instalación (Node.js 20 LTS o superior)
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Abre http://localhost:5173. El backend debe estar corriendo.

## Configuración
`.env`:
```env
VITE_API_URL=http://localhost:8000
```
Si cambias el puerto o dominio del backend, agrégalo también a `CORS_ORIGINS` en `backend/.env`.

## Cómo usar el sistema
1. **Dashboard**: indicadores y productos por reponer. El punto verde de la barra superior indica conexión con MongoDB.
2. **Productos**: busca por nombre, crea con *Nuevo producto*, edita con el lápiz, desactiva con la papelera (pide confirmación).
3. **Punto de venta**: busca y haz clic en un producto para agregarlo (Enter lo agrega si hay una sola coincidencia). Ajusta cantidades con − / + o escribiéndolas (no pasa del stock). Opcionalmente captura el efectivo recibido para ver el cambio. *Cobrar* → confirmar → ticket.
4. **Inventario**: filtra por Stock suficiente / bajo / sin stock.
5. **Ventas**: historial; haz clic en una fila para ver el ticket.

Producción: `npm run build` genera `dist/`.

---

# Inicio de sesión y roles
- Al abrir la app aparece la pantalla de **login**. El token se guarda en `sessionStorage` (la sesión termina al cerrar el navegador) y se envía en cada petición. Si el backend responde 401, vuelve al login.
- **Administrador**: acceso total y menú **Usuarios** (crear usuarios, cambiar rol, activar/desactivar, restablecer contraseña).
- **Usuario**: puede ver dashboard, productos, inventario y ventas, y cobrar en el punto de venta. En *Productos* ve la tabla en solo lectura (sin botones de crear, editar ni eliminar) y no ve el menú Usuarios.
- Archivos nuevos: `context/AuthContext.jsx`, `pages/Login.jsx`, `pages/Usuarios.jsx`, `components/UserForm.jsx`. No hay dependencias npm nuevas.
