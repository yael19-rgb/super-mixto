import { useEffect, useMemo, useState } from "react";
import Alert from "../components/Alert.jsx";
import ProductTable from "../components/ProductTable.jsx";
import { api } from "../services/api.js";

const FILTROS = [
  { k: "todos", t: "Todos" },
  { k: "suficiente", t: "Stock suficiente" },
  { k: "bajo", t: "Stock bajo" },
  { k: "sin_stock", t: "Sin stock" },
];

export default function Inventario() {
  const [productos, setProductos] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const cargar = () => {
    setError("");
    api.productos.listar({ limit: 1000 }).then(setProductos).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(cargar, []);

  const conteo = useMemo(() => {
    const c = { todos: productos.length, suficiente: 0, bajo: 0, sin_stock: 0 };
    productos.forEach((p) => (c[p.estado] += 1));
    return c;
  }, [productos]);

  const visibles = productos.filter(
    (p) => (filtro === "todos" || p.estado === filtro) && p.nombre.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTROS.map((f) => (
            <button
              key={f.k} onClick={() => setFiltro(f.k)}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${filtro === f.k ? "bg-indigo-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"}`}
            >
              {f.t} <span className="opacity-70">({conteo[f.k]})</span>
            </button>
          ))}
        </div>
        <input
          value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filtrar por nombre…"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 lg:ml-auto lg:w-72"
        />
      </div>
      {error && <Alert onRetry={cargar}>{error}</Alert>}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Cargando…</p>
        ) : visibles.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Sin resultados para este filtro.</p>
        ) : (
          <ProductTable productos={visibles} acciones={false} />
        )}
      </div>
    </div>
  );
}
