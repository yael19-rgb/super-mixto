import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const ESTILOS = {
  success: "bg-emerald-600",
  error: "bg-red-600",
  warning: "bg-amber-500",
  info: "bg-slate-800",
};

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const contador = useRef(0);

  const toast = useCallback((message, type = "success") => {
    const id = ++contador.current;
    setItems((l) => [...l, { id, message, type }]);
    setTimeout(() => setItems((l) => l.filter((i) => i.id !== id)), 4500);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      <div className="fixed right-4 top-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {items.map((i) => (
          <div key={i.id} role="alert" className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${ESTILOS[i.type]}`}>
            {i.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
