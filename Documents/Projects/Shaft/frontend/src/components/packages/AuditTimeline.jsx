import { formatDate } from '../../utils/format';
import { STATUS_LABELS } from '../../utils/status';

export default function AuditTimeline({ logs = [], handoffs = [] }) {
  const events = [
    ...logs.map((l) => ({
      type: 'status',
      at: l.created_at,
      title: `${STATUS_LABELS[l.old_status] || '—'} → ${STATUS_LABELS[l.new_status]}`,
      subtitle: `${l.updated_by_name}${l.notes ? ` — ${l.notes}` : ''}`,
    })),
    ...handoffs.map((h) => ({
      type: 'handoff',
      at: h.handoff_time,
      title: 'Handoff',
      subtitle: `${h.from_driver_name} → ${h.to_driver_name}${h.location ? ` at ${h.location}` : ''}`,
    })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  if (!events.length) {
    return <p className="text-sm text-text-secondary">No activity yet.</p>;
  }

  return (
    <ol className="relative border-l border-border pl-4">
      {events.map((e, i) => (
        <li key={i} className="mb-4 ml-2">
          <span
            className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white ${
              e.type === 'handoff' ? 'bg-blue-500' : 'bg-slate-400'
            }`}
          />
          <p className="text-sm font-semibold">{e.title}</p>
          <p className="text-xs text-text-secondary">{e.subtitle}</p>
          <p className="text-xs text-text-secondary">{formatDate(e.at)}</p>
        </li>
      ))}
    </ol>
  );
}
