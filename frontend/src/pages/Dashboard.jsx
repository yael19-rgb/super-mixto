import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import StatCard from "../components/StatCard.jsx";
import StockBadge from "../components/StockBadge.jsx";
import { api } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { money } from "../utils/format.js";

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [error, setError] = useState("");

  const cargar = () => {
    setError("");
    Promise.all([api.dashboard(), api.productos.listar({ limit: 1000 })])
      .then(([s, p]) => {
        setStats(s);
        setAlertas(p.filter((x) => x.estado !== "suficiente").sort((a, b) => a.stock - b.stock).slice(0, 8));
      })
      .catch((e) => setError(e.message));
  };
  useEffect(cargar, []);

  if (error) return <Alert onRetry={cargar}>{error}</Alert>;
  if (!stats) return <p className="text-slate-500">Cargando datos de MongoDB…</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total de productos" value={stats.total_productos} hint="Activos en Papeleria.Productos" />
        <StatCard label="Disponibles (con stock)" value={stats.con_stock} tone="emerald" hint={`${stats.unidades_totales} unidades en total`} />
        <StatCard label="Stock bajo" value={stats.stock_bajo} tone="amber" hint={`1 a ${stats.umbral_stock_bajo} unidades`} />
        <StatCard label="Sin stock" value={stats.sin_stock} tone="red" />
        <StatCard label="Valor del inventario" value={money(stats.valor_inventario)} tone="slate" hint="Precio × stock" />
        <StatCard label="Ventas de hoy" value={stats.ventas_hoy.cantidad} tone="indigo" hint={money(stats.ventas_hoy.total)} />
        <Link to="/punto-venta" className="flex flex-col justify-center rounded-2xl bg-indigo-600 p-5 text-white shadow-sm transition hover:bg-indigo-700 sm:col-span-2">
          <p className="text-xl font-bold">Ir al punto de venta →</p>
          <p className="text-sm text-indigo-100">Registra una nueva venta ahora</p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <h2 className="border-b border-slate-100 px-5 py-4 font-bold text-slate-900">Productos que necesitan reposición</h2>
          {alertas.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-400">Todo el inventario tiene stock suficiente.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {alertas.map((p) => (
                <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span className="font-medium text-slate-800">{p.nombre}</span>
                  <span className="flex items-center gap-3"><span className="tabular-nums text-slate-500">{p.stock} u.</span><StockBadge estado={p.estado} /></span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-bold text-slate-900">Accesos rápidos</h2>
          <div className="space-y-2 text-sm font-semibold">
            <Link className="block rounded-xl bg-slate-50 px-4 py-3 hover:bg-slate-100" to="/productos">{isAdmin ? "Administrar productos" : "Ver productos"}</Link>
            <Link className="block rounded-xl bg-slate-50 px-4 py-3 hover:bg-slate-100" to="/inventario">Ver inventario</Link>
            <Link className="block rounded-xl bg-slate-50 px-4 py-3 hover:bg-slate-100" to="/ventas">Historial de ventas</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
