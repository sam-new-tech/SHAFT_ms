import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listPackages } from '../../api/packages';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import PageHeader from '../../components/ui/PageHeader';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { Package, Search, SlidersHorizontal } from 'lucide-react';
import { formatDate } from '../../utils/format';

export default function SupervisorPackages() {
  const { user } = useAuth();
  const prefix =
    user.role === 'manager' ? '/manager' : user.role === 'driver' ? '/driver' : '/supervisor';
  const [packages, setPackages] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = status ? { status } : {};
    listPackages(params)
      .then(setPackages)
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Registry"
        title="Package ledger"
        subtitle="Manage and track all shipments assigned to your branch."
        action={
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                placeholder="Search code..." 
                className="h-11 w-64 rounded-xl border border-border bg-white pl-10 pr-4 text-sm outline-none transition-all focus:border-accent focus:ring-4 focus:ring-accent/5"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-1.5 shadow-sm">
              <SlidersHorizontal size={14} className="text-text-muted" />
              <Select className="!h-8 !border-0 !bg-transparent !p-0 !text-xs !font-bold !ring-0" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All statuses</option>
                <option value="registered">Registered</option>
                <option value="in_transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="issue">Issue</option>
              </Select>
            </div>
          </div>
        }
      />

      {loading ? (
        <div className="space-y-4">
           {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState icon={Package} title="No shipments found" message="No packages match your current search or filters." />
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="table-premium w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="px-6 py-4">Package Identity</th>
                  <th className="px-6 py-4">Sender & Recipient</th>
                  <th className="px-6 py-4">Current Driver</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Event</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {packages.map((p) => (
                  <tr key={p.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <Link to={`${prefix}/packages/${p.id}`} className="font-mono text-sm font-bold text-accent hover:underline">
                        {p.code}
                      </Link>
                      <p className="mt-0.5 text-[10px] font-bold uppercase tracking-tighter text-text-muted">ID: {p.id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-navy">{p.sender_name}</span>
                        <span className="text-xs text-text-secondary">to {p.recipient_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                         <div className="h-2 w-2 rounded-full bg-accent-soft ring-1 ring-accent/20" />
                         <span className="font-medium text-text-secondary">{p.assigned_driver_name || 'Unassigned'}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={p.status} />
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-text-secondary">{formatDate(p.updated_at)}</p>
                      <p className="text-[10px] text-text-muted font-bold uppercase">{new Date(p.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
