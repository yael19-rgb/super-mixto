import Icon from "./Icons.jsx";
import StockBadge from "./StockBadge.jsx";
import { money } from "../utils/format.js";

export default function ProductTable({ productos, onEdit, onDelete, acciones = true }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3 font-semibold">Producto</th>
            <th className="px-4 py-3 text-right font-semibold">Precio</th>
            <th className="px-4 py-3 text-right font-semibold">Stock</th>
            <th className="px-4 py-3 font-semibold">Estado</th>
            {acciones && <th className="px-4 py-3 text-right font-semibold">Acciones</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {productos.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-medium text-slate-900">{p.nombre}</td>
              <td className="px-4 py-3 text-right tabular-nums">{money(p.precio)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{p.stock}</td>
              <td className="px-4 py-3"><StockBadge estado={p.estado} /></td>
              {acciones && (
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => onEdit(p)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600" aria-label={`Editar ${p.nombre}`}>
                      <Icon name="edit" className="h-4 w-4" />
                    </button>
                    <button onClick={() => onDelete(p)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label={`Eliminar ${p.nombre}`}>
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
