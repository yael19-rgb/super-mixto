import { useState } from "react";

function Campo({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const input = "w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function ProductForm({ initial, onSubmit, onCancel, saving }) {
  const [f, setF] = useState({ nombre: initial?.nombre ?? "", precio: initial?.precio ?? "", stock: initial?.stock ?? "" });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    const nombre = f.nombre.trim();
    const precio = Number(f.precio);
    const stock = Number(f.stock === "" ? 0 : f.stock);
    const er = {};
    if (!nombre) er.nombre = "El nombre es obligatorio.";
    if (!(precio > 0)) er.precio = "Ingresa un precio mayor a 0.";
    if (!Number.isInteger(stock) || stock < 0) er.stock = "El stock debe ser un entero de 0 o más.";
    setErr(er);
    if (Object.keys(er).length) return;
    onSubmit({ nombre, precio: Math.round(precio * 100) / 100, stock });
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <Campo label="Nombre" error={err.nombre}>
        <input autoFocus className={input} value={f.nombre} onChange={set("nombre")} maxLength={120} placeholder="Ej. Cartulinas" />
      </Campo>
      <div className="grid grid-cols-2 gap-4">
        <Campo label="Precio (MXN)" error={err.precio}>
          <input className={input} type="number" min="0" step="0.01" inputMode="decimal" value={f.precio} onChange={set("precio")} placeholder="0.00" />
        </Campo>
        <Campo label="Stock" error={err.stock}>
          <input className={input} type="number" min="0" step="1" inputMode="numeric" value={f.stock} onChange={set("stock")} placeholder="0" />
        </Campo>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Cancelar
        </button>
        <button type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
