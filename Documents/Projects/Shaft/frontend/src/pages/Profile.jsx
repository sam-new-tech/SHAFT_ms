import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { me } from '../api/auth';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { SkeletonCard } from '../components/ui/Skeleton';

export default function Profile() {
  const { onLogout } = useOutletContext();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    me()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonCard />;

  const fields = [
    { label: 'Full name', value: user.full_name },
    { label: 'Email', value: user.email },
    { label: 'Role', value: user.role, capitalize: true },
    { label: 'Branch', value: user.branch_name },
  ];

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Profile" subtitle="Your account and workspace settings." />
      <Card>
        <dl className="space-y-5">
          {fields.map(({ label, value, capitalize }) => (
            <div key={label} className="border-b border-border-subtle pb-4 last:border-0 last:pb-0">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                {label}
              </dt>
              <dd className={`mt-1 text-[15px] font-semibold text-navy ${capitalize ? 'capitalize' : ''}`}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <Button variant="danger" className="mt-8 w-full" size="lg" onClick={onLogout}>
          Sign out
        </Button>
      </Card>
    </div>
  );
}
