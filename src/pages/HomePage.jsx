import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  Clock,
  Dumbbell,
  Flame,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { api, API_UNAVAILABLE_MESSAGE } from '../api/client.js';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

const HERO_IMG = '/images/hero-gym.jpg';

const TICKER_ITEMS = [
  'Strength Floor',
  '35m Indoor Turf',
  'HIIT Conditioning',
  'Strike & Boxing',
  'Cold Plunge & Sauna',
  'Private Coaching',
  'Open 5AM – 11PM',
  'Zero Ego Community',
];

const PILLARS = [
  {
    icon: Dumbbell,
    title: 'Competition-Grade Iron',
    desc: '12 calibrated power racks, Olympic barbells, urethane dumbbells up to 150 lbs, and deadlift platforms.',
  },
  {
    icon: Zap,
    title: 'Engineered Programming',
    desc: 'Progressive strength, metabolic HIIT, and mobility blocks authored by certified performance coaches.',
  },
  {
    icon: Users,
    title: 'Built-In Accountability',
    desc: 'Small-group focus where coaches track your PRs, sharpen your cues, and keep your momentum alive.',
  },
  {
    icon: ShieldCheck,
    title: 'Recovery That Matches',
    desc: 'Wood-lined mobility studio, infrared sauna, and dual cold plunge suite integrated across core tiers.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'I walked in intimidated by barbells. Six months later I pulled 1.5x bodyweight and found my favorite hour of every single day.',
    name: 'Jordan Rivera',
    meta: 'Arena Core Member · 14 Months',
  },
  {
    quote:
      'The coaches actually coach. No gimmicks, no overcrowded machines — just crisp lighting, spotless racks, and measurable progress.',
    name: 'Elena Park',
    meta: 'Pro Athlete Member · 9 Months',
  },
  {
    quote:
      'Strike & Condition with Devon rebuilt my engine and confidence. Easily the sharpest athletic community in the city.',
    name: 'Karan Mehta',
    meta: 'Elite Coaching · 11 Months',
  },
];

const GOAL_OPTIONS = [
  {
    id: 'strength',
    label: 'Build Muscle & Strength',
    programTitle: 'Foundations Strength',
    calorieDelta: 250,
    proteinPerKg: 2.0,
    recommendedPlanName: 'Arena Core',
  },
  {
    id: 'fat_loss',
    label: 'Fat Loss & Conditioning',
    programTitle: 'Arena HIIT Burn',
    calorieDelta: -400,
    proteinPerKg: 2.0,
    recommendedPlanName: 'Arena Core',
  },
  {
    id: 'combat',
    label: 'Combat & Boxing Skills',
    programTitle: 'Strike & Condition',
    calorieDelta: -150,
    proteinPerKg: 1.8,
    recommendedPlanName: 'Pro Athlete',
  },
  {
    id: 'mobility',
    label: 'Mobility & Recovery',
    programTitle: 'Mobility & Recovery Flow',
    calorieDelta: 0,
    proteinPerKg: 1.6,
    recommendedPlanName: 'Starter Pass',
  },
];

