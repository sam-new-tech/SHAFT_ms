import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package, Shield, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { getDashboardPath } from '../utils/roleNav';

const features = [
  { icon: Package, text: 'Real-time package tracking across branches' },
  { icon: Zap, text: 'Fast registration and driver handoffs' },
  { icon: Shield, text: 'Role-based access for your entire team' },
];

export default function Login() {
  const { login, isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      toast('Welcome back!', 'success');
      navigate(getDashboardPath(data.user.role));
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="login-mesh relative hidden w-[45%] flex-col justify-between p-12 lg:flex xl:w-[48%] border-r border-border">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 ring-1 ring-accent/20 backdrop-blur">
              <Package size={24} className="text-accent" />
            </div>
            <span className="font-display text-2xl font-extrabold tracking-tight text-navy">shaft</span>
          </div>
          <p className="mt-16 max-w-md text-lg font-medium leading-relaxed text-navy/70">
            Enterprise logistics control for drivers, supervisors, and operations managers.
          </p>
        </div>
        <ul className="space-y-4">
          {features.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-navy/60">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/5">
                <Icon size={18} className="text-accent" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <p className="text-xs text-text-muted">Trusted by regional courier operations</p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white">
                <Package size={20} />
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-navy">
                shaft
              </span>
            </div>
          </div>

          <div className="card-premium p-8 md:p-10">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy">
              Welcome back
            </h1>
            <p className="mt-2 text-[15px] text-text-secondary">
              Sign in to your operations dashboard
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <Input
                label="Work email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                autoComplete="email"
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
            Demo accounts: manager@demo.com · supervisor@demo.com · driver@demo.com
            <br />
            Password: <span className="font-mono font-medium text-text-secondary">Admin1234</span>
          </p>
        </div>
      </div>
    </div>
  );
}
