import { FormEvent, useState } from 'react';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { authenticateAdminDemo, DEMO_ADMIN_CREDENTIALS } from '../services/authService';
import { AuthSession } from '../types/cinema';

interface AdminLoginViewProps {
  onBackToCustomer: () => void;
  onLoginSuccess: (session: AuthSession) => void;
}

export function AdminLoginView({
  onBackToCustomer,
  onLoginSuccess,
}: AdminLoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = authenticateAdminDemo(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onLoginSuccess(result.session);
  };

  const handleFillDemo = () => {
    setEmail(DEMO_ADMIN_CREDENTIALS.email);
    setPassword(DEMO_ADMIN_CREDENTIALS.password);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="sticky top-0 z-40 bg-surface-container-low/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToCustomer}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Customer Store</span>
          </button>

          <span className="font-display text-lg font-bold text-on-surface whitespace-nowrap">
            CineBook
          </span>

          <span className="hidden sm:inline-block font-label text-xs font-semibold text-teal-seat whitespace-nowrap">
            Admin Access
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline-variant p-6 md:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-2 text-teal-seat font-label text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Theatre Operations Portal</span>
            </div>
            <h1 className="font-headline text-2xl font-bold text-on-surface">
              Admin Sign In
            </h1>
            <p className="font-body text-sm text-on-surface-variant">
              Sign in with administrator credentials to view box-office totals, seat occupancy, and the complete reservation ledger.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="font-label text-xs font-semibold text-on-surface-variant"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cinebook.com"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline text-sm focus:border-teal-seat"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="font-label text-xs font-semibold text-on-surface-variant"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-outline text-sm focus:border-teal-seat"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-error-container/70 border border-error/50 px-4 py-3 font-body text-xs text-on-error-container"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded bg-primary hover:bg-coral-bright text-on-primary font-label text-sm font-semibold transition-colors duration-150 cursor-pointer mt-1"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Sign In to Admin Dashboard</span>
            </button>
          </form>

          {/* College Demo Credentials Helper */}
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-on-surface">
                Demo Admin Credentials
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="font-label text-xs font-semibold text-teal-seat hover:text-on-secondary-container transition-colors duration-150 cursor-pointer py-0.5"
              >
                Auto-fill
              </button>
            </div>
            <p className="font-mono text-xs text-on-surface-variant">
              Email: {DEMO_ADMIN_CREDENTIALS.email}
            </p>
            <p className="font-mono text-xs text-on-surface-variant">
              Password: {DEMO_ADMIN_CREDENTIALS.password}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
