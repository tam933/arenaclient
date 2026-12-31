import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Flame,
  Info,
  Printer,
  RefreshCw,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { FALLBACK_PLANS, FALLBACK_TRAINERS } from '../data/fallbackData.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const GOALS = [
  'Build Muscle & Strength',
  'Fat Loss & Conditioning',
  'Athletic Performance',
  'Combat & Boxing Skills',
  'Mobility & Recovery',
  'General Fitness',
];

const QUICK_PROMOS = ['HOMIE10', 'ARENA15', 'FOUNDER20'];

export function RegisterMembershipPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const requestedProgram = searchParams.get('program') || '';
  const requestedGoal = searchParams.get('goal') || '';

  const [form, setForm] = useState({
    planId: searchParams.get('plan') || '',
    billingCycle: ['monthly', 'quarterly', 'annual'].includes(searchParams.get('cycle'))
      ? searchParams.get('cycle')
      : 'monthly',
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    fitnessGoal: GOALS.includes(requestedGoal) ? requestedGoal : 'Build Muscle & Strength',
    preferredTrainer: searchParams.get('trainer') || 'Any Available Coach',
    startDate: new Date().toISOString().slice(0, 10),
    emergencyContact: '',
    medicalNotes: '',
    paymentMethod: 'card',
  });

  useEffect(() => {
    if (user) {
      setForm((p) => ({
        ...p,
        fullName: p.fullName || user.name || '',
        email: p.email || user.email || '',
        phone: p.phone || user.phone || '',
      }));
    }
  }, [user]);

  const loadRegistrationData = () => {
    setLoading(true);
    setLoadError(false);
    Promise.all([api.get('/plans'), api.get('/trainers')])
      .then(([pRes, tRes]) => {
        const fetchedPlans = [...(pRes.data?.data || [])].sort(
          (a, b) => Number(a.monthlyPrice || 0) - Number(b.monthlyPrice || 0)
        );
        const safePlans = fetchedPlans.length ? fetchedPlans : FALLBACK_PLANS;
        const safeTrainers = tRes.data?.data?.length ? tRes.data.data : FALLBACK_TRAINERS;
        setPlans(safePlans);
        setTrainers(safeTrainers);
        setForm((prev) => ({
          ...prev,
          planId: safePlans.some((p) => p.id === prev.planId)
            ? prev.planId
            : safePlans.find((p) => p.featured)?.id || safePlans[0]?.id || '',
        }));
      })
      .catch(() => {
        setPlans(FALLBACK_PLANS);
        setTrainers(FALLBACK_TRAINERS);
        setForm((prev) => ({
          ...prev,
          planId: FALLBACK_PLANS.some((p) => p.id === prev.planId)
            ? prev.planId
            : FALLBACK_PLANS.find((p) => p.featured)?.id || FALLBACK_PLANS[0]?.id || '',
        }));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRegistrationData();
  }, []);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === form.planId) || plans[0],
    [plans, form.planId]
  );

  const basePrice = useMemo(() => {
    if (!selectedPlan) return 0;
    return form.billingCycle === 'annual'
      ? Number(selectedPlan.annualPrice || 0)
      : form.billingCycle === 'quarterly'
      ? Number(selectedPlan.quarterlyPrice || 0)
      : Number(selectedPlan.monthlyPrice || 0);
  }, [selectedPlan, form.billingCycle]);

  const discount = appliedPromo
    ? Number(((basePrice * appliedPromo.discountPercent) / 100).toFixed(2))
    : 0;
  const finalTotal = Number((basePrice - discount).toFixed(2));

  const applyPromoCode = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return;
    if (appliedPromo && appliedPromo.code === code) {
      showToast(`${code} is already applied.`, 'info');
      return;
    }
    setPromoInput(code);
    setCheckingPromo(true);
    try {
      const { data } = await api.post('/memberships/promo', { code });
      setAppliedPromo({ code: data.code, discountPercent: data.discountPercent });
      showToast(data.message);
    } catch (err) {
      setAppliedPromo(null);
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCheckingPromo(false);
    }
  };

  const validateStep2 = () => {
    if (form.fullName.trim().length < 2) {
      showToast('Please enter your full name (at least 2 characters).', 'error');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      showToast('Please enter a valid email address.', 'error');
      return false;
    }
    if (form.phone.trim().length < 6) {
      showToast('Please enter a valid phone number (at least 6 digits).', 'error');
      return false;
    }
    if (!form.startDate) {
      showToast('Please select a preferred start date.', 'error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Guard against accidental Enter press on Step 1 or Step 2
    if (step === 1) {
      if (!selectedPlan) {
        showToast('Please select a membership plan.', 'error');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (validateStep2()) setStep(3);
      return;
    }

    if (!validateStep2() || !selectedPlan) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/memberships/register', {
        ...form,
        planId: selectedPlan.id,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        promoCode: appliedPromo?.code || '',
      });
      setConfirmed(data.data);
      showToast(data.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] pt-28">
        <LoadingState label="Preparing registration..." />
      </div>
    );
  }

  if (loadError || plans.length === 0) {
    return (
      <div className="min-h-screen bg-[#000000] px-4 pt-28 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <EmptyState
            title="Could not load membership plans"
            description="Unable to reach the backend API. Make sure the backend is running on port 5000, then click retry."
            action={
              <button type="button" onClick={loadRegistrationData} className="btn-primary px-5 py-2.5 text-xs">
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="min-h-screen bg-[#000000] px-4 pb-24 pt-28 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E50914]/15 text-[#F22630]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Welcome To The Arena
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Show this digital pass at the front desk on your first day.
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#E50914]/45 bg-gradient-to-br from-[#1C0A0D] via-[#121212] to-[#080808] p-7 shadow-[0_28px_70px_-24px_rgba(229,9,20,0.35)] sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B45] to-[#B80710] text-white">
                  <Flame className="h-5 w-5 fill-current" />
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold uppercase leading-none text-white">
                    HomieArena Pass
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5C64]">
                    Official Member Access
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                  confirmed.status === 'Active'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {confirmed.status}
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Member Name</p>
                <p className="mt-0.5 text-lg font-bold text-white">{confirmed.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Member ID</p>
                <p className="font-mono-num mt-0.5 text-lg font-bold text-[#FF5C64]">
                  {confirmed.memberCode}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Tier</p>
                <p className="mt-0.5 font-semibold capitalize text-white">
                  {confirmed.planName} ({confirmed.billingCycle})
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Coach</p>
                <p className="mt-0.5 font-semibold text-white">{confirmed.preferredTrainer}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">Start Date</p>
                <p className="font-mono-num mt-0.5 font-semibold text-white">{confirmed.startDate}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#A1A1AA]">
                  {confirmed.paymentStatus === 'pending' ? 'Amount Due at Desk' : 'Total Paid'}
                </p>
                <p className="font-mono-num mt-0.5 text-lg font-bold text-white">
                  ${Number(confirmed.totalPrice).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="no-print mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.print()} className="btn-secondary px-5 py-2.5 text-xs">
              <Printer className="h-4 w-4" /> Print Pass
            </button>
            <Link to="/profile" className="btn-primary px-5 py-2.5 text-xs">
              My Account
            </Link>
            <Link to="/" className="btn-secondary px-5 py-2.5 text-xs">
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#000000] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="Membership Registration"
          title="Lock In Your Arena Spot"
          subtitle="Complete your 3-step registration below. Pricing and promo discounts are verified securely on our server."
        />

        <div className="mt-10 flex max-w-xl items-center gap-3">
          {[
            [1, 'Select Plan'],
            [2, 'Athlete Details'],
            [3, 'Review & Confirm'],
          ].map(([num, label]) => (
            <button
              key={num}
              type="button"
              onClick={() => {
                if (num < step) setStep(num);
              }}
              className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider transition ${
                step === num
                  ? 'border-[#E50914]/60 bg-[#E50914]/15 text-white'
                  : step > num
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                  : 'border-white/[0.08] bg-[#0B0B0B] text-[#71717A]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                  step === num
                    ? 'bg-[#E50914] text-white'
                    : step > num
                    ? 'bg-emerald-500 text-black'
                    : 'bg-white/10 text-[#A1A1AA]'
                }`}
              >
                {step > num ? <Check className="h-3 w-3" /> : num}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="arena-card rounded-2xl p-6 sm:p-8 lg:col-span-2">
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                    Choose Your Tier & Cycle
                  </h3>
                  <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#000000] p-1">
                    {['monthly', 'quarterly', 'annual'].map((cycle) => (
                      <button
                        key={cycle}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, billingCycle: cycle }))}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                          form.billingCycle === cycle
                            ? 'bg-[#E50914] text-white'
                            : 'text-[#A1A1AA] hover:text-white'
                        }`}
                      >
                        {cycle}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {plans.map((plan) => {
                    const active = form.planId === plan.id;
                    const price =
                      form.billingCycle === 'annual'
                        ? plan.annualPrice
                        : form.billingCycle === 'quarterly'
                        ? plan.quarterlyPrice
                        : plan.monthlyPrice;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, planId: plan.id }))}
                        className={`rounded-2xl border p-5 text-left transition ${
                          active
                            ? 'border-[#E50914] bg-[#E50914]/10 shadow-[0_0_0_1px_rgba(229,9,20,0.2)]'
                            : 'border-white/[0.08] bg-[#000000]/80 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-2xl font-bold uppercase text-white">
                            {plan.name}
                          </h4>
                          {plan.badge && (
                            <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[9px] font-bold uppercase text-[#FF5C64]">
                              {plan.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#A1A1AA]">{plan.tagline}</p>
                        <p className="font-mono-num mt-4 text-2xl font-bold text-white">
                          ${price}
                          <span className="text-xs font-normal text-[#A1A1AA]">
                            {' '}
                            / {form.billingCycle === 'annual' ? 'yr' : form.billingCycle === 'quarterly' ? 'qtr' : 'mo'}
                          </span>
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!selectedPlan}
                    onClick={() => setStep(2)}
                    className="btn-primary px-6 py-3 text-xs sm:text-sm"
                  >
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                  Athlete Profile
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-name" className="arena-label">Full Name *</label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      placeholder="Alex Carter"
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-email" className="arena-label">Email Address *</label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="alex@example.com"
                      className="arena-input"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-phone" className="arena-label">Phone Number *</label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+1 (555) 234-5678"
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-date" className="arena-label">Start Date *</label>
                    <input
                      id="reg-date"
                      type="date"
                      required
                      value={form.startDate}
                      onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                      className="arena-input"
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-goal" className="arena-label">Primary Goal</label>
                    <select
                      id="reg-goal"
                      value={form.fitnessGoal}
                      onChange={(e) => setForm((p) => ({ ...p, fitnessGoal: e.target.value }))}
                      className="arena-input"
                    >
                      {GOALS.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-trainer" className="arena-label">Preferred Coach</label>
                    <select
                      id="reg-trainer"
                      value={form.preferredTrainer}
                      onChange={(e) => setForm((p) => ({ ...p, preferredTrainer: e.target.value }))}
                      className="arena-input"
                    >
                      <option value="Any Available Coach">Any Available Coach</option>
                      {trainers.map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name} ({t.specialty})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary px-4 py-2.5 text-xs">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) setStep(3);
                    }}
                    className="btn-primary px-6 py-3 text-xs sm:text-sm"
                  >
                    Review &amp; Confirm <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                  Safety Info & Payment Method
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-em" className="arena-label">Emergency Contact</label>
                    <input
                      id="reg-em"
                      type="text"
                      value={form.emergencyContact}
                      onChange={(e) => setForm((p) => ({ ...p, emergencyContact: e.target.value }))}
                      placeholder="Name & Phone"
                      className="arena-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-med" className="arena-label">Medical Notes (Optional)</label>
                    <input
                      id="reg-med"
                      type="text"
                      value={form.medicalNotes}
                      onChange={(e) => setForm((p) => ({ ...p, medicalNotes: e.target.value }))}
                      placeholder="Injuries or considerations"
                      className="arena-input"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    ['card', 'Card (Instant)', 'Activates immediately'],
                    ['upi', 'UPI / Razorpay', 'Instant confirmation'],
                    ['pay_at_desk', 'Pay at Desk', 'Reserves as Pending'],
                  ].map(([id, label, sub]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, paymentMethod: id }))}
                      className={`rounded-xl border p-4 text-left transition ${
                        form.paymentMethod === id
                          ? 'border-[#E50914] bg-[#E50914]/10'
                          : 'border-white/[0.08] bg-[#000000] hover:border-white/25'
                      }`}
                    >
                      <CreditCard className="mb-2 h-4 w-4 text-[#F22630]" />
                      <p className="text-xs font-bold uppercase text-white">{label}</p>
                      <p className="mt-0.5 text-[11px] text-[#A1A1AA]">{sub}</p>
                    </button>
                  ))}
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#000000]/80 p-4 text-xs leading-relaxed text-[#D4D4D8]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5C64]" />
                  <span>
                    {form.paymentMethod === 'pay_at_desk' ? (
                      <>
                        <strong className="text-amber-300">Reserved as Pending:</strong> Your digital member code is created immediately, and you complete payment at the front desk on your first visit to switch status to <strong>Active</strong>.
                      </>
                    ) : form.paymentMethod === 'upi' ? (
                      <>
                        <strong className="text-emerald-300">Instant UPI Confirmation:</strong> Your membership activates immediately after confirming below and your digital pass becomes ready to scan at check-in.
                      </>
                    ) : (
                      <>
                        <strong className="text-emerald-300">Instant Card Activation:</strong> Your membership activates immediately as <strong>Active</strong> with server-verified pricing and an instant printable Arena Pass.
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <button type="button" onClick={() => setStep(2)} className="btn-secondary px-4 py-2.5 text-xs">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary px-7 py-3.5 text-xs sm:text-sm"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {submitting ? 'Activating...' : `Confirm · $${finalTotal.toFixed(2)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <aside className="arena-card h-fit rounded-2xl p-6 lg:sticky lg:top-24">
            <h3 className="font-display text-2xl font-extrabold uppercase text-white">
              Order Summary
            </h3>
            {selectedPlan && (
              <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Tier</span>
                  <span className="font-bold text-white">{selectedPlan.name}</span>
                </div>
                {requestedProgram && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A1A1AA]">Program</span>
                    <span className="truncate font-semibold text-[#FF5C64]">{requestedProgram}</span>
                  </div>
                )}
                {form.preferredTrainer && form.preferredTrainer !== 'Any Available Coach' && (
                  <div className="flex justify-between gap-2">
                    <span className="text-[#A1A1AA]">Coach</span>
                    <span className="truncate font-semibold text-white">{form.preferredTrainer}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Goal</span>
                  <span className="truncate pl-2 text-right text-white">{form.fitnessGoal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Billing</span>
                  <span className="capitalize text-white">{form.billingCycle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A1A1AA]">Start Date</span>
                  <span className="font-mono-num text-white">{form.startDate}</span>
                </div>

                <div className="border-t border-white/[0.08] pt-4">
                  <label className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">
                    <Tag className="h-3.5 w-3.5 text-[#F22630]" /> Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="HOMIE10"
                      className="arena-input font-mono-num py-2 text-xs uppercase"
                    />
                    <button
                      type="button"
                      disabled={
                        checkingPromo ||
                        !promoInput.trim() ||
                        (appliedPromo && appliedPromo.code === promoInput.trim().toUpperCase())
                      }
                      onClick={() => applyPromoCode(promoInput)}
                      className="btn-secondary shrink-0 px-3.5 py-2 text-[11px] disabled:opacity-50"
                    >
                      {checkingPromo
                        ? '...'
                        : appliedPromo && appliedPromo.code === promoInput.trim().toUpperCase()
                        ? 'Applied'
                        : 'Apply'}
                    </button>
                  </div>
                  {appliedPromo ? (
                    <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
                      <span>
                        <strong>{appliedPromo.code}</strong> ({appliedPromo.discountPercent}% off)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedPromo(null);
                          setPromoInput('');
                        }}
                        aria-label="Remove promo code"
                        className="text-emerald-300/80 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {QUICK_PROMOS.map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => applyPromoCode(code)}
                          className="font-mono-num rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] font-semibold text-[#A1A1AA] transition hover:border-[#E50914]/50 hover:text-[#FF5C64]"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-white/[0.08] pt-4">
                  <div className="flex justify-between text-[#C4C4CC]">
                    <span>Subtotal</span>
                    <span className="font-mono-num">${basePrice.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({appliedPromo.code})</span>
                      <span className="font-mono-num">-${discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-white/[0.08] pt-3">
                    <span className="font-bold text-white">Total Due</span>
                    <span className="font-mono-num font-display text-3xl font-extrabold text-gradient-ember">
                      ${finalTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
                <p className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Server-verified pricing.
                </p>
              </div>
            )}
          </aside>
        </form>
      </section>
    </div>
  );
}
