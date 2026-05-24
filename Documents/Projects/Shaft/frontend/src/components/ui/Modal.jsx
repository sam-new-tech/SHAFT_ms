import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, children, footer }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-navy/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        className="relative flex max-h-[min(90vh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-2xl shadow-navy/10"
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-muted/50 px-5 py-4 md:px-6">
          <h3 className="font-display text-lg font-bold tracking-tight text-navy">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-text-secondary transition hover:bg-white hover:text-navy"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 md:p-6">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border-subtle bg-surface-muted/30 p-4 md:p-5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
