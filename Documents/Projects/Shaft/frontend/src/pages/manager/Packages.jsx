import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listPackages } from '../../api/packages';
import { listBranches } from '../../api/branches';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import PageHeader from '../../components/ui/PageHeader';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { Package, MapPin, SlidersHorizontal, Search } from 'lucide-react';
import { formatDate } from '../../utils/format';

export default function ManagerPackages() {
  const [packages, setPackages] = useState([]);
  const [branches, setBranches] = useState([]);
  const [status, setStatus] = useState('');
  const [branchId, setBranchId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listBranches().then(setBranches);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (status) params.status = status;
    if (branchId) params.branch_id = branchId;
    listPackages(params).then(setPackages).finally(() => setLoading(false));
  }, [status, branchId]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Global Registry"
        title="All shipments"
        subtitle="Monitor every package across the entire logistics network."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                placeholder="Search all codes..." 
                className="h-11 w-64 rounded-xl border border-border bg-white pl-10 pr-4 text-sm outline-none transition-all focus:border-accent focus:ring-4 focus:ring-accent/5"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-1.5 shadow-sm">
              <SlidersHorizontal size={14} className="text-text-muted" />
              <div className="flex items-center divide-x divide-border">
                <Select
                  className="!h-8 !border-0 !bg-transparent !px-3 !text-xs !font-bold !ring-0"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All Statuses</option>
                  <option value="registered">Registered</option>
                  <option value="in_transit">In Transit</option>
                  <option value="delivered">Delivered</option>
                  <option value="issue">Issue</option>
                </Select>
                <Select
                  className="!h-8 !border-0 !bg-transparent !px-3 !text-xs !font-bold !ring-0"
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                >
                  <option value="">All Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        }
      />

      {loading ? (
        <div className="space-y-4">
           {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState icon={Package} title="No results found" message="Try adjusting your global filters to see more shipments." />
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="table-premium w-full min-w-[1000px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="px-6 py-4">Shipment Code</th>
                  <th className="px-6 py-4">Origin Branch</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Current Driver</th>
                  <th className="px-6 py-4">Delivery Status</th>
                  <th className="px-6 py-4 text-right">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {packages.map((p) => (
                  <tr key={p.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <Link to={`/manager/packages/${p.id}`} className="font-mono text-sm font-bold text-accent hover:underline">
                        {p.code}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-text-muted" />
                        <span className="font-semibold text-navy">{p.branch_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-navy">{p.sender_name}</span>
                        <span className="text-xs text-text-muted">to {p.recipient_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <span className="font-medium text-text-secondary">{p.assigned_driver_name || 'Unassigned'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={p.status} />
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-text-secondary">
                      {formatDate(p.updated_at)}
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
