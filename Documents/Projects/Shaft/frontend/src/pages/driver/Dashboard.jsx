import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle, AlertTriangle, Plus } from 'lucide-react';
import { listPackages } from '../../api/packages';
import StatCard from '../../components/ui/StatCard';
import PackageCard from '../../components/packages/PackageCard';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import { SkeletonCard } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../context/AuthContext';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPackages()
      .then(setPackages)
      .finally(() => setLoading(false));
  }, []);

  const active = packages.filter((p) => ['registered', 'in_transit'].includes(p.status));
  const delivered = packages.filter((p) => p.status === 'delivered');
  const issues = packages.filter((p) => p.status === 'issue');

  return (
    <div>
      <PageHeader
        badge="Operations"
        title={`Good morning, ${user.full_name?.split(' ')[0]}`}
        subtitle="Manage your active shipments and register new deliveries."
        action={
          <Link to="/driver/packages/new">
            <Button size="lg" className="group shadow-xl shadow-accent/20">
              <Plus size={20} className="transition-transform group-hover:rotate-90" /> Register package
            </Button>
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
            <StatCard label="In Your Care" value={active.length} icon={Package} />
            <StatCard label="Completed Today" value={delivered.length} icon={CheckCircle} variant="success" />
            <StatCard label="Reported Issues" value={issues.length} icon={AlertTriangle} variant="warning" />
          </>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold tracking-tight text-navy">
            Current delivery run
          </h2>
          <Link to="/driver/packages" className="text-xs font-bold text-accent hover:underline">View History</Link>
        </div>
        
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : active.length === 0 ? (
          <EmptyState
            icon={Package}
            title="All caught up"
            message="No active packages assigned to you. Start a new run?"
            actionLabel="Register package"
            onAction={() => (window.location.href = '/driver/packages/new')}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {active.map((pkg) => (
              <PackageCard 
                key={pkg.id} 
                pkg={pkg} 
                detailPath={`/driver/packages/${pkg.id}`}
                className="hover:border-accent/20 hover:shadow-lg"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
