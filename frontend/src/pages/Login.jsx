import { useState } from "react";
import Alert from "../components/Alert.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const input = "w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function Login() {
  const { login } = useAuth();
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (!usuario.trim() || !password) {
      setError("Escribe tu usuario y contraseña.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(usuario.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-slate-900 p-4">
      <form onSubmit={enviar} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl" noValidate>
        <div className="flex flex-col items-center gap-2 pb-2">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-400 text-2xl font-black text-slate-900">P</div>
          <h1 className="text-xl font-bold text-slate-900">POS Papelería</h1>
          <p className="text-sm text-slate-500">Inicia sesión para continuar</p>
        </div>
        {error && <Alert>{error}</Alert>}
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Usuario</span>
          <input autoFocus autoComplete="username" className={input} value={usuario} onChange={(e) => setUsuario(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Contraseña</span>
          <input type="password" autoComplete="current-password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 py-2.5 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
          {loading ? "Entrando…" : "Iniciar sesión"}
        </button>
      </form>
    </div>
  );
}
