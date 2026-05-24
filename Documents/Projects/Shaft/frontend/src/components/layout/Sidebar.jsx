import { NavLink } from 'react-router-dom';
import { Package, X } from 'lucide-react';
import { getNavItems } from '../../utils/roleNav';

export default function Sidebar({ role, open, onClose }) {
  const items = getNavItems(role);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-navy/20 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-[272px] flex-col sidebar-premium transition-transform duration-300 ease-out lg:sticky lg:h-screen lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-border-subtle p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue-600 text-white shadow-lg shadow-accent/20">
                <Package size={22} strokeWidth={2.5} />
              </div>
              <div>
                <span className="font-display block text-xl font-extrabold tracking-tight text-navy">
                  shaft
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  Logistics Pro
                </span>
              </div>
            </div>
            <button
              className="rounded-xl p-2 text-text-secondary hover:bg-surface-hover lg:hidden"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
          {items.map(({ label, icon: Icon, href }) => (
            <NavLink
              key={href}
              to={href}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-4 text-[15px] transition-all duration-200 ${
                  isActive
                    ? 'nav-active'
                    : 'nav-hover font-semibold text-text-secondary hover:text-accent'
                }`
              }
            >
              <Icon size={20} strokeWidth={2.5} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle p-6">
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted">
            shaft v1.0
          </p>
        </div>
      </aside>
    </>
  );
}
