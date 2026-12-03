import { fecha, money } from "../utils/format.js";

export default function Ticket({ venta }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4 font-mono text-sm">
      <p className="font-bold">TICKET #{venta.folio}</p>
      <p className="text-slate-500">{fecha(venta.fecha)}</p>
      {venta.vendedor && <p className="text-slate-500">Atendió: {venta.vendedor}</p>}
      <hr className="my-3 border-dashed border-slate-300" />
      {venta.items.map((i) => (
        <div key={i.producto_id} className="mb-2">
          <p>{i.nombre}</p>
          <p className="flex justify-between text-slate-600">
            <span>{i.cantidad} × {money(i.precio)}</span>
            <span>{money(i.subtotal)}</span>
          </p>
        </div>
      ))}
      <hr className="my-3 border-dashed border-slate-300" />
      <p className="flex justify-between text-base font-bold"><span>TOTAL</span><span>{money(venta.total)}</span></p>
      {venta.recibido != null && (
        <>
          <p className="flex justify-between text-slate-600"><span>Recibido</span><span>{money(venta.recibido)}</span></p>
          <p className="flex justify-between text-slate-600"><span>Cambio</span><span>{money(venta.cambio)}</span></p>
        </>
      )}
    </div>
  );
}
