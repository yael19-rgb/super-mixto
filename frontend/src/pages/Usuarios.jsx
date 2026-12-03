import { useEffect, useState } from "react";
import Alert from "../components/Alert.jsx";
import Icon from "../components/Icons.jsx";
import Modal from "../components/Modal.jsx";
import UserForm from "../components/UserForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { api } from "../services/api.js";
import { fecha } from "../utils/format.js";

const ROL = {
  admin: { t: "Administrador", c: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  usuario: { t: "Usuario", c: "bg-slate-100 text-slate-700 ring-slate-200" },
};

export default function Usuarios() {
  const toast = useToast();
  const { user: yo } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // { usuario } (null = nuevo)
  const [saving, setSaving] = useState(false);

  const cargar = () => {
    setError("");
    api.usuarios.listar().then(setUsuarios).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(cargar, []);

  const guardar = async (data) => {
    setSaving(true);
    try {
      if (form.usuario) {
        await api.usuarios.actualizar(form.usuario.id, data);
        toast("Usuario actualizado.");
      } else {
        await api.usuarios.crear(data);
        toast("Usuario creado.");
      }
      setForm(null);
      cargar();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{usuarios.length} usuario(s)</p>
        <button onClick={() => setForm({ usuario: null })} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
          <Icon name="plus" className="h-4 w-4" /> Nuevo usuario
        </button>
      </div>
      {error && <Alert onRetry={cargar}>{error}</Alert>}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">Cargando…</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Nombre</th>
                <th className="px-4 py-3 font-semibold">Usuario</th>
                <th className="px-4 py-3 font-semibold">Rol</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold">Último acceso</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuarios.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{u.nombre}{u.id === yo.id && <span className="ml-2 text-xs text-slate-400">(tú)</span>}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{u.usuario}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${ROL[u.rol].c}`}>{ROL[u.rol].t}</span></td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${u.activo ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-red-50 text-red-700 ring-red-200"}`}>{u.activo ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{u.ultimo_acceso ? fecha(u.ultimo_acceso) : "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setForm({ usuario: u })} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600" aria-label={`Editar ${u.usuario}`}>
                      <Icon name="edit" className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.usuario ? "Editar usuario" : "Nuevo usuario"}>
        {form && <UserForm initial={form.usuario} esYo={form.usuario?.id === yo.id} onSubmit={guardar} onCancel={() => setForm(null)} saving={saving} />}
      </Modal>
    </div>
  );
}
