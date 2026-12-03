import { useCallback, useEffect, useState } from "react";
import Alert from "../components/Alert.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Icon from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import ProductForm from "../components/ProductForm.jsx";
import ProductTable from "../components/ProductTable.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../services/api.js";

export default function Productos() {
  const toast = useToast();
  const { isAdmin } = useAuth();
  const [query, setQuery] = useState("");
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // { producto } | null  (producto null = nuevo)
  const [borrar, setBorrar] = useState(null);
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async (q) => {
    try {
      setError("");
      setProductos(await api.productos.listar({ buscar: q }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => cargar(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query, cargar]);

  const guardar = async (data) => {
    setSaving(true);
    try {
      if (form.producto) {
        await api.productos.actualizar(form.producto.id, data);
        toast("Producto actualizado.");
      } else {
        await api.productos.crear(data);
        toast("Producto agregado.");
      }
      setForm(null);
      cargar(query.trim());
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmarBorrado = async () => {
    setSaving(true);
    try {
      await api.productos.eliminar(borrar.id);
      toast(`«${borrar.nombre}» fue desactivado.`);
      setBorrar(null);
      cargar(query.trim());
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Icon name="search" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar producto por nombre…"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        {isAdmin ? (
          <button onClick={() => setForm({ producto: null })} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Icon name="plus" className="h-4 w-4" /> Nuevo producto
          </button>
        ) : (
          <span className="rounded-xl bg-slate-200 px-4 py-2.5 text-center text-xs font-semibold text-slate-600">Solo lectura</span>
        )}
      </div>

      {error && <Alert onRetry={() => cargar(query.trim())}>{error}</Alert>}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Cargando…</p>
        ) : productos.length === 0 && !error ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">No se encontraron productos.</p>
        ) : (
          <ProductTable productos={productos} acciones={isAdmin} onEdit={(p) => setForm({ producto: p })} onDelete={setBorrar} />
        )}
      </div>
      <p className="text-xs text-slate-400">{productos.length} producto(s)</p>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.producto ? "Editar producto" : "Nuevo producto"}>
        {form && <ProductForm initial={form.producto} onSubmit={guardar} onCancel={() => setForm(null)} saving={saving} />}
      </Modal>

      <ConfirmDialog
        open={!!borrar} danger loading={saving} confirmText="Desactivar" title="Desactivar producto"
        message={`¿Seguro que deseas desactivar «${borrar?.nombre}»? Dejará de aparecer en el sistema, pero su historial de ventas se conserva.`}
        onConfirm={confirmarBorrado} onCancel={() => setBorrar(null)}
      />
    </div>
  );
}
