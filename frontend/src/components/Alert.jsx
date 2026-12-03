export default function Alert({ children, onRetry }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{children}</span>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700">
          Reintentar
        </button>
      )}
    </div>
  );
}