export function HomePage() {
  const [programs, setPrograms] = useState([]);
  const [plans, setPlans] = useState([]);
  const [allPlans, setAllPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [liveStats, setLiveStats] = useState(null);
  const [billing, setBilling] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  // Interactive BMI & Fitness Plan Finder
  const [unit, setUnit] = useState('metric');
  const [weight, setWeight] = useState('72');
  const [height, setHeight] = useState('175');
  const [goalId, setGoalId] = useState('strength');
  const [calcResult, setCalcResult] = useState(null);
  const [calcError, setCalcError] = useState('');

  const fetchHomeData = () => {
    setLoading(true);
    setApiError(false);
    Promise.all([
      api.get('/programs'),
      api.get('/plans'),
      api.get('/trainers'),
      api.get('/gallery'),
      api.get('/stats/public'),
    ])
      .then(([progRes, planRes, trRes, galRes, statRes]) => {
        const fetchedPlans = [...(planRes.data?.data || [])].sort(
          (a, b) => Number(a.monthlyPrice || 0) - Number(b.monthlyPrice || 0)
        );
        setPrograms((progRes.data?.data || []).slice(0, 4));
        setAllPlans(fetchedPlans);
        setPlans(fetchedPlans.slice(0, 3));
        setTrainers((trRes.data?.data || []).slice(0, 4));
        setGallery((galRes.data?.data || []).slice(0, 6));
        setLiveStats(statRes.data?.data || null);
      })
      .catch(() => {
        setApiError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  const getPriceDisplay = (plan) => {
    if (billing === 'annual') return Math.round(Number(plan.annualPrice || 0) / 12);
    if (billing === 'quarterly') return Math.round(Number(plan.quarterlyPrice || 0) / 3);
    return Number(plan.monthlyPrice || 0);
  };

  const handleCalculate = (e) => {
    e.preventDefault();
    const rawW = Number(weight);
    const rawH = Number(height);
    if (!Number.isFinite(rawW) || !Number.isFinite(rawH) || rawW <= 0 || rawH <= 0) {
      setCalcError('Please enter valid positive numbers for weight and height.');
      setCalcResult(null);
      return;
    }

    const weightKg = unit === 'metric' ? rawW : rawW * 0.453592;
    const heightCm = unit === 'metric' ? rawH : rawH * 2.54;
    if (heightCm < 100 || heightCm > 250 || weightKg < 25 || weightKg > 300) {
      setCalcError('Please enter realistic height and weight values.');
      setCalcResult(null);
      return;
    }

    setCalcError('');
    const heightM = heightCm / 100;
    const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

    let category = 'Healthy Range';
    let tone = 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10';
    if (bmi < 18.5) {
      category = 'Underweight';
      tone = 'text-sky-300 border-sky-500/30 bg-sky-500/10';
    } else if (bmi >= 25 && bmi < 30) {
      category = 'Overweight';
      tone = 'text-amber-300 border-amber-500/30 bg-amber-500/10';
    } else if (bmi >= 30) {
      category = 'High BMI';
      tone = 'text-rose-300 border-rose-500/30 bg-rose-500/10';
    }

    const goal = GOAL_OPTIONS.find((g) => g.id === goalId) || GOAL_OPTIONS[0];
    const maintenance = Math.round(weightKg * 31);
    const targetCalories = Math.max(1350, maintenance + goal.calorieDelta);
    const proteinGrams = Math.round(weightKg * goal.proteinPerKg);
    const matchedPlan =
      allPlans.find((p) => p.name.toLowerCase() === goal.recommendedPlanName.toLowerCase()) ||
      allPlans.find((p) => p.featured) ||
      allPlans[0];

    setCalcResult({
      bmi,
      category,
      tone,
      targetCalories,
      proteinGrams,
      goalLabel: goal.label,
      programTitle: goal.programTitle,
      plan: matchedPlan,
    });
  };

  return (
    <div className="bg-[#06070A]">
      {/* Hero Section */}
      <section className="relative flex min-h-[82vh] items-end overflow-hidden bg-[#06070A] pb-16 pt-28 sm:min-h-[92vh] sm:pb-24">
        <SafeImage
          src={HERO_IMG}
          alt="HomieArena strength and performance gym interior"
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070A] via-[#06070A]/60 to-[#06070A]/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06070A]/95 via-[#06070A]/50 to-transparent" />
        <div className="ambient-glow animate-pulse-glow pointer-events-none absolute inset-x-0 top-0 h-96" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-up max-w-3xl">
            <div className="badge-ember mb-6 px-4 py-1.5 text-[11px] backdrop-blur-md">
              <Flame className="h-3.5 w-3.5" /> Austin’s Premier Strength & Conditioning Club
            </div>
            <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.88] text-[#F5F7FA] sm:text-7xl md:text-8xl lg:text-[98px]">
              Train Hard.
              <br />
              Rise <span className="text-gradient-ember">Together.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#B4BCC8] sm:text-lg">
              A no-ego performance arena engineered with calibrated iron, sprint turf, technical combat rounds, and coaches committed to every milestone.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link to="/register-membership" className="btn-primary group px-7 py-3.5 text-xs sm:text-sm">
                Start Your Membership
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/services" className="btn-secondary px-7 py-3.5 text-xs sm:text-sm backdrop-blur-md">
                Explore Programs
              </Link>
            </div>
          </div>

          <div className="mt-14 grid max-w-4xl grid-cols-2 gap-6 border-t border-white/[0.12] pt-8 sm:grid-cols-4">
            {[
              [liveStats ? liveStats.totalPrograms : '6', 'Live Programs'],
              [liveStats ? liveStats.totalTrainers : '4', 'Certified Coaches'],
              [liveStats ? `${liveStats.totalClientsCoached}+` : '930+', 'Athletes Coached'],
              [liveStats && liveStats.avgTrainerRating ? `${liveStats.avgTrainerRating}/5` : '4.9/5', 'Coach Rating'],
            ].map(([val, label]) => (
              <div key={label} className="space-y-1">
                <p className="font-mono-num font-display text-3xl font-extrabold text-[#F5F7FA] sm:text-4xl">
                  {val}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#848E9E]">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Ticker */}
      <div className="overflow-hidden border-y border-white/[0.08] bg-gradient-to-r from-[#FF4D17] via-[#FF642B] to-[#FF4D17] py-3.5 text-[#06070A]">
        <div className="animate-marquee flex items-center gap-8 font-display text-lg font-extrabold uppercase tracking-[0.2em]">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              {item}
              <span className="h-1.5 w-1.5 rotate-45 bg-[#06070A]/80" />
            </span>
          ))}
        </div>
      </div>

      {/* API Offline Notice */}
      {apiError && (
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-5 text-sm text-amber-100">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-300" />
              <span>
                {import.meta.env.DEV ? (
                  <>
                    Unable to reach the HomieArena API server on port 5000. Make sure the backend is running (<code className="rounded bg-black/40 px-1.5 py-0.5 text-xs">cd backend &amp;&amp; npm start</code>).
                  </>
                ) : (
                  API_UNAVAILABLE_MESSAGE
                )}
              </span>
            </div>
            <button type="button" onClick={fetchHomeData} className="btn-secondary px-4 py-2 text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        </div>
      )}

      {/* Arena Difference */}
      <section className="bg-arena-grid relative border-b border-white/[0.06] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="The Arena Difference"
              title="More Than Weights. A Standard."
              subtitle="Every square foot of HomieArena is designed to eliminate friction between you and your strongest self."
            />
            <Link
              to="/about"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF8252] transition hover:text-white"
            >
              Our Full Story <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map(({ icon: Icon, title, desc }, idx) => (
              <div key={title} className="arena-card arena-card-hover group rounded-2xl p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF5420]/25 bg-[#FF5420]/10 text-[#FF7A45] transition duration-300 group-hover:bg-[#FF5420] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono-num text-[11px] font-semibold text-[#4B5465]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold uppercase text-[#F5F7FA]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#848E9E]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Programs */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Training Programs"
              title="Engineered For Real Output"
              subtitle="Pick your discipline or combine them — click any card to inspect schedule, coach, and highlights."
            />
            <Link to="/services" className="btn-secondary shrink-0 px-5 py-2.5 text-xs">
              All Programs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {loading && programs.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="arena-card min-h-[320px] animate-pulse rounded-2xl bg-[#10131A]"
                  />
                ))
              : programs.map((prog) => (
                  <Link
                    key={prog.id}
                    to={`/services?program=${encodeURIComponent(prog.id)}`}
                    className="arena-card arena-card-hover group relative flex min-h-[330px] flex-col justify-end overflow-hidden rounded-2xl"
                  >
                    <SafeImage
                      src={prog.image}
                      alt={prog.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06070A] via-[#06070A]/60 to-transparent" />
                    <div className="relative z-10 p-6 sm:p-8">
                      <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
                        <span className="rounded-md bg-[#FF5420] px-2.5 py-1 text-white shadow-sm">
                          {prog.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/60 px-2.5 py-1 text-[#DCE1E9] backdrop-blur-sm">
                          <Clock className="h-3 w-3 text-[#FF8252]" /> {prog.duration}
                        </span>
                        <span className="rounded-md border border-white/15 bg-black/60 px-2.5 py-1 text-[#DCE1E9] backdrop-blur-sm">
                          {prog.intensity}
                        </span>
                      </div>
                      <h3 className="font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
                        {prog.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 max-w-lg text-sm text-[#B4BCC8]">
                        {prog.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF8252] transition group-hover:text-white">
                        View Schedule &amp; Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* Interactive BMI & Plan Finder */}
      <section className="border-t border-white/[0.06] bg-[#090B10] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-5 lg:items-center">
            <div className="lg:col-span-2">
              <SectionHeader
                eyebrow="Fitness Assessment"
                title="Find Your Ideal Arena Blueprint"
                subtitle="Enter your metrics and goal to get an instant BMI check, daily calorie & protein estimate, and matched training plan."
              />
              <div className="mt-6 inline-flex rounded-xl border border-white/[0.08] bg-[#06070A] p-1">
                {[
                  ['metric', 'Metric (kg / cm)'],
                  ['imperial', 'Imperial (lb / in)'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setUnit(id);
                      setCalcResult(null);
                      setCalcError('');
                      if (id === 'metric') {
                        setWeight('72');
                        setHeight('175');
                      } else {
                        setWeight('160');
                        setHeight('69');
                      }
                    }}
                    className={`rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                      unit === id ? 'bg-[#FF5420] text-white' : 'text-[#848E9E] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="arena-card rounded-3xl p-6 sm:p-8 lg:col-span-3">
              <form onSubmit={handleCalculate} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="bmi-weight" className="arena-label">
                      Weight ({unit === 'metric' ? 'kg' : 'lb'})
                    </label>
                    <input
                      id="bmi-weight"
                      type="number"
                      min="1"
                      step="0.1"
                      required
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      className="arena-input font-mono-num"
                    />
                  </div>
                  <div>
                    <label htmlFor="bmi-height" className="arena-label">
                      Height ({unit === 'metric' ? 'cm' : 'in'})
                    </label>
                    <input
                      id="bmi-height"
                      type="number"
                      min="1"
                      step="0.1"
                      required
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="arena-input font-mono-num"
                    />
                  </div>
                  <div>
                    <label htmlFor="bmi-goal" className="arena-label">Primary Goal</label>
                    <select
                      id="bmi-goal"
                      value={goalId}
                      onChange={(e) => setGoalId(e.target.value)}
                      className="arena-input"
                    >
                      {GOAL_OPTIONS.map((g) => (
                        <option key={g.id} value={g.id}>{g.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {calcError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                    {calcError}
                  </p>
                )}

                <button type="submit" className="btn-primary w-full py-3 text-xs sm:text-sm">
                  <Calculator className="h-4 w-4" /> Calculate My Blueprint
                </button>
              </form>

              {calcResult && (
                <div className="animate-fade-up mt-6 rounded-2xl border border-[#FF5420]/30 bg-[#06070A]/80 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5420]/15 text-[#FF7A45]">
                        <Activity className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#848E9E]">Your BMI Result</p>
                        <p className="font-mono-num font-display text-3xl font-extrabold text-white">
                          {calcResult.bmi}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${calcResult.tone}`}>
                      {calcResult.category}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div className="rounded-xl bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Daily Target</p>
                      <p className="font-mono-num mt-0.5 text-lg font-bold text-white">
                        {calcResult.targetCalories} kcal
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Protein Goal</p>
                      <p className="font-mono-num mt-0.5 text-lg font-bold text-white">
                        {calcResult.proteinGrams} g / day
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Best Match</p>
                      <p className="mt-0.5 truncate font-bold text-[#FF8252]">
                        {calcResult.programTitle}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#848E9E]">
                      Recommended tier:{' '}
                      <strong className="text-white">
                        {calcResult.plan?.name || 'Arena Core'}
                      </strong>
                    </p>
                    <Link
                      to={`/register-membership?${new URLSearchParams({
                        ...(calcResult.plan?.id ? { plan: calcResult.plan.id } : {}),
                        goal: calcResult.goalLabel,
                        program: calcResult.programTitle,
                      }).toString()}`}
                      className="btn-primary px-5 py-2 text-xs"
                    >
                      Start Recommended Plan <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Membership Plans */}
      <section className="relative overflow-hidden border-y border-white/[0.08] bg-[#0B0D12] py-24">
        <div className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-80 opacity-75" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Membership Plans"
              title="Simple Tiers. Zero Hidden Fees."
              subtitle="Pause or cancel anytime. Save up to 20% with annual billing or apply promo code HOMIE10 at checkout."
            />
            <div className="inline-flex flex-wrap rounded-xl border border-white/[0.08] bg-[#06070A] p-1">
              {[
                ['monthly', 'Monthly'],
                ['quarterly', 'Quarterly -10%'],
                ['annual', 'Annual -20%'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBilling(id)}
                  className={`rounded-lg px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider transition sm:px-4 ${
                    billing === id
                      ? 'bg-[#FF5420] text-white shadow-lg shadow-[#FF5420]/30'
                      : 'text-[#848E9E] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {loading && plans.length === 0
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="arena-card h-[420px] animate-pulse rounded-2xl bg-[#10131A]"
                  />
                ))
              : plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col justify-between rounded-2xl border p-7 transition duration-300 ${
                      plan.featured
                        ? 'border-[#FF5420]/60 bg-gradient-to-b from-[#1e130f] via-[#12141c] to-[#0c0e14] shadow-[0_24px_60px_-20px_rgba(255,84,32,0.28)]'
                        : 'arena-card hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-3xl font-extrabold uppercase leading-tight text-white">
                          {plan.name}
                        </h3>
                        {plan.badge && (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              plan.featured
                                ? 'bg-[#FF5420] text-white shadow-md shadow-[#FF5420]/30'
                                : 'border border-white/10 bg-white/[0.06] text-[#D8DEE8]'
                            }`}
                          >
                            {plan.featured && <Sparkles className="h-3 w-3" />}
                            {plan.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-[#848E9E]">{plan.tagline}</p>
                      <div className="mt-6 flex items-baseline gap-1.5">
                        <span className="font-mono-num font-display text-5xl font-extrabold text-[#F5F7FA]">
                          ${getPriceDisplay(plan)}
                        </span>
                        <span className="text-sm font-medium text-[#848E9E]">/ month</span>
                      </div>
                      <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 text-sm text-[#C8CFD9]">
                        {(plan.features || []).slice(0, 5).map((feat) => (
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
                      to={`/register-membership?plan=${plan.id}&cycle=${billing}`}
                      className={`mt-8 w-full py-3.5 text-xs ${
                        plan.featured ? 'btn-primary' : 'btn-secondary'
                      }`}
                    >
                      Choose {plan.name} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/plans"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF8252] underline decoration-[#FF5420]/50 decoration-2 underline-offset-4 transition hover:text-white"
            >
              Compare All {allPlans.length || ''} Plans &amp; Features
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Coaching Roster */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Coaching Roster"
              title="Coached By The Best"
              subtitle="Click any coach to view their certifications, hours, and book 1-on-1 training."
            />
            <Link
              to="/trainers"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FF8252] transition hover:text-white"
            >
              Full Trainer Profiles <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading && trainers.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="arena-card aspect-[3/4] animate-pulse rounded-2xl bg-[#10131A]"
                  />
                ))
              : trainers.map((tr) => (
                  <Link
                    key={tr.id}
                    to={`/trainers?trainer=${encodeURIComponent(tr.id)}`}
                    className="arena-card arena-card-hover group overflow-hidden rounded-2xl"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden">
                      <SafeImage
                        src={tr.image}
                        alt={tr.name}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0F15] via-transparent to-transparent" />
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                        <Star className="h-3 w-3 fill-[#FF5420] text-[#FF5420]" /> {tr.rating}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8252]">
                        {tr.specialty}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                        {tr.name}
                      </h3>
                      <p className="text-sm text-[#848E9E]">{tr.role}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="border-t border-white/[0.06] bg-[#0B0D12] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Inside The Arena"
              title="Energy Captured Daily"
              subtitle="Click any photo to open the full-screen Arena Gallery lightbox."
            />
            <Link to="/gallery" className="btn-secondary shrink-0 px-5 py-2.5 text-xs">
              Open Full Gallery <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
            {gallery.map((item) => (
              <Link
                key={item.id}
                to={`/gallery?photo=${encodeURIComponent(item.id)}`}
                className="arena-card group relative aspect-[4/3] overflow-hidden rounded-2xl"
              >
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/15 to-transparent p-4 opacity-0 transition duration-300 group-hover:opacity-100">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF8252]">
                    {item.category}
                  </span>
                  <span className="font-display text-xl font-bold uppercase text-white">
                    {item.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Member Voices" title="Real People. Real Results." align="center" />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="arena-card arena-card-hover flex flex-col justify-between rounded-2xl p-7"
              >
                <div>
                  <div className="mb-4 flex gap-1 text-[#FF5420]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#E4E7EC]">“{t.quote}”</p>
                </div>
                <footer className="mt-6 border-t border-white/[0.08] pt-4">
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-[#848E9E]">{t.meta}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#FF5420]/35 bg-gradient-to-br from-[#FF5A24] via-[#c73309] to-[#140a07] px-6 py-16 text-center shadow-[0_32px_80px_-28px_rgba(255,84,32,0.5)] sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-black/40 blur-3xl" />
          <div className="relative z-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-black/20 backdrop-blur-sm">
              <Trophy className="h-7 w-7 text-white" />
            </div>
            <h2 className="font-display text-4xl font-extrabold uppercase leading-[0.94] text-white sm:text-6xl">
              Claim Your First Month With 10% Off
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/90">
              Register online in under two minutes, unlock your instant digital Arena Pass, and apply code{' '}
              <span className="font-mono-num rounded-md border border-white/25 bg-black/30 px-2.5 py-0.5 font-bold text-white">
                HOMIE10
              </span>
              .
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3.5">
              <Link
                to="/register-membership"
                className="inline-flex items-center gap-2 rounded-xl bg-[#06070A] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-black sm:text-sm"
              >
                Join HomieArena Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-sm"
              >
                Book a Free Tour
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
