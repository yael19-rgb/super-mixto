import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Inventario from "./pages/Inventario.jsx";
import Login from "./pages/Login.jsx";
import Productos from "./pages/Productos.jsx";
import PuntoVenta from "./pages/PuntoVenta.jsx";
import Usuarios from "./pages/Usuarios.jsx";
import Ventas from "./pages/Ventas.jsx";

export default function App() {
  const { user, loading, isAdmin } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);

  if (loading) return <div className="grid min-h-screen place-items-center text-slate-500">Cargando…</div>;
  if (!user) return <Login />;

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar open={menuAbierto} onClose={() => setMenuAbierto(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenu={() => setMenuAbierto(true)} />
        <main className="flex-1 p-4 sm:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/punto-venta" element={<PuntoVenta />} />
            <Route path="/productos" element={<Productos />} />
            <Route path="/inventario" element={<Inventario />} />
            <Route path="/ventas" element={<Ventas />} />
            <Route path="/usuarios" element={isAdmin ? <Usuarios /> : <Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
