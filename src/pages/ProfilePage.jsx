import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Copy,
  Edit3,
  Flame,
  PauseCircle,
  PlayCircle,
  Printer,
  RefreshCw,
  Save,
  Shield,
  User,
  XCircle,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export function ProfilePage() {
  const { user, isAdmin, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' });
    }
  }, [user]);

  const loadMine = () => {
    setLoading(true);
    setError(false);
    api
      .get('/memberships/mine')
      .then((res) => setMemberships(res.data?.data || []))
      .catch(() => {
        setMemberships([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMine();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/auth/me', {
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
      });
      showToast(data.message || 'Profile updated.');
      setEditing(false);
      await refreshUser();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleMembershipAction = async (id, nextStatus) => {
    if (nextStatus === 'Cancelled' && !window.confirm('Cancel this membership pass?')) return;
    setUpdatingId(id);
    try {
      const { data } = await api.patch(`/memberships/mine/${id}`, { status: nextStatus });
      showToast(data.message);
      loadMine();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Copied member code ${code}`, 'info');
    } catch {
      showToast(code, 'info');
    }
  };

  return (
    <div className="bg-[#06070A] pb-24 pt-28">
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Profile Header Card */}
        <div className="arena-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF7A45] via-[#FF5420] to-[#C73409] text-2xl font-extrabold uppercase text-white shadow-lg shadow-[#FF5420]/25">
                {user?.name?.charAt(0) || <User />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-display text-3xl font-extrabold uppercase text-white">
                    {user?.name}
                  </h1>
                  <span className="badge-ember px-2.5 py-0.5 text-[9px]">
                    {isAdmin ? 'Admin' : 'Member'}
                  </span>
                </div>
                <p className="truncate text-sm text-[#848E9E]">{user?.email}</p>
                {user?.phone && <p className="text-xs text-[#646E7F]">{user.phone}</p>}
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {editing ? 'Cancel Edit' : 'Edit Profile'}
              </button>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#FF5420]/40 bg-[#FF5420]/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FF8252] transition hover:bg-[#FF5420]/20"
                >
                  <Shield className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
              <Link to="/register-membership" className="btn-primary px-4 py-2 text-xs">
                Add / Upgrade Plan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {editing && (
            <form
              onSubmit={handleSaveProfile}
              className="mt-6 grid gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-3"
            >
              <input
                type="text"
                required
                minLength={2}
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Full Name"
                className="arena-input py-2.5"
              />
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Phone Number"
                className="arena-input py-2.5"
              />
              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary px-5 py-2.5 text-xs"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold uppercase text-white">
            My Digital Passes
          </h2>
          {memberships.length > 0 && (
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print btn-secondary px-4 py-2 text-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Print Passes
            </button>
          )}
        </div>

        <div className="mt-5">
          {loading ? (
            <LoadingState label="Loading your passes..." />
          ) : error ? (
            <EmptyState
              title="Could not load your memberships"
              description="Make sure the backend API is running on port 5000, then click retry."
              action={
                <button type="button" onClick={loadMine} className="btn-primary px-5 py-2.5 text-xs">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              }
            />
          ) : memberships.length === 0 ? (
            <EmptyState
              title="No active memberships yet"
              description="Choose a HomieArena tier to unlock floor access, live classes, and your digital member code."
              action={
                <Link to="/plans" className="btn-primary px-5 py-2.5 text-xs">
                  Browse Plans
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {memberships.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#FF5420]/30 bg-gradient-to-br from-[#201410] via-[#12151e] to-[#0a0d12] p-6 shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                      <div className="flex items-center gap-2.5">
                        <Flame className="h-5 w-5 text-[#FF5420]" />
                        <span className="font-display text-2xl font-bold uppercase text-white">
                          {m.planName}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          m.status === 'Active'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : m.status === 'Paused'
                            ? 'bg-sky-500/15 text-sky-300'
                            : m.status === 'Cancelled'
                            ? 'bg-rose-500/15 text-rose-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[#848E9E]">Member Code</span>
                        <button
                          type="button"
                          onClick={() => copyCode(m.memberCode)}
                          className="font-mono-num mt-0.5 inline-flex items-center gap-1.5 font-bold text-[#FF8252] hover:text-white"
                          title="Copy member code"
                        >
                          {m.memberCode}
                          <Copy className="h-3 w-3 opacity-70" />
                        </button>
                      </div>
                      <div>
                        <span className="text-[#848E9E]">Billing</span>
                        <p className="mt-0.5 font-semibold capitalize text-white">
                          {m.billingCycle} (${Number(m.totalPrice).toFixed(2)})
                        </p>
                      </div>
                      <div>
                        <span className="text-[#848E9E]">Coach</span>
                        <p className="mt-0.5 font-semibold text-white">{m.preferredTrainer}</p>
                      </div>
                      <div>
                        <span className="text-[#848E9E]">Start Date</span>
                        <p className="font-mono-num mt-0.5 font-semibold text-white">{m.startDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Self-service membership controls */}
                  <div className="no-print mt-5 flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
                    {m.status === 'Active' && (
                      <button
                        type="button"
                        disabled={updatingId === m.id}
                        onClick={() => handleMembershipAction(m.id, 'Paused')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-50"
                      >
                        <PauseCircle className="h-3.5 w-3.5" />
                        Pause Pass
                      </button>
                    )}
                    {m.status === 'Paused' && (
                      <button
                        type="button"
                        disabled={updatingId === m.id}
                        onClick={() => handleMembershipAction(m.id, 'Active')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Resume Pass
                      </button>
                    )}
                    {m.status === 'Pending' && (
                      <span className="inline-flex items-center rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-[11px] font-semibold text-amber-200">
                        Pay at front desk to activate
                      </span>
                    )}
                    {m.status !== 'Cancelled' && (
                      <button
                        type="button"
                        disabled={updatingId === m.id}
                        onClick={() => handleMembershipAction(m.id, 'Cancelled')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
