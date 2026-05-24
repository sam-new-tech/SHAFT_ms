export default function Card({ children, className = '', title, action, padding = true }) {
  return (
    <div className={`card-premium ${padding ? 'p-5 md:p-6' : ''} ${className}`}>
      {(title || action) && (
        <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 ${!padding ? 'border-b border-border-subtle px-5 py-4 md:px-6' : ''}`}>
          {title && (
            <h2 className="font-display text-lg font-bold tracking-tight text-navy">{title}</h2>
          )}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
