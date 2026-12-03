import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setOnUnauthorized, setToken } from "../services/api.js";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

const KEY = "pos_token";
// sessionStorage: la sesión se cierra al cerrar la pestaña/navegador
const leer = () => {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const guardar = (t) => {
  try {
    if (t) sessionStorage.setItem(KEY, t);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* almacenamiento no disponible */
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    guardar(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setOnUnauthorized(logout);
    const t = leer();
    if (!t) {
      setLoading(false);
      return;
    }
    setToken(t);
    api.auth
      .me()
      .then(setUser)
      .catch(() => {
        setToken(null);
        guardar(null);
      })
      .finally(() => setLoading(false));
  }, [logout]);

  const login = useCallback(async (usuario, password) => {
    const r = await api.auth.login({ usuario, password });
    setToken(r.access_token);
    guardar(r.access_token);
    setUser(r.usuario);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout, isAdmin: user?.rol === "admin" }), [user, loading, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
