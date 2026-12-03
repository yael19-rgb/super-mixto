import { useEffect, useState } from "react";
import Alert from "../components/Alert.jsx";
import Modal from "../components/Modal.jsx";
import Ticket from "../components/Ticket.jsx";
import { api } from "../services/api.js";
import { fecha, money } from "../utils/format.js";

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [sel, setSel] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const cargar = () => {
    setError("");
    api.ventas.listar({ limit: 200 }).then(setVentas).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(cargar, []);

  const totalVendido = ventas.reduce((s, v) => s + v.total, 0);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">{ventas.length} venta(s) recientes · Total: <strong className="text-slate-900">{money(totalVendido)}</strong></p>
      {error && <Alert onRetry={cargar}>{error}</Alert>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Cargando…</p>
        ) : ventas.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Aún no hay ventas registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Folio</th>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Vendedor</th>
                <th className="px-4 py-3 text-right font-semibold">Artículos</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ventas.map((v) => (
                <tr key={v.id} onClick={() => setSel(v)} className="cursor-pointer hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600">#{v.folio}</td>
                  <td className="px-4 py-3">{fecha(v.fecha)}</td>
                  <td className="px-4 py-3">{v.vendedor || "—"}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{v.items.reduce((s, i) => s + i.cantidad, 0)}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal open={!!sel} onClose={() => setSel(null)} title="Detalle de la venta">
        {sel && <Ticket venta={sel} />}
      </Modal>
    </div>
  );
}
