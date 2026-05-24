const iconBg = {
  default: 'from-blue-500/10 to-indigo-500/10 text-accent',
  success: 'from-emerald-500/10 to-teal-500/10 text-emerald-600',
  warning: 'from-amber-500/10 to-orange-500/10 text-amber-600',
};

export default function StatCard({ label, value, icon: Icon, variant = 'default', trend }) {
  return (
    <div className="card-premium group p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy md:text-4xl">
            {value}
          </p>
          {trend && (
            <p className="mt-2 text-xs font-medium text-text-secondary">{trend}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${iconBg[variant] || iconBg.default} ring-1 ring-black/[0.04] transition group-hover:scale-105`}
          >
            <Icon size={22} strokeWidth={2} />
          </div>
        )}
      </div>
    </div>
  );
}
