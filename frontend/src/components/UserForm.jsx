import { useState } from "react";

const input = "w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-500";

function Campo({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export default function UserForm({ initial, esYo, onSubmit, onCancel, saving }) {
  const editando = !!initial;
  const [f, setF] = useState({
    nombre: initial?.nombre ?? "",
    usuario: initial?.usuario ?? "",
    password: "",
    rol: initial?.rol ?? "usuario",
    activo: initial?.activo ?? true,
  });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const enviar = (e) => {
    e.preventDefault();
    const nombre = f.nombre.trim();
    const usuario = f.usuario.trim();
    const er = {};
    if (!nombre) er.nombre = "El nombre es obligatorio.";
    if (!editando && !/^[a-zA-Z0-9._-]{3,30}$/.test(usuario)) er.usuario = "3 a 30 caracteres: letras, números, punto, guion o guion bajo.";
    if ((!editando || f.password) && f.password.length < 8) er.password = "Mínimo 8 caracteres.";
    setErr(er);
    if (Object.keys(er).length) return;
    if (editando) {
      const d = { nombre, rol: f.rol, activo: f.activo };
      if (f.password) d.password = f.password;
      onSubmit(d);
    } else {
      onSubmit({ nombre, usuario, password: f.password, rol: f.rol });
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      <Campo label="Nombre completo" error={err.nombre}>
        <input autoFocus className={input} value={f.nombre} onChange={set("nombre")} maxLength={80} />
      </Campo>
      <Campo label="Usuario (para iniciar sesión)" error={err.usuario}>
        <input className={input} value={f.usuario} onChange={set("usuario")} disabled={editando} maxLength={30} autoComplete="off" />
      </Campo>
      <Campo label={editando ? "Nueva contraseña (opcional)" : "Contraseña"} error={err.password} hint={editando ? "Déjala vacía para no cambiarla." : "Mínimo 8 caracteres."}>
        <input type="password" className={input} value={f.password} onChange={set("password")} autoComplete="new-password" />
      </Campo>
      <Campo label="Rol" hint={esYo ? "No puedes cambiar tu propio rol ni desactivarte." : "El usuario normal solo puede consultar productos."}>
        <select className={input} value={f.rol} onChange={set("rol")} disabled={esYo}>
          <option value="usuario">Usuario (solo lectura de productos)</option>
          <option value="admin">Administrador (acceso total)</option>
        </select>
      </Campo>
      {editando && (
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={f.activo} disabled={esYo} onChange={(e) => setF({ ...f, activo: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
          Cuenta activa
        </label>
      )}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
        <button type="submit" disabled={saving} className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
