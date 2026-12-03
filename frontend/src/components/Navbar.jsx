import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "../services/api.js";
import Icon from "./Icons.jsx";

const TITULOS = {
  "/": "Dashboard",
  "/punto-venta": "Punto de venta",
  "/productos": "Productos",
  "/inventario": "Inventario",
  "/ventas": "Ventas",
  "/usuarios": "Usuarios",
};

export default function Navbar({ onMenu }) {
  const { pathname } = useLocation();
  const [conectado, setConectado] = useState(null);

  useEffect(() => {
    let vivo = true;
    const revisar = () =>
      api.health().then(() => vivo && setConectado(true)).catch(() => vivo && setConectado(false));
    revisar();
    const t = setInterval(revisar, 30000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);

  const estado =
    conectado === null
      ? { c: "bg-slate-300", t: "Conectando…" }
      : conectado
      ? { c: "bg-emerald-500", t: "MongoDB conectado" }
      : { c: "bg-red-500", t: "Sin conexión" };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <button onClick={onMenu} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Abrir menú">
        <Icon name="menu" />
      </button>
      <h1 className="text-lg font-bold text-slate-900">{TITULOS[pathname] || "POS Papelería"}</h1>
      <div className="ml-auto flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
        <span className={`h-2 w-2 rounded-full ${estado.c}`} />
        {estado.t}
      </div>
    </header>
  );
}
