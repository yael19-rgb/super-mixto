const ESTADOS = {
  suficiente: { t: "Stock suficiente", c: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  bajo: { t: "Stock bajo", c: "bg-amber-50 text-amber-700 ring-amber-200" },
  sin_stock: { t: "Sin stock", c: "bg-red-50 text-red-700 ring-red-200" },
};

export default function StockBadge({ estado }) {
  const e = ESTADOS[estado] || ESTADOS.suficiente;
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${e.c}`}>{e.t}</span>;
}
