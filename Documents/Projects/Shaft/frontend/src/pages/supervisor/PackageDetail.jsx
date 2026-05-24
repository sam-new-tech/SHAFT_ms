import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPackage, getPackageLogs } from '../../api/packages';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import AuditTimeline from '../../components/packages/AuditTimeline';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/format';
import { MapPin, Phone, User, Package as PackageIcon, ArrowLeft, Clock } from 'lucide-react';

export default function SupervisorPackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [logs, setLogs] = useState({ logs: [], handoffs: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPackage(id), getPackageLogs(id).catch(() => ({ logs: [], handoffs: [] }))])
      .then(([p, l]) => {
        setPkg(p);
        setLogs(l);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <SkeletonCard />;
  if (!pkg) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white border border-border hover:bg-slate-50 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <span className="font-mono text-sm font-bold text-text-muted uppercase tracking-widest">Audit Investigation</span>
      </div>

      <PageHeader
        title={pkg.code}
        badge={pkg.status.replace('_', ' ')}
        subtitle={`Origin: ${pkg.branch_name} — monitoring shipment lifecycle.`}
        action={
          <Button variant="secondary" onClick={() => window.print()} className="hidden sm:flex">
            Print Audit Log
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Flow mapping" className="overflow-hidden">
            <div className="grid gap-8 sm:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-tighter">
                  <div className="h-6 w-6 rounded-full bg-accent/10 flex items-center justify-center">
                    <PackageIcon size={12} />
                  </div>
                  Inbound Sender
                </div>
                <div>
                  <p className="font-bold text-navy text-lg leading-tight">{pkg.sender_name}</p>
                  <div className="mt-2 flex items-start gap-2 text-sm text-text-secondary">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-text-muted" />
                    <span>{pkg.sender_location}</span>
                  </div>
                  {pkg.sender_contact && (
                    <div className="mt-1 flex items-center gap-2 text-sm text-text-secondary">
                      <Phone size={14} className="shrink-0 text-text-muted" />
                      <span>{pkg.sender_contact}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-emerald-600 font-bold text-xs uppercase tracking-tighter">
                  <div className="h-6 w-6 rounded-full bg-emerald-50 flex items-center justify-center">
                    <MapPin size={12} />
                  </div>
                  Final Destination
                </div>
                <div>
                  <p className="font-bold text-navy text-lg leading-tight">{pkg.recipient_name}</p>
                  <div className="mt-2 flex items-start gap-2 text-sm text-text-secondary">
                    <MapPin size={14} className="mt-0.5 shrink-0 text-text-muted" />
                    <span>{pkg.delivery_address}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card title="System Audit Trail">
            <AuditTimeline logs={logs.logs} handoffs={logs.handoffs} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Chain of custody">
            <div className="space-y-5">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Assigned Personnel</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-accent/5 flex items-center justify-center text-accent font-bold text-xs border border-accent/10">
                    <User size={14} />
                  </div>
                  <span className="font-semibold text-navy text-sm">{pkg.assigned_driver_name || 'Unassigned'}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Originating Branch</dt>
                <dd className="mt-1 flex items-center gap-2 text-text-secondary">
                  <MapPin size={14} className="text-text-muted" />
                  <span className="text-sm font-medium">{pkg.branch_name}</span>
                </dd>
              </div>
              <div className="pt-4 border-t border-border-subtle">
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Registry Metadata</dt>
                <div className="mt-3 space-y-2">
                   <div className="flex justify-between text-xs">
                     <span className="text-text-muted">Created</span>
                     <span className="font-mono font-medium text-navy">{new Date(pkg.created_at).toLocaleDateString()}</span>
                   </div>
                   <div className="flex justify-between text-xs">
                     <span className="text-text-muted">Last Update</span>
                     <span className="font-mono font-medium text-navy">{new Date(pkg.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                   </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
