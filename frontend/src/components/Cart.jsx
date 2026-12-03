import { useState } from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";
import Icon from "./Icons.jsx";
import { money } from "../utils/format.js";

export default function Cart({ items, onChangeQty, onRemove, onClear, onCheckout, loading }) {
  const [recibido, setRecibido] = useState("");
  const [confirmar, setConfirmar] = useState(false);
  const lista = Object.values(items);
  const total = lista.reduce((s, i) => s + i.producto.precio * i.cantidad, 0);
  const unidades = lista.reduce((s, i) => s + i.cantidad, 0);
  const rec = recibido === "" ? null : Number(recibido);
  const invalido = rec !== null && (Number.isNaN(rec) || rec < total);
  const cambio = rec !== null && !invalido ? rec - total : null;

  const cobrar = async () => {
    setConfirmar(false);
    const ok = await onCheckout(rec);
    if (ok) setRecibido("");
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-slate-900">Carrito <span className="text-sm font-normal text-slate-500">({unidades})</span></h2>
        {lista.length > 0 && (
          <button onClick={onClear} className="text-sm font-medium text-red-600 hover:underline">Vaciar</button>
        )}
      </div>

      <div className="max-h-[42vh] min-h-[10rem] space-y-3 overflow-y-auto px-5 py-4">
        {lista.length === 0 && <p className="py-10 text-center text-sm text-slate-400">Selecciona productos para empezar la venta.</p>}
        {lista.map(({ producto: p, cantidad }) => (
          <div key={p.id} className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-900">{p.nombre}</p>
              <button onClick={() => onRemove(p.id)} className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Quitar ${p.nombre}`}>
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button onClick={() => onChangeQty(p.id, cantidad - 1)} disabled={cantidad <= 1} className="grid h-8 w-8 place-items-center rounded-lg bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 disabled:opacity-40" aria-label="Menos">
                  <Icon name="minus" className="h-4 w-4" />
                </button>
                <input
                  type="number" min="1" max={p.stock} value={cantidad}
                  onChange={(e) => { const n = parseInt(e.target.value, 10); if (!Number.isNaN(n)) onChangeQty(p.id, n); }}
                  className="h-8 w-14 rounded-lg border border-slate-200 bg-white text-center text-sm outline-none focus:border-indigo-500"
                />
                <button onClick={() => onChangeQty(p.id, cantidad + 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100" aria-label="Más">
                  <Icon name="plus" className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-bold text-slate-900">{cantidad} × {money(p.precio)} = {money(p.precio * cantidad)}</p>
            </div>
            <p className="mt-1 text-xs text-slate-400">Disponible: {p.stock}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3 border-t border-slate-100 px-5 py-4">
        <div className="flex items-end justify-between">
          <span className="text-sm text-slate-500">Total</span>
          <span className="text-3xl font-bold text-indigo-600">{money(total)}</span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number" min="0" step="0.01" inputMode="decimal" value={recibido} onChange={(e) => setRecibido(e.target.value)}
            placeholder="Efectivo recibido (opcional)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <span className={`w-32 shrink-0 text-right text-sm font-semibold ${invalido ? "text-red-600" : "text-emerald-600"}`}>
            {invalido ? "Insuficiente" : cambio !== null ? `Cambio ${money(cambio)}` : ""}
          </span>
        </div>
        <button
          onClick={() => setConfirmar(true)}
          disabled={lista.length === 0 || invalido || loading}
          className="w-full rounded-xl bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Procesando…" : "Cobrar"}
        </button>
      </div>

      <ConfirmDialog
        open={confirmar} title="Confirmar venta" confirmText="Cobrar"
        message={`¿Cobrar ${money(total)} por ${unidades} artículo(s)? El stock se descontará en MongoDB.`}
        onConfirm={cobrar} onCancel={() => setConfirmar(false)}
      />
    </div>
  );
}
