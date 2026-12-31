import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { LoadingState } from '../ui/LoadingState.jsx';

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#000000]">
        <LoadingState label="Verifying secure session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#000000] px-4">
        <div className="arena-card max-w-md rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Sign In Required</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            {requireAdmin
              ? 'Please sign in with an administrator account to access the Admin Dashboard.'
              : 'Please sign in to view your HomieArena membership pass and account.'}
          </p>
          <Link
            to={`/login?next=${encodeURIComponent(location.pathname)}`}
            className="btn-primary mt-6 px-5 py-2.5 text-xs"
          >
            Go to Login <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#000000] px-4">
        <div className="arena-card max-w-md rounded-2xl border-rose-500/25 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-bold uppercase text-white">Admin Access Only</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Your account does not have administrator privileges.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-secondary px-4 py-2 text-xs">Back Home</Link>
            <Link to="/login?next=/admin" className="btn-primary px-4 py-2 text-xs">Switch Account</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
