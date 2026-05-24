import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { listFlags, resolveFlag } from '../../api/flags';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { formatDate } from '../../utils/format';

export default function SupervisorFlags() {
  const location = useLocation();
  const prefix = location.pathname.startsWith('/manager') ? '/manager' : '/supervisor';
  const { toast } = useToast();
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listFlags().then(setFlags).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleResolve = async (id) => {
    try {
      await resolveFlag(id);
      toast('Operational flag resolved', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Exception Handling"
        title="Active flags"
        subtitle="Review and resolve shipments that have exceeded operational thresholds."
      />

      {loading ? (
        <div className="space-y-4">
           {[1,2].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : flags.length === 0 ? (
        <EmptyState 
          icon={CheckCircle2} 
          title="All systems normal" 
          message="No active flags or anomalies detected across the network." 
        />
      ) : (
        <div className="grid gap-4">
          {flags.map((f) => (
            <Card key={f.id} className="group transition-all hover:border-accent/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <AlertTriangle size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link to={`${prefix}/packages/${f.package_id}`} className="font-mono text-sm font-bold text-accent hover:underline">
                        {f.package_code}
                      </Link>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        <Clock size={12} /> {formatDate(f.created_at)}
                      </div>
                    </div>
                    <p className="mt-1 text-[15px] font-semibold leading-relaxed text-navy">{f.reason}</p>
                    <p className="mt-0.5 text-xs text-text-secondary italic">Assigned to: {f.assigned_driver_name || 'Unassigned'}</p>
                  </div>
                </div>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="shrink-0"
                  onClick={() => handleResolve(f.id)}
                >
                  Mark as Resolved
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
