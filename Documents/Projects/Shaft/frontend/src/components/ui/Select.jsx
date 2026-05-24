export default function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-2 block text-[13px] font-semibold text-navy">{label}</label>
      )}
      <select
        className={`min-h-12 w-full appearance-none rounded-xl border bg-white px-4 py-2.5 text-[15px] text-navy shadow-sm outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10 ${
          error ? 'border-red-400' : 'border-border hover:border-slate-300'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
