import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BadgeCheck,
  CreditCard,
  DollarSign,
  Dumbbell,
  Edit3,
  ExternalLink,
  Flame,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { AdminCrudModal } from '../components/admin/AdminCrudModal.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'memberships', label: 'Memberships', icon: BadgeCheck },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'programs', label: 'Programs', icon: Dumbbell },
  { id: 'plans', label: 'Plans', icon: CreditCard },
  { id: 'trainers', label: 'Trainers', icon: Shield },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'inquiries', label: 'Inquiries', icon: Mail },
];

const STATUS_BADGES = {
  Active: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20',
  Pending: 'bg-amber-500/15 text-amber-300 border border-amber-500/20',
  Paused: 'bg-sky-500/15 text-sky-300 border border-sky-500/20',
  Cancelled: 'bg-rose-500/15 text-rose-300 border border-rose-500/20',
  New: 'bg-[#FF5420]/15 text-[#FF8252] border border-[#FF5420]/25',
  Read: 'bg-sky-500/15 text-sky-300 border border-sky-500/20',
  Replied: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#0C0F16',
  borderColor: 'rgba(255,255,255,0.12)',
  borderRadius: '12px',
  fontSize: '12px',
  color: '#F5F7FA',
};

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [overview, setOverview] = useState(null);
  const [memberships, setMemberships] = useState([]);
  const [users, setUsers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [modal, setModal] = useState(null);
  const [formState, setFormState] = useState({});
  const [uploadFile, setUploadFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [emailStatus, setEmailStatus] = useState(null);
  const [testEmail, setTestEmail] = useState(user?.email || '');
  const [sendingTest, setSendingTest] = useState(false);

  useEffect(() => {
    if (user?.email && !testEmail) setTestEmail(user.email);
  }, [user?.email, testEmail]);

  useEffect(() => {
    if (!uploadFile) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile]);

  const loadAll = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const results = await Promise.allSettled([
          api.get('/admin/overview'),
          api.get('/memberships'),
          api.get('/admin/users'),
          api.get('/programs'),
          api.get('/plans'),
          api.get('/trainers'),
          api.get('/gallery'),
          api.get('/contact'),
          api.get('/admin/email/status'),
        ]);

        const [ov, mem, usr, prog, plan, tr, gal, msg, mail] = results;
        if (ov.status === 'fulfilled') setOverview(ov.value.data?.data || null);
        if (mem.status === 'fulfilled') setMemberships(mem.value.data?.data || []);
        if (usr.status === 'fulfilled') setUsers(usr.value.data?.data || []);
        if (prog.status === 'fulfilled') setPrograms(prog.value.data?.data || []);
        if (plan.status === 'fulfilled') setPlans(plan.value.data?.data || []);
        if (tr.status === 'fulfilled') setTrainers(tr.value.data?.data || []);
        if (gal.status === 'fulfilled') setGallery(gal.value.data?.data || []);
        if (msg.status === 'fulfilled') setInquiries(msg.value.data?.data || []);
        if (mail.status === 'fulfilled') setEmailStatus(mail.value.data?.data || null);

        const failedCount = results.filter((r) => r.status === 'rejected').length;
        if (failedCount > 0) {
          showToast(`${failedCount} dashboard panel(s) failed to refresh.`, 'error');
        } else if (isManual) {
          showToast('Dashboard data synced.', 'info');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSendTestEmail = async (e) => {
    e.preventDefault();
    setSendingTest(true);
    try {
      const { data } = await api.post('/admin/email/test', { email: testEmail || user?.email });
      showToast(data.message);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSendingTest(false);
    }
  };

  const openCreateModal = (type) => {
    setUploadFile(null);
    if (type === 'program') {
      setFormState({
        title: '',
        category: 'Strength',
        intensity: 'All Levels',
        duration: '50 min',
        schedule: 'Mon / Wed / Fri • 6:00 PM',
        coach: trainers[0]?.name || 'Marcus Vance',
        calories: '450–650 kcal',
        description: '',
        highlights: '',
        image: '/images/program-strength.jpg',
        featured: false,
      });
    } else if (type === 'plan') {
      setFormState({
        name: '',
        tagline: '',
        monthlyPrice: 79,
        quarterlyPrice: 215,
        annualPrice: 756,
        badge: '',
        featured: false,
        features: '',
        limits: {
          classesPerWeek: 'Unlimited',
          personalTraining: 'Add-on',
          guestPasses: '1 / month',
          recoveryAccess: 'Sauna',
        },
      });
    } else if (type === 'trainer') {
      setFormState({
        name: '',
        role: '',
        specialty: 'Strength',
        experience: '5 Years',
        rating: 4.9,
        clientsCount: 100,
        bio: '',
        certifications: 'NASM-CPT',
        schedule: 'Mon – Fri • 8:00 AM – 4:00 PM',
        instagram: '',
        image: '/images/trainer-male-1.jpg',
      });
    } else if (type === 'gallery') {
      setFormState({ title: '', category: 'Strength Floor', caption: '', image: '' });
    }
    setModal({ type, item: null });
  };

  const openEditModal = (type, item) => {
    setUploadFile(null);
    if (type === 'program') {
      setFormState({
        ...item,
        highlights: Array.isArray(item.highlights) ? item.highlights.join('\n') : '',
      });
    } else if (type === 'plan') {
      setFormState({
        ...item,
        features: Array.isArray(item.features) ? item.features.join('\n') : '',
        limits: {
          classesPerWeek: item.limits?.classesPerWeek || 'Unlimited',
          personalTraining: item.limits?.personalTraining || 'None',
          guestPasses: item.limits?.guestPasses || '0 / month',
          recoveryAccess: item.limits?.recoveryAccess || 'No',
        },
      });
    } else if (type === 'trainer') {
      setFormState({
        ...item,
        certifications: Array.isArray(item.certifications) ? item.certifications.join(', ') : '',
      });
    } else if (type === 'gallery') {
      setFormState({
        title: item.title || '',
        category: item.category || 'Strength Floor',
        caption: item.caption || '',
        image: item.image || '',
      });
    }
    setModal({ type, item });
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!modal) return;

    const { type, item } = modal;
    if (type === 'gallery' && !item && !uploadFile && !String(formState.image || '').trim()) {
      showToast('Please upload an image file or provide an image URL.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (type === 'program') {
        const payload = {
          title: formState.title,
          category: formState.category,
          intensity: formState.intensity,
          duration: formState.duration,
          schedule: formState.schedule,
          coach: formState.coach,
          calories: formState.calories,
          description: formState.description,
          highlights: formState.highlights,
          image: formState.image,
          featured: Boolean(formState.featured),
        };
        if (item) await api.put(`/programs/${item.id}`, payload);
        else await api.post('/programs', payload);
      } else if (type === 'plan') {
        const payload = {
          name: formState.name,
          tagline: formState.tagline,
          monthlyPrice: Number(formState.monthlyPrice),
          quarterlyPrice: Number(formState.quarterlyPrice),
          annualPrice: Number(formState.annualPrice),
          badge: formState.badge,
          featured: Boolean(formState.featured),
          features: formState.features,
          limits: formState.limits,
        };
        if (item) await api.put(`/plans/${item.id}`, payload);
        else await api.post('/plans', payload);
      } else if (type === 'trainer') {
        const payload = {
          name: formState.name,
          role: formState.role,
          specialty: formState.specialty,
          experience: formState.experience,
          rating: Number(formState.rating),
          clientsCount: Number(formState.clientsCount),
          bio: formState.bio,
          certifications: formState.certifications,
          schedule: formState.schedule,
          instagram: formState.instagram,
          image: formState.image,
        };
        if (item) await api.put(`/trainers/${item.id}`, payload);
        else await api.post('/trainers', payload);
      } else if (type === 'gallery') {
        const fd = new FormData();
        fd.append('title', formState.title || '');
        fd.append('category', formState.category || 'Community');
        fd.append('caption', formState.caption || '');
        if (uploadFile) fd.append('imageFile', uploadFile);
        else if (formState.image) fd.append('image', formState.image);
        if (item) {
          await api.put(`/gallery/${item.id}`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } else {
          await api.post('/gallery', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        }
      }
      showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} saved successfully.`);
      setModal(null);
      setUploadFile(null);
      await loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (endpoint, label) => {
    if (!window.confirm(`Delete this ${label}? This action cannot be undone.`)) return;
    try {
      await api.delete(endpoint);
      showToast(`${label} deleted.`);
      await loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMembershipStatus = async (id, patch) => {
    try {
      await api.patch(`/memberships/${id}`, patch);
      showToast('Membership updated.');
      await loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleUserRole = async (id, role) => {
    try {
      await api.patch(`/admin/users/${id}/role`, { role });
      showToast(`Role updated to ${role}.`);
      await loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      await api.patch(`/contact/${id}`, { status });
      showToast(`Inquiry marked as ${status}.`);
      await loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const filteredMemberships = memberships.filter((m) =>
    `${m.fullName} ${m.email} ${m.memberCode} ${m.planName}`.toLowerCase().includes(search.toLowerCase())
  );
  const openInquiriesCount = inquiries.filter((i) => i.status === 'New').length;

  return (
    <div className="flex min-h-screen bg-[#06070A] text-[#F5F7FA]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0A0C11] transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF7A45] to-[#E03C0D] text-white shadow-md shadow-[#FF5420]/25">
              <Flame className="h-4 w-4 fill-current" />
            </div>
            <span className="font-display text-xl font-extrabold uppercase tracking-wider text-white">
              Homie<span className="text-[#FF5420]">Admin</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="text-[#848E9E] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setSearch('');
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                tab === id
                  ? 'bg-gradient-to-r from-[#FF5420] to-[#e03c0d] text-white shadow-lg shadow-[#FF5420]/20'
                  : 'text-[#848E9E] hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {id === 'inquiries' && openInquiriesCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    tab === id ? 'bg-black/30 text-white' : 'bg-[#FF5420] text-white'
                  }`}
                >
                  {openInquiriesCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/[0.08] p-3">
          <Link to="/" className="btn-secondary w-full py-2 text-[11px]">
            <ExternalLink className="h-3.5 w-3.5" /> View Live Website
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/10 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="arena-glass sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg border border-white/10 p-2 text-white lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
              {NAV_ITEMS.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              className="btn-secondary px-3 py-1.5 text-[11px]"
              title="Refresh data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>
            <span className="hidden text-xs text-[#848E9E] sm:inline">
              Signed in as <strong className="text-white">{user?.name}</strong>
            </span>
            <span className="badge-ember px-3 py-1 text-[10px]">Admin</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          {loading ? (
            <LoadingState label="Syncing HomieArena control room..." />
          ) : (
            <>
              {tab === 'overview' && overview && (
                <div className="space-y-8">
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: 'Paid Revenue',
                        val: `$${Number(overview.stats.totalRevenue || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`,
                        sub: `${overview.stats.totalMemberships} total passes`,
                        icon: DollarSign,
                      },
                      {
                        label: 'Active Memberships',
                        val: overview.stats.activeMemberships,
                        sub: `${overview.stats.pendingMemberships} pending desk`,
                        icon: BadgeCheck,
                      },
                      {
                        label: 'Registered Accounts',
                        val: overview.stats.totalUsers,
                        sub: `${overview.stats.totalTrainers} active coaches`,
                        icon: Users,
                      },
                      {
                        label: 'New Inquiries',
                        val: overview.stats.openInquiries,
                        sub: `${overview.stats.totalPrograms} live programs`,
                        icon: Mail,
                      },
                    ].map(({ label, val, sub, icon: Icon }) => (
                      <div key={label} className="arena-card arena-card-hover rounded-2xl p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#848E9E]">
                            {label}
                          </span>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF5420]/25 bg-[#FF5420]/10 text-[#FF7A45]">
                            <Icon className="h-4 w-4" />
                          </div>
                        </div>
                        <p className="font-mono-num mt-3 font-display text-4xl font-extrabold text-white">
                          {val}
                        </p>
                        <p className="mt-1 text-xs text-[#6E7787]">{sub}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-6 xl:grid-cols-5">
                    <div className="arena-card min-w-0 rounded-2xl p-6 xl:col-span-3">
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        Monthly Revenue Trend
                      </h3>
                      <div className="mt-4 h-72 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={overview.revenueSeries}>
                            <defs>
                              <linearGradient id="voltGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FF5420" stopOpacity={0.45} />
                                <stop offset="95%" stopColor="#FF5420" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                            <XAxis dataKey="month" stroke="#848E9E" fontSize={12} />
                            <YAxis stroke="#848E9E" fontSize={12} />
                            <Tooltip contentStyle={TOOLTIP_STYLE} />
                            <Area
                              type="monotone"
                              dataKey="revenue"
                              stroke="#FF5420"
                              strokeWidth={2.5}
                              dot={{ r: 3, fill: '#FF5420', strokeWidth: 0 }}
                              activeDot={{ r: 5, fill: '#FF8252' }}
                              fill="url(#voltGrad)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="arena-card min-w-0 rounded-2xl p-6 xl:col-span-2">
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        Members by Plan
                      </h3>
                      <div className="mt-4 h-72 w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={overview.planBreakdown}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                            <XAxis
                              dataKey="name"
                              stroke="#848E9E"
                              fontSize={10}
                              interval={0}
                              tick={{ fill: '#9BA4B4', fontSize: 10 }}
                            />
                            <YAxis stroke="#848E9E" fontSize={12} allowDecimals={false} />
                            <Tooltip contentStyle={TOOLTIP_STYLE} />
                            <Bar dataKey="members" fill="#FF5420" radius={[8, 8, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Email / OTP Deliverability Card */}
                  <div className="arena-card rounded-2xl p-6">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-display text-xl font-bold uppercase text-white">
                            Email OTP Delivery (SMTP)
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              emailStatus?.configured
                                ? 'border-emerald-500/25 bg-emerald-500/15 text-emerald-300'
                                : 'border-amber-500/25 bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            {emailStatus?.configured ? 'Connected' : 'Setup Needed'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#848E9E]">
                          {emailStatus?.configured
                            ? `Sending as ${emailStatus.fromName} <${emailStatus.from}> via ${emailStatus.host}:${emailStatus.port}`
                            : 'Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in backend/.env to deliver real inbox OTPs.'}
                        </p>
                      </div>
                      <form
                        onSubmit={handleSendTestEmail}
                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                      >
                        <input
                          type="email"
                          required
                          value={testEmail}
                          onChange={(e) => setTestEmail(e.target.value)}
                          placeholder="recipient@gmail.com"
                          className="arena-input py-2 text-xs sm:w-56"
                        />
                        <button
                          type="submit"
                          disabled={sendingTest}
                          className="btn-primary shrink-0 px-4 py-2 text-[11px]"
                        >
                          {sendingTest ? 'Sending...' : 'Send Test Email'}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'memberships' && (
                <div className="space-y-5">
                  <div className="relative max-w-sm">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7787]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name, email, or code..."
                      className="arena-input py-2.5 pl-10"
                    />
                  </div>
                  {filteredMemberships.length === 0 ? (
                    <EmptyState
                      title="No matching memberships"
                      description={
                        search ? 'Try clearing or changing your search query.' : 'No membership registrations yet.'
                      }
                    />
                  ) : (
                    <div className="arena-card overflow-x-auto rounded-2xl">
                      <table className="w-full min-w-[820px] text-left text-sm">
                        <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#848E9E]">
                          <tr>
                            <th className="px-5 py-3.5">Member</th>
                            <th className="px-5 py-3.5">Code</th>
                            <th className="px-5 py-3.5">Plan</th>
                            <th className="px-5 py-3.5">Total</th>
                            <th className="px-5 py-3.5">Payment</th>
                            <th className="px-5 py-3.5">Status</th>
                            <th className="px-5 py-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                          {filteredMemberships.map((m) => (
                            <tr key={m.id} className="transition hover:bg-white/[0.025]">
                              <td className="px-5 py-3.5">
                                <p className="font-semibold text-white">{m.fullName}</p>
                                <p className="text-xs text-[#6E7787]">{m.email}</p>
                              </td>
                              <td className="font-mono-num px-5 py-3.5 text-xs text-[#FF8252]">
                                {m.memberCode}
                              </td>
                              <td className="px-5 py-3.5">
                                <p className="text-white">{m.planName}</p>
                                <p className="text-xs capitalize text-[#6E7787]">{m.billingCycle}</p>
                              </td>
                              <td className="font-mono-num px-5 py-3.5 font-semibold text-white">
                                ${Number(m.totalPrice).toFixed(2)}
                              </td>
                              <td className="px-5 py-3.5">
                                <select
                                  value={m.paymentStatus || 'paid'}
                                  onChange={(e) =>
                                    handleMembershipStatus(m.id, { paymentStatus: e.target.value })
                                  }
                                  className="rounded-lg border border-white/10 bg-[#06070A] px-2.5 py-1.5 text-xs font-semibold capitalize text-white"
                                >
                                  <option value="paid">paid</option>
                                  <option value="pending">pending</option>
                                  <option value="refunded">refunded</option>
                                </select>
                              </td>
                              <td className="px-5 py-3.5">
                                <select
                                  value={m.status}
                                  onChange={(e) =>
                                    handleMembershipStatus(m.id, { status: e.target.value })
                                  }
                                  className="rounded-lg border border-white/10 bg-[#06070A] px-2.5 py-1.5 text-xs font-semibold text-white"
                                >
                                  <option>Active</option>
                                  <option>Pending</option>
                                  <option>Paused</option>
                                  <option>Cancelled</option>
                                </select>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(`/memberships/${m.id}`, 'membership')}
                                  aria-label="Delete membership"
                                  className="rounded-lg p-2 text-[#848E9E] transition hover:bg-rose-500/15 hover:text-rose-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {tab === 'users' && (
                users.length === 0 ? (
                  <EmptyState title="No registered users" description="Users who sign up will appear here." />
                ) : (
                  <div className="arena-card overflow-x-auto rounded-2xl">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#848E9E]">
                        <tr>
                          <th className="px-5 py-3.5">Name</th>
                          <th className="px-5 py-3.5">Email</th>
                          <th className="px-5 py-3.5">Phone</th>
                          <th className="px-5 py-3.5">Role</th>
                          <th className="px-5 py-3.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {users.map((u) => (
                          <tr key={u.id} className="transition hover:bg-white/[0.025]">
                            <td className="px-5 py-3.5 font-semibold text-white">{u.name}</td>
                            <td className="px-5 py-3.5 text-[#C8CFD9]">{u.email}</td>
                            <td className="px-5 py-3.5 text-[#6E7787]">{u.phone || '—'}</td>
                            <td className="px-5 py-3.5">
                              <select
                                value={u.role}
                                disabled={u.id === user?.id}
                                onChange={(e) => handleUserRole(u.id, e.target.value)}
                                className="rounded-lg border border-white/10 bg-[#06070A] px-2.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                              >
                                <option value="member">member</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                type="button"
                                disabled={u.id === user?.id}
                                onClick={() => handleDelete(`/admin/users/${u.id}`, 'user')}
                                aria-label="Delete user"
                                className="rounded-lg p-2 text-[#848E9E] transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              {tab === 'programs' && (
                <div className="space-y-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openCreateModal('program')}
                      className="btn-primary px-4 py-2.5 text-xs"
                    >
                      <Plus className="h-4 w-4" /> Add Program
                    </button>
                  </div>
                  {programs.length === 0 ? (
                    <EmptyState title="No programs yet" description="Add your first training program." />
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {programs.map((p) => (
                        <div key={p.id} className="arena-card overflow-hidden rounded-2xl">
                          <SafeImage src={p.image} alt={p.title} className="aspect-[16/9] w-full object-cover" />
                          <div className="p-5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF8252]">
                                {p.category} · {p.intensity}
                              </span>
                              {p.featured && (
                                <span className="rounded bg-[#FF5420]/20 px-2 py-0.5 text-[9px] font-bold uppercase text-[#FF8252]">
                                  Featured
                                </span>
                              )}
                            </div>
                            <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                              {p.title}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs text-[#848E9E]">{p.description}</p>
                            <div className="mt-4 flex gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal('program', p)}
                                className="btn-secondary flex-1 py-2 text-[11px]"
                              >
                                <Edit3 className="h-3.5 w-3.5" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(`/programs/${p.id}`, 'program')}
                                aria-label="Delete program"
                                className="rounded-xl bg-rose-500/10 px-3 py-2 text-rose-400 transition hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'plans' && (
                <div className="space-y-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openCreateModal('plan')}
                      className="btn-primary px-4 py-2.5 text-xs"
                    >
                      <Plus className="h-4 w-4" /> Add Plan
                    </button>
                  </div>
                  {plans.length === 0 ? (
                    <EmptyState title="No membership plans yet" description="Create your first pricing tier." />
                  ) : (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                      {plans.map((plan) => (
                        <div
                          key={plan.id}
                          className={`flex flex-col justify-between rounded-2xl border p-5 ${
                            plan.featured
                              ? 'border-[#FF5420]/50 bg-gradient-to-b from-[#1f130f] to-[#0d1017]'
                              : 'arena-card'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-2xl font-bold uppercase text-white">
                                {plan.name}
                              </h3>
                              {plan.featured && (
                                <span className="rounded bg-[#FF5420] px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#848E9E]">{plan.tagline}</p>
                            <p className="font-mono-num mt-4 text-3xl font-bold text-white">
                              ${plan.monthlyPrice}
                              <span className="text-xs font-normal text-[#6E7787]">/mo</span>
                            </p>
                          </div>
                          <div className="mt-5 flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal('plan', plan)}
                              className="btn-secondary flex-1 py-2 text-[11px]"
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(`/plans/${plan.id}`, 'plan')}
                              aria-label="Delete plan"
                              className="rounded-xl bg-rose-500/10 px-3 py-2 text-rose-400 transition hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'trainers' && (
                <div className="space-y-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openCreateModal('trainer')}
                      className="btn-primary px-4 py-2.5 text-xs"
                    >
                      <Plus className="h-4 w-4" /> Add Trainer
                    </button>
                  </div>
                  {trainers.length === 0 ? (
                    <EmptyState title="No trainers yet" description="Add your first coach profile." />
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      {trainers.map((tr) => (
                        <div key={tr.id} className="arena-card overflow-hidden rounded-2xl">
                          <SafeImage
                            src={tr.image}
                            alt={tr.name}
                            className="aspect-[4/3] w-full object-cover object-top"
                          />
                          <div className="p-4">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF8252]">
                              {tr.specialty}
                            </span>
                            <h3 className="font-display text-2xl font-bold uppercase text-white">
                              {tr.name}
                            </h3>
                            <p className="text-xs text-[#848E9E]">{tr.role}</p>
                            <div className="mt-4 flex gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal('trainer', tr)}
                                className="btn-secondary flex-1 py-2 text-[11px]"
                              >
                                <Edit3 className="h-3.5 w-3.5" /> Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(`/trainers/${tr.id}`, 'trainer')}
                                aria-label="Delete trainer"
                                className="rounded-xl bg-rose-500/10 px-3 py-2 text-rose-400 transition hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'gallery' && (
                <div className="space-y-5">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => openCreateModal('gallery')}
                      className="btn-primary px-4 py-2.5 text-xs"
                    >
                      <Upload className="h-4 w-4" /> Upload / Add Photo
                    </button>
                  </div>
                  {gallery.length === 0 ? (
                    <EmptyState title="No gallery items yet" description="Upload a photo to populate the gallery." />
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {gallery.map((g) => (
                        <div key={g.id} className="arena-card overflow-hidden rounded-2xl">
                          <SafeImage src={g.image} alt={g.title} className="aspect-[4/3] w-full object-cover" />
                          <div className="flex items-center justify-between gap-2 p-4">
                            <div className="min-w-0 pr-2">
                              <p className="truncate font-semibold text-white">{g.title}</p>
                              <p className="text-[11px] uppercase tracking-wider text-[#FF8252]">
                                {g.category}
                              </p>
                            </div>
                            <div className="flex shrink-0 gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal('gallery', g)}
                                aria-label="Edit photo"
                                className="rounded-lg bg-white/[0.06] p-2 text-[#C8CFD9] transition hover:bg-white/[0.15] hover:text-white"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(`/gallery/${g.id}`, 'photo')}
                                aria-label="Delete photo"
                                className="rounded-lg bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'inquiries' && (
                inquiries.length === 0 ? (
                  <EmptyState title="Inbox is clear" description="New contact form messages will appear here." />
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((c) => (
                      <div key={c.id} className="arena-card rounded-2xl p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="font-bold text-white">{c.subject}</h3>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  STATUS_BADGES[c.status] || 'bg-white/10 text-white'
                                }`}
                              >
                                {c.status}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#848E9E]">
                              {c.name} · {c.email} {c.phone ? `· ${c.phone}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={c.status}
                              onChange={(e) => handleInquiryStatus(c.id, e.target.value)}
                              className="rounded-lg border border-white/10 bg-[#06070A] px-2.5 py-1.5 text-xs font-semibold text-white"
                            >
                              <option>New</option>
                              <option>Read</option>
                              <option>Replied</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDelete(`/contact/${c.id}`, 'inquiry')}
                              aria-label="Delete inquiry"
                              className="rounded-lg bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-3 rounded-xl border border-white/[0.06] bg-[#06070A]/80 p-4 text-sm text-[#D6DCE6]">
                          {c.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              )}
            </>
          )}
        </main>
      </div>

      {modal && (
        <AdminCrudModal
          title={`${modal.item ? 'Edit' : 'Add'} ${modal.type}`}
          onClose={() => {
            setModal(null);
            setUploadFile(null);
          }}
        >
          <form onSubmit={handleSaveModal} className="space-y-4">
            {modal.type === 'program' && (
              <>
                <input
                  required
                  placeholder="Program Title"
                  value={formState.title || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                  className="arena-input"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Category"
                    value={formState.category || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                    className="arena-input"
                  />
                  <select
                    value={formState.intensity || 'All Levels'}
                    onChange={(e) => setFormState((s) => ({ ...s, intensity: e.target.value }))}
                    className="arena-input"
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>All Levels</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Duration"
                    value={formState.duration || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, duration: e.target.value }))}
                    className="arena-input"
                  />
                  <input
                    placeholder="Calories"
                    value={formState.calories || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, calories: e.target.value }))}
                    className="arena-input"
                  />
                  <input
                    placeholder="Coach"
                    value={formState.coach || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, coach: e.target.value }))}
                    className="arena-input"
                  />
                </div>
                <input
                  placeholder="Schedule"
                  value={formState.schedule || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, schedule: e.target.value }))}
                  className="arena-input"
                />
                <input
                  required
                  placeholder="Image URL"
                  value={formState.image || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, image: e.target.value }))}
                  className="arena-input"
                />
                {formState.image && (
                  <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                    <SafeImage src={formState.image} alt="Program preview" className="aspect-[16/9] w-full object-cover" />
                  </div>
                )}
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  placeholder="Description (min 10 characters)"
                  value={formState.description || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, description: e.target.value }))}
                  className="arena-input"
                />
                <textarea
                  rows={2}
                  placeholder="Highlights (one per line)"
                  value={formState.highlights || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, highlights: e.target.value }))}
                  className="arena-input"
                />
                <label className="flex items-center gap-2 text-sm text-[#D6DCE6]">
                  <input
                    type="checkbox"
                    checked={Boolean(formState.featured)}
                    onChange={(e) => setFormState((s) => ({ ...s, featured: e.target.checked }))}
                    className="accent-[#FF5420]"
                  />
                  Feature on Home Page
                </label>
              </>
            )}

            {modal.type === 'plan' && (
              <>
                <input
                  required
                  placeholder="Plan Name"
                  value={formState.name || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  className="arena-input"
                />
                <input
                  placeholder="Tagline"
                  value={formState.tagline || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, tagline: e.target.value }))}
                  className="arena-input"
                />
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="arena-label">Monthly $</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formState.monthlyPrice ?? ''}
                      onChange={(e) => setFormState((s) => ({ ...s, monthlyPrice: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Quarterly $</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formState.quarterlyPrice ?? ''}
                      onChange={(e) => setFormState((s) => ({ ...s, quarterlyPrice: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Annual $</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formState.annualPrice ?? ''}
                      onChange={(e) => setFormState((s) => ({ ...s, annualPrice: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                </div>
                <input
                  placeholder="Badge (e.g. Most Popular)"
                  value={formState.badge || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, badge: e.target.value }))}
                  className="arena-input"
                />
                <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.08] bg-[#06070A]/60 p-3">
                  <div>
                    <label className="arena-label">Classes / Week</label>
                    <input
                      value={formState.limits?.classesPerWeek || ''}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          limits: { ...(s.limits || {}), classesPerWeek: e.target.value },
                        }))
                      }
                      className="arena-input py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Personal Training</label>
                    <input
                      value={formState.limits?.personalTraining || ''}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          limits: { ...(s.limits || {}), personalTraining: e.target.value },
                        }))
                      }
                      className="arena-input py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Guest Passes</label>
                    <input
                      value={formState.limits?.guestPasses || ''}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          limits: { ...(s.limits || {}), guestPasses: e.target.value },
                        }))
                      }
                      className="arena-input py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Recovery Suite</label>
                    <input
                      value={formState.limits?.recoveryAccess || ''}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          limits: { ...(s.limits || {}), recoveryAccess: e.target.value },
                        }))
                      }
                      className="arena-input py-2 text-xs"
                    />
                  </div>
                </div>
                <textarea
                  rows={3}
                  placeholder="Features (one per line)"
                  value={formState.features || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, features: e.target.value }))}
                  className="arena-input"
                />
                <label className="flex items-center gap-2 text-sm text-[#D6DCE6]">
                  <input
                    type="checkbox"
                    checked={Boolean(formState.featured)}
                    onChange={(e) => setFormState((s) => ({ ...s, featured: e.target.checked }))}
                    className="accent-[#FF5420]"
                  />
                  Highlight as Featured
                </label>
              </>
            )}

            {modal.type === 'trainer' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Name"
                    value={formState.name || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    className="arena-input"
                  />
                  <input
                    required
                    placeholder="Role"
                    value={formState.role || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, role: e.target.value }))}
                    className="arena-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Specialty"
                    value={formState.specialty || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, specialty: e.target.value }))}
                    className="arena-input"
                  />
                  <input
                    placeholder="Experience (e.g. 6 Years)"
                    value={formState.experience || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, experience: e.target.value }))}
                    className="arena-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="arena-label">Rating (1–5)</label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={formState.rating ?? 4.9}
                      onChange={(e) => setFormState((s) => ({ ...s, rating: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label className="arena-label">Athletes Coached</label>
                    <input
                      type="number"
                      min="0"
                      value={formState.clientsCount ?? 0}
                      onChange={(e) => setFormState((s) => ({ ...s, clientsCount: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Schedule"
                    value={formState.schedule || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, schedule: e.target.value }))}
                    className="arena-input"
                  />
                  <input
                    placeholder="Instagram (@handle)"
                    value={formState.instagram || ''}
                    onChange={(e) => setFormState((s) => ({ ...s, instagram: e.target.value }))}
                    className="arena-input"
                  />
                </div>
                <input
                  required
                  placeholder="Image URL"
                  value={formState.image || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, image: e.target.value }))}
                  className="arena-input"
                />
                {formState.image && (
                  <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                    <SafeImage src={formState.image} alt="Trainer preview" className="aspect-[16/9] w-full object-cover object-top" />
                  </div>
                )}
                <input
                  placeholder="Certifications (comma separated)"
                  value={formState.certifications || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, certifications: e.target.value }))}
                  className="arena-input"
                />
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  placeholder="Bio (min 10 characters)"
                  value={formState.bio || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, bio: e.target.value }))}
                  className="arena-input"
                />
              </>
            )}

            {modal.type === 'gallery' && (
              <>
                <input
                  required
                  placeholder="Photo Title"
                  value={formState.title || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, title: e.target.value }))}
                  className="arena-input"
                />
                <input
                  required
                  placeholder="Category"
                  value={formState.category || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, category: e.target.value }))}
                  className="arena-input"
                />
                <textarea
                  rows={2}
                  placeholder="Caption"
                  value={formState.caption || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, caption: e.target.value }))}
                  className="arena-input"
                />
                <div className="rounded-xl border border-dashed border-white/15 bg-[#06070A] p-4">
                  <label className="arena-label mb-2">Upload Local Image (JPEG/PNG/WebP, max 5MB)</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-[#C8CFD9] file:mr-3 file:rounded-lg file:border-0 file:bg-[#FF5420]/15 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#FF8252]"
                  />
                </div>
                <input
                  placeholder="Or paste Image URL"
                  value={formState.image || ''}
                  onChange={(e) => setFormState((s) => ({ ...s, image: e.target.value }))}
                  className="arena-input"
                />
                {(previewUrl || formState.image) && (
                  <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                    <SafeImage
                      src={previewUrl || formState.image}
                      alt="Preview"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setModal(null);
                  setUploadFile(null);
                }}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary px-5 py-2 text-xs">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </AdminCrudModal>
      )}
    </div>
  );
}
