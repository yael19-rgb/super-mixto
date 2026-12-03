import { useCallback, useEffect, useState } from "react";
import Cart from "../components/Cart.jsx";
import Icon from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import StockBadge from "../components/StockBadge.jsx";
import Ticket from "../components/Ticket.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../services/api.js";
import { money } from "../utils/format.js";

export default function PuntoVenta() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState({}); // id -> { producto, cantidad }
  const [selling, setSelling] = useState(false);
  const [ticket, setTicket] = useState(null);

  const cargar = useCallback(async (q) => {
    try {
      setProductos(await api.productos.listar({ buscar: q }));
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    const t = setTimeout(() => cargar(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query, cargar]);

  const agregar = (p) => {
    const actual = cart[p.id]?.cantidad || 0;
    if (actual + 1 > p.stock) {
      toast(`Stock insuficiente de «${p.nombre}» (disponible: ${p.stock}).`, "warning");
      return;
    }
    setCart({ ...cart, [p.id]: { producto: p, cantidad: actual + 1 } });
  };

  const cambiarCantidad = (id, n) => {
    const item = cart[id];
    if (!item || n < 1) return;
    if (n > item.producto.stock) {
      toast(`Solo hay ${item.producto.stock} unidades de «${item.producto.nombre}».`, "warning");
      n = item.producto.stock;
    }
    setCart({ ...cart, [id]: { ...item, cantidad: n } });
  };

  const quitar = (id) => {
    const { [id]: _, ...resto } = cart;
    setCart(resto);
  };

  const enEnter = (e) => {
    if (e.key === "Enter" && productos.length === 1) {
      agregar(productos[0]);
      setQuery("");
    }
  };

  const cobrar = async (recibido) => {
    setSelling(true);
    try {
      const venta = await api.ventas.crear({
        items: Object.values(cart).map((i) => ({ producto_id: i.producto.id, cantidad: i.cantidad })),
        recibido,
      });
      setTicket(venta);
      setCart({});
      cargar(query.trim());
      return true;
    } catch (e) {
      toast(e.message, "error");
      cargar(query.trim());
      return false;
    } finally {
      setSelling(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <section className="space-y-4 xl:col-span-3">
        <div className="relative">
          <Icon name="search" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            autoFocus value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={enEnter}
            placeholder="Buscar producto… (Enter agrega si hay una sola coincidencia)"
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        {loading ? (
          <p className="py-10 text-center text-sm text-slate-400">Cargando productos…</p>
        ) : productos.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">No se encontraron productos.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {productos.map((p) => {
              const disponible = p.stock - (cart[p.id]?.cantidad || 0);
              return (
                <button
                  key={p.id} onClick={() => agregar(p)} disabled={disponible <= 0}
                  className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400 hover:shadow disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <p className="font-semibold text-slate-900">{p.nombre}</p>
                  <p className="mt-1 text-xl font-bold text-indigo-600">{money(p.precio)}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Stock: {p.stock}</span>
                    <StockBadge estado={p.estado} />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <aside className="xl:col-span-2">
        <div className="xl:sticky xl:top-20">
          <Cart items={cart} onChangeQty={cambiarCantidad} onRemove={quitar} onClear={() => setCart({})} onCheckout={cobrar} loading={selling} />
        </div>
      </aside>

      <Modal open={!!ticket} onClose={() => setTicket(null)} title="Venta registrada">
        {ticket && (
          <>
            <Ticket venta={ticket} />
            <button onClick={() => setTicket(null)} className="mt-4 w-full rounded-xl bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700">
              Nueva venta
            </button>
          </>
        )}
      </Modal>
    </div>
  );
}
