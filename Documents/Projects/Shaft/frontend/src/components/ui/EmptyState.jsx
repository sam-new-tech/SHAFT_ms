import Button from './Button';

export default function EmptyState({ icon: Icon, title, message, actionLabel, onAction }) {
  return (
    <div className="card-premium flex flex-col items-center justify-center px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-soft to-indigo-50 text-accent">
          <Icon size={32} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-display text-xl font-bold tracking-tight text-navy">{title}</h3>
      <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-text-secondary">{message}</p>
      {actionLabel && onAction && (
        <Button className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
