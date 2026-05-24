import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle, Users, AlertTriangle, ChevronRight } from 'lucide-react';
import { listPackages } from '../../api/packages';
import { listBranches } from '../../api/branches';
import { listUsers } from '../../api/users';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import Button from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Skeleton';

export default function ManagerDashboard() {
  const [packages, setPackages] = useState([]);
  const [branches, setBranches] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listPackages(), listBranches(), listUsers()])
      .then(([p, b, u]) => {
        setPackages(p);
        setBranches(b);
        setUsers(u.filter((x) => x.role === 'driver' && x.is_active));
      })
      .finally(() => setLoading(false));
  }, []);

  const delivered = packages.filter((p) => p.status === 'delivered').length;
  const issues = packages.filter((p) => p.status === 'issue').length;

  return (
    <div>
      <PageHeader
        badge="Manager Overview"
        title="Operations control"
        subtitle="Real-time performance metrics and branch-wide logistics status."
        action={
          <Link to="/manager/reports">
            <Button variant="secondary" className="group">
              View Analytics <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            <StatCard label="Total Shipments" value={packages.length} icon={Package} />
            <StatCard label="Successful Delivery" value={delivered} icon={CheckCircle} variant="success" />
            <StatCard label="Field Team" value={users.length} icon={Users} />
            <StatCard label="Flagged Issues" value={issues} icon={AlertTriangle} variant="warning" />
          </>
        )}
      </div>

      <Card title="Regional branch performance" padding={false}>
        {loading ? (
          <div className="p-8 space-y-4">
            <div className="h-4 w-1/3 rounded bg-slate-100 animate-pulse" />
            <div className="h-4 w-full rounded bg-slate-50 animate-pulse" />
            <div className="h-4 w-full rounded bg-slate-50 animate-pulse" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table-premium w-full min-w-[500px] text-sm">
              <thead>
                <tr>
                  <th className="px-6 py-4 text-left text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Branch Name
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Total Packages
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Critical Issues
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Success Rate
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {branches.map((b) => {
                  const bp = packages.filter((p) => p.branch_id === b.id);
                  const bi = bp.filter((p) => p.status === 'issue').length;
                  const bd = bp.filter((p) => p.status === 'delivered').length;
                  const rate = bp.length ? Math.round((bd / bp.length) * 100) : 0;
                  
                  return (
                    <tr key={b.id} className="group">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-navy group-hover:text-accent transition-colors">{b.name}</p>
                        <p className="text-[11px] text-text-muted font-medium">{b.location}</p>
                      </td>
                      <td className="px-6 py-4 text-right font-mono font-medium text-text-secondary">{bp.length}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${bi > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-text-muted'}`}>
                          {bi > 0 && <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-pulse" />}
                          {bi}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <span className="font-bold text-navy">{rate}%</span>
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-accent transition-all duration-1000" style={{ width: `${rate}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
