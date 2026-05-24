export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-[13px] font-semibold text-navy/80 tracking-tight">{label}</label>
      )}
      <input
        className={`min-h-12 w-full rounded-xl border bg-white px-4 py-2.5 text-[15px] text-navy shadow-sm outline-none transition-all duration-200 placeholder:text-text-muted focus:border-accent focus:ring-4 focus:ring-accent/5 ${
          error ? 'border-red-400 ring-2 ring-red-50' : 'border-border hover:border-slate-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
