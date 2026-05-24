import { Bell, Menu } from 'lucide-react';
import { useState } from 'react';
import { listNotifications, markRead, markAllRead } from '../../api/notifications';
import { formatDate } from '../../utils/format';

function UserAvatar({ name }) {
  const initials = name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-indigo-600 text-sm font-bold text-white shadow-md shadow-accent/25">
      {initials}
    </div>
  );
}

export default function TopBar({ user, onMenuClick }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const load = async () => {
    try {
      const data = await listNotifications(true);
      setNotifications(data);
    } catch {
      setNotifications([]);
    }
  };

  const toggle = () => {
    if (!open) load();
    setOpen(!open);
  };

  const handleRead = async (id) => {
    await markRead(id);
    load();
  };

  const handleReadAll = async () => {
    await markAllRead();
    setNotifications([]);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border-subtle bg-white/80 px-4 py-3 backdrop-blur-xl md:px-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="pointer-events-auto relative flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-white shadow-sm transition hover:bg-surface-hover lg:hidden"
            onClick={onMenuClick}
          >
            <Menu size={20} className="text-navy" />
          </button>
          <div className="hidden sm:block">
            <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
              Active branch
            </p>
            <p className="text-sm font-semibold text-navy">
              {user.branch_name || `Branch #${user.branch_id}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative">
            <button
              type="button"
              className="pointer-events-auto relative flex h-10 w-10 items-center justify-center rounded-xl border border-border-subtle bg-white shadow-sm transition hover:bg-surface-hover"
              onClick={toggle}
            >
              <Bell size={20} className="text-navy" />
              {notifications.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {notifications.length > 9 ? '9+' : notifications.length}
                </span>
              )}
            </button>
            {open && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                <div className="absolute right-0 z-50 mt-2 w-[min(100vw-2rem,360px)] overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-2xl shadow-navy/10">
                  <div className="flex items-center justify-between border-b border-border-subtle bg-surface-muted/50 px-4 py-3">
                    <span className="font-display font-bold text-navy">Notifications</span>
                    {notifications.length > 0 && (
                      <button
                        className="text-xs font-semibold text-accent hover:underline"
                        onClick={handleReadAll}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-6 text-center text-sm text-text-secondary">
                        You&apos;re all caught up
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          className="block w-full border-b border-border-subtle px-4 py-3.5 text-left text-sm transition hover:bg-accent-soft/30"
                          onClick={() => handleRead(n.id)}
                        >
                          <p className="font-medium text-navy">{n.message}</p>
                          <p className="mt-1 text-xs text-text-muted">{formatDate(n.created_at)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-white py-1.5 pl-1.5 pr-4 shadow-sm">
            <UserAvatar name={user.full_name} />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-tight text-navy">{user.full_name}</p>
              <p className="text-[11px] font-semibold capitalize text-accent">{user.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
