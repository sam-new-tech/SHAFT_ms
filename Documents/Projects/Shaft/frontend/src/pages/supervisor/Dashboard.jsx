import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Package, AlertTriangle, CheckCircle } from 'lucide-react';
import { listPackages } from '../../api/packages';
import { listFlags } from '../../api/flags';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function SupervisorDashboard() {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listPackages(), listFlags()])
      .then(([p, f]) => {
        setPackages(p);
        setFlags(f);
      })
      .finally(() => setLoading(false));
  }, []);

  const drivers = {};
  packages.forEach((p) => {
    const name = p.assigned_driver_name || 'Unassigned';
    if (!drivers[name]) drivers[name] = { active: 0, delivered: 0, issues: 0 };
    if (['registered', 'in_transit'].includes(p.status)) drivers[name].active++;
    else if (p.status === 'delivered') drivers[name].delivered++;
    else if (p.status === 'issue') drivers[name].issues++;
  });

  const active = packages.filter((p) => ['registered', 'in_transit'].includes(p.status));
  const issues = packages.filter((p) => p.status === 'issue');

  return (
    <div>
      <PageHeader
        badge="Supervisor"
        title="Branch operations"
        subtitle={user.branch_name ? `Monitoring ${user.branch_name} — active shipments and team status.` : 'Real-time branch oversight.'}
        action={
          <Link to="/supervisor/packages">
            <Button variant="secondary">View all packages</Button>
          </Link>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <StatCard label="Active Drivers" value={Object.keys(drivers).length} icon={Users} />
            <StatCard label="Live Deliveries" value={active.length} icon={Package} />
            <StatCard label="Active Flags" value={issues.length} icon={AlertTriangle} variant="warning" />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Driver performance" className="lg:col-span-3" padding={false}>
          {loading ? (
            <div className="p-8 space-y-3">
               {[1,2,3].map(i => <div key={i} className="h-10 w-full bg-slate-50 animate-pulse rounded-lg" />)}
            </div>
          ) : Object.keys(drivers).length === 0 ? (
            <p className="p-8 text-sm text-text-secondary text-center">No driver activity recorded today.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    <th className="px-6 py-3 text-left">Driver Name</th>
                    <th className="px-6 py-3 text-center">Active</th>
                    <th className="px-6 py-3 text-center">Delivered</th>
                    <th className="px-6 py-3 text-center">Issues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {Object.entries(drivers).map(([name, stats]) => (
                    <tr key={name} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-navy">{name}</td>
                      <td className="px-6 py-4 text-center font-mono font-medium text-accent">{stats.active}</td>
                      <td className="px-6 py-4 text-center font-mono font-medium text-emerald-600">{stats.delivered}</td>
                      <td className="px-6 py-4 text-center font-mono font-medium text-red-500">{stats.issues}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Urgent alerts" className="lg:col-span-2">
          {loading ? (
            <div className="space-y-3">
               {[1,2].map(i => <div key={i} className="h-16 w-full bg-slate-50 animate-pulse rounded-xl" />)}
            </div>
          ) : flags.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="mb-3 rounded-full bg-emerald-50 p-3 text-emerald-500">
                <CheckCircle size={24} />
              </div>
              <p className="text-sm font-semibold text-navy">All clear</p>
              <p className="text-xs text-text-secondary">No flagged packages require attention.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {flags.slice(0, 5).map((f) => (
                <li
                  key={f.id}
                  className="group flex flex-col gap-1 rounded-2xl border border-border-subtle bg-white p-4 shadow-sm transition hover:border-accent/30 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/supervisor/packages/${f.package_id}`}
                      className="font-mono text-xs font-bold text-accent hover:underline"
                    >
                      {f.package_code}
                    </Link>
                    <span className="text-[10px] font-bold uppercase text-text-muted">{new Date(f.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <span className="text-[13px] font-medium leading-relaxed text-navy line-clamp-2">{f.reason}</span>
                </li>
              ))}
              {flags.length > 5 && (
                <Link to="/supervisor/flags" className="block text-center text-xs font-bold text-accent hover:underline pt-2">
                  View all {flags.length} alerts
                </Link>
              )}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
