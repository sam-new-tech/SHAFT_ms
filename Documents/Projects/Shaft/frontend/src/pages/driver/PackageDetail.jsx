import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPackage, getPackageLogs, updateStatus } from '../../api/packages';
import { createHandoff } from '../../api/handoffs';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import StatusModal from '../../components/packages/StatusModal';
import HandoffModal from '../../components/packages/HandoffModal';
import AuditTimeline from '../../components/packages/AuditTimeline';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/format';
import { Clock, MapPin, Phone, User, Package as PackageIcon, ArrowLeft, MoreHorizontal } from 'lucide-react';

export default function DriverPackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pkg, setPkg] = useState(null);
  const [logs, setLogs] = useState({ logs: [], handoffs: [] });
  const [loading, setLoading] = useState(true);
  const [statusOpen, setStatusOpen] = useState(false);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getPackage(id), getPackageLogs(id).catch(() => ({ logs: [], handoffs: [] }))])
      .then(([p, l]) => {
        setPkg(p);
        setLogs(l);
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleStatus = async (body) => {
    setSaving(true);
    try {
      await updateStatus(id, body);
      toast('Shipment status updated', 'success');
      setStatusOpen(false);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleHandoff = async (body) => {
    setSaving(true);
    try {
      await createHandoff(body);
      toast('Handoff successfully recorded', 'success');
      setHandoffOpen(false);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SkeletonCard />;
  if (!pkg) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl bg-white border border-border hover:bg-slate-50 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <span className="font-mono text-sm font-bold text-text-muted uppercase tracking-widest">Shipment Detail</span>
      </div>

      <PageHeader
        title={pkg.code}
        badge={pkg.status.replace('_', ' ')}
        subtitle={`Registered on ${formatDate(pkg.created_at)}`}
        action={
          <div className="flex gap-2">
             {pkg.status !== 'delivered' && (
               <Button variant="secondary" onClick={() => setHandoffOpen(true)}>Hand Off</Button>
             )}
             <Button onClick={() => setStatusOpen(true)}>Update Status</Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Logistics flow" className="overflow-hidden">
            <div className="grid gap-8 sm:grid-cols-2">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-accent font-bold text-xs uppercase tracking-tighter">
                  <div className="h-6 w-6 rounded-full bg-accent/10 flex items-center justify-center">
                    <PackageIcon size={12} />
                  </div>
                  Origin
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
                  Destination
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

          <Card title="Activity Timeline">
            <AuditTimeline logs={logs.logs} handoffs={logs.handoffs} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Operational info">
            <div className="space-y-5">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Payment status</dt>
                <dd className="mt-1">
                  <span className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                    pkg.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {pkg.payment_status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Current custodian</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-navy font-bold text-xs border border-border">
                    <User size={14} />
                  </div>
                  <span className="font-semibold text-navy text-sm">{pkg.assigned_driver_name || 'Unassigned'}</span>
                </dd>
              </div>
              <div className="pt-4 border-t border-border-subtle">
                <dt className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Last update</dt>
                <dd className="mt-1 flex items-center gap-2 text-text-secondary">
                  <Clock size={14} className="text-text-muted" />
                  <span className="text-sm font-medium">{formatDate(pkg.updated_at)}</span>
                </dd>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <StatusModal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        pkg={pkg}
        onSubmit={handleStatus}
        loading={saving}
      />

      <HandoffModal
        open={handoffOpen}
        onClose={() => setHandoffOpen(false)}
        packageId={pkg.id}
        onSubmit={handleHandoff}
        loading={saving}
      />
    </div>
  );
}
