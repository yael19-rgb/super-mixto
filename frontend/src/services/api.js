// Cliente HTTP de la API FastAPI. Toda la comunicación con el backend pasa por aquí.
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

let token = null;
let onUnauthorized = () => {};
export const setToken = (t) => {
  token = t;
};
export const setOnUnauthorized = (fn) => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body, params } = {}) {
  const url = new URL(`${BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
  }
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("No se pudo conectar con el servidor. ¿Está encendido el backend?", 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* respuesta sin JSON */
  }
  if (!res.ok) {
    if (res.status === 401) onUnauthorized(); // sesión vencida o inválida -> volver al login
    throw new ApiError(typeof data?.detail === "string" ? data.detail : "Error inesperado del servidor.", res.status);
  }
  return data;
}

export const api = {
  health: () => request("/api/health"),
  auth: {
    login: (data) => request("/api/auth/login", { method: "POST", body: data }),
    me: () => request("/api/auth/me"),
  },
  usuarios: {
    listar: () => request("/api/usuarios"),
    crear: (data) => request("/api/usuarios", { method: "POST", body: data }),
    actualizar: (id, data) => request(`/api/usuarios/${id}`, { method: "PUT", body: data }),
  },
  dashboard: () => request("/api/dashboard/estadisticas"),
  productos: {
    listar: (params) => request("/api/productos", { params }),
    obtener: (id) => request(`/api/productos/${id}`),
    crear: (data) => request("/api/productos", { method: "POST", body: data }),
    actualizar: (id, data) => request(`/api/productos/${id}`, { method: "PUT", body: data }),
    eliminar: (id, definitivo = false) =>
      request(`/api/productos/${id}`, { method: "DELETE", params: definitivo ? { definitivo: true } : undefined }),
  },
  ventas: {
    listar: (params) => request("/api/ventas", { params }),
    obtener: (id) => request(`/api/ventas/${id}`),
    crear: (data) => request("/api/ventas", { method: "POST", body: data }),
  },
};
