import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

const FAQS = [
  {
    q: 'Can I pause or cancel my membership anytime?',
    a: 'Yes. Memberships can be paused for up to 60 days per year or cancelled before your next billing date with zero penalty fees.',
  },
  {
    q: 'Are group classes included in Arena Core and above?',
    a: 'Absolutely. Strength, HIIT, Strike & Condition, Athletic Conditioning, and Mobility Flow are all unlimited on Arena Core, Pro Athlete, and Elite Coaching.',
  },
  {
    q: 'Do you have promo codes for new members?',
    a: 'Use HOMIE10 during membership registration for 10% off your first billing cycle, ARENA15 for 15% off, or FOUNDER20 for 20% off.',
  },
  {
    q: 'Can I bring a friend to try HomieArena?',
    a: 'Arena Core members receive 2 free guest passes per month, Pro Athlete gets 4, and Elite Coaching includes unlimited weekend guest passes.',
  },
];

export function PlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cycle, setCycle] = useState('monthly');
  const [openFaq, setOpenFaq] = useState(0);

  const loadPlans = () => {
    setLoading(true);
    setError(false);
    api
      .get('/plans')
      .then((res) => {
        const sorted = [...(res.data?.data || [])].sort(
          (a, b) => Number(a.monthlyPrice || 0) - Number(b.monthlyPrice || 0)
        );
        setPlans(sorted);
      })
      .catch(() => {
        setPlans([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const cycleTotal = (plan) =>
    cycle === 'annual' ? plan.annualPrice : cycle === 'quarterly' ? plan.quarterlyPrice : plan.monthlyPrice;
  const perMonth = (plan) =>
    cycle === 'annual'
      ? Math.round(Number(plan.annualPrice || 0) / 12)
      : cycle === 'quarterly'
      ? Math.round(Number(plan.quarterlyPrice || 0) / 3)
      : Number(plan.monthlyPrice || 0);

  return (
    <div className="bg-[#06070A] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            as="h1"
            eyebrow="Membership Plans"
            title="Invest In Your Strongest Chapter"
            subtitle="Transparent pricing built around how you train. Upgrade, downgrade, or pause anytime."
          />
          <div className="inline-flex flex-wrap rounded-xl border border-white/[0.08] bg-[#0B0D12] p-1">
            {[
              ['monthly', 'Monthly'],
              ['quarterly', 'Quarterly (-10%)'],
              ['annual', 'Annual (-20%)'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCycle(id)}
                className={`rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition sm:px-4 sm:py-2.5 ${
                  cycle === id
                    ? 'bg-[#FF5420] text-white shadow-lg shadow-[#FF5420]/25'
                    : 'text-[#848E9E] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingState label="Loading membership tiers..." />
        ) : error ? (
          <div className="mt-10">
            <EmptyState
              title="Could not load membership plans"
              description="Make sure the backend API is running on port 5000, then click retry."
              action={
                <button type="button" onClick={loadPlans} className="btn-primary px-5 py-2.5 text-xs">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              }
            />
          </div>
        ) : (
          <>
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative flex flex-col justify-between rounded-2xl border p-6 transition duration-300 ${
                    plan.featured
                      ? 'border-[#FF5420]/65 bg-gradient-to-b from-[#20130f] via-[#12151e] to-[#0b0e14] shadow-[0_24px_60px_-20px_rgba(255,84,32,0.3)]'
                      : 'arena-card hover:border-white/20'
                  }`}
                >
                  <div>
                    <div className="mb-3 min-h-[24px]">
                      {plan.badge && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            plan.featured
                              ? 'bg-[#FF5420] text-white shadow-sm shadow-[#FF5420]/30'
                              : 'border border-white/10 bg-white/[0.06] text-[#DCE1E9]'
                          }`}
                        >
                          {plan.featured && <Sparkles className="h-3 w-3" />}
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-3xl font-extrabold uppercase leading-tight text-white">
                      {plan.name}
                    </h3>
                    <p className="mt-1.5 min-h-[40px] text-sm text-[#848E9E]">{plan.tagline}</p>
                    <div className="mt-6">
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono-num font-display text-5xl font-extrabold text-white">
                          ${perMonth(plan)}
                        </span>
                        <span className="text-sm text-[#848E9E]">/ mo</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6E7787]">
                        {cycle === 'monthly'
                          ? 'Billed monthly'
                          : cycle === 'quarterly'
                          ? `Billed $${cycleTotal(plan)} every 3 months`
                          : `Billed $${cycleTotal(plan)} annually`}
                      </p>
                    </div>
                    <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm text-[#C8CFD9]">
                      {(plan.features || []).map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FF5420]/15 text-[#FF7A45]">
                            <Check className="h-3 w-3" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to={`/register-membership?plan=${plan.id}&cycle=${cycle}`}
                    className={`mt-7 w-full py-3 text-xs ${plan.featured ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    Select {plan.name} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>

            {plans.length > 0 && (
              <div className="mt-20">
                <h3 className="font-display text-3xl font-extrabold uppercase text-white">
                  Compare Tier Limits
                </h3>
                <div className="arena-card mt-6 overflow-x-auto rounded-2xl">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#848E9E]">
                        <th className="px-6 py-4">Feature</th>
                        {plans.map((p) => (
                          <th key={p.id} className="px-6 py-4 font-bold text-white">
                            {p.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-[#C8CFD9]">
                      {[
                        ['Group Classes', 'classesPerWeek'],
                        ['Personal Training', 'personalTraining'],
                        ['Monthly Guest Passes', 'guestPasses'],
                        ['Recovery Suite', 'recoveryAccess'],
                      ].map(([label, key]) => (
                        <tr key={key} className="transition hover:bg-white/[0.025]">
                          <td className="px-6 py-4 font-medium text-white">{label}</td>
                          {plans.map((p) => (
                            <td key={p.id} className="px-6 py-4">
                              {p.limits?.[key] || '—'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#FF5420]/30 bg-gradient-to-r from-[#FF5420]/10 via-[#151110] to-[#0B0D12] p-6 sm:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF5420]/15 text-[#FF7A45]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold text-white">7-Day Arena Promise</h4>
              <p className="text-sm text-[#B4BCC8]">
                Try HomieArena for a full week — if it does not feel like home, we refund 100%.
              </p>
            </div>
          </div>
          <Link
            to={`/register-membership?${new URLSearchParams({
              ...(plans.find((p) => p.featured)?.id ? { plan: plans.find((p) => p.featured).id } : {}),
              cycle,
            }).toString()}`}
            className="btn-primary shrink-0 px-5 py-2.5 text-xs"
          >
            Claim Trial Week
          </Link>
        </div>

        <div className="mx-auto mt-20 max-w-3xl">
          <SectionHeader eyebrow="Questions" title="Membership FAQ" align="center" />
          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="arena-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-white transition hover:bg-white/[0.02]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#FF6B35] transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="border-t border-white/[0.06] px-5 py-4 text-sm leading-relaxed text-[#848E9E]">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
