import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../utils/format';

export default function PackageCard({ pkg, detailPath, onUpdate }) {
  return (
    <div className="card-premium group p-5 transition hover:-translate-y-0.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="font-mono text-sm font-semibold text-accent">{pkg.code}</span>
        <Badge status={pkg.status} />
      </div>
      <div className="mt-4 flex items-center gap-2 text-navy">
        <span className="font-semibold">{pkg.sender_name}</span>
        <ArrowRight size={14} className="text-text-muted" />
        <span className="font-semibold">{pkg.recipient_name}</span>
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
        {pkg.sender_location} → {pkg.delivery_address}
      </p>
      <p className="mt-3 text-xs font-medium text-text-muted">Updated {formatDate(pkg.updated_at)}</p>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
        {onUpdate && (
          <Button variant="secondary" size="sm" onClick={() => onUpdate(pkg)}>
            Update status
          </Button>
        )}
        <Link to={detailPath}>
          <Button variant="ghost" size="sm" className="gap-1">
            Details <ChevronRight size={14} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
