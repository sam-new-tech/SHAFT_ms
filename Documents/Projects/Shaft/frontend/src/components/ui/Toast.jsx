export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-3 p-4 sm:right-6 sm:top-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`cursor-pointer rounded-xl border px-4 py-3.5 text-sm font-medium shadow-lg backdrop-blur-md transition hover:scale-[1.02] ${
            t.type === 'error'
              ? 'border-red-200/80 bg-white/95 text-red-800 shadow-red-500/10'
              : t.type === 'success'
                ? 'border-emerald-200/80 bg-white/95 text-emerald-800 shadow-emerald-500/10'
                : t.type === 'warning'
                  ? 'border-amber-200/80 bg-white/95 text-amber-900 shadow-amber-500/10'
                  : 'border-blue-200/80 bg-white/95 text-navy shadow-accent/10'
          }`}
          onClick={() => onDismiss(t.id)}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
