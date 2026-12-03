import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Icon from "./Icons.jsx";

const LINKS = [
  { to: "/", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/punto-venta", label: "Punto de venta", icon: "cart" },
  { to: "/productos", label: "Productos", icon: "box" },
  { to: "/inventario", label: "Inventario", icon: "inventory" },
  { to: "/ventas", label: "Ventas", icon: "receipt" },
  { to: "/usuarios", label: "Usuarios", icon: "users", admin: true },
];

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const links = LINKS.filter((l) => !l.admin || isAdmin);
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-300 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400 text-lg font-black text-slate-900">SM</div>
          <div>
            <p className="font-bold leading-tight text-white">SuperMixto</p>
            <p className="text-xs text-slate-400">Punto de venta</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon name={l.icon} />
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-700 text-sm font-bold text-white">
              {user.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.nombre}</p>
              <p className="text-xs text-slate-400">{isAdmin ? "Administrador" : "Usuario"}</p>
            </div>
          </div>
          <button onClick={logout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-3 py-2 text-sm font-medium hover:bg-slate-700 hover:text-white">
            <Icon name="logout" className="h-4 w-4" /> Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
