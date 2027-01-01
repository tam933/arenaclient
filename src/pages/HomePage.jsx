import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  ChevronRight,
  Clock,
  Dumbbell,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { api } from '../api/client.js';
import {
  FALLBACK_GALLERY,
  FALLBACK_PLANS,
  FALLBACK_PROGRAMS,
  FALLBACK_STATS,
  FALLBACK_TRAINERS,
} from '../data/fallbackData.js';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

const HERO_IMG = '/images/hero-athletes.jpg';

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

  // Interactive BMI & Fitness Plan Finder
  const [unit, setUnit] = useState('metric');
  const [weight, setWeight] = useState('72');
  const [height, setHeight] = useState('175');
  const [goalId, setGoalId] = useState('strength');
  const [calcResult, setCalcResult] = useState(null);
  const [calcError, setCalcError] = useState('');

  const fetchHomeData = () => {
    setLoading(true);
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
        const safePrograms = progRes.data?.data?.length ? progRes.data.data : FALLBACK_PROGRAMS;
        const safePlans = fetchedPlans.length ? fetchedPlans : FALLBACK_PLANS;
        const safeTrainers = trRes.data?.data?.length ? trRes.data.data : FALLBACK_TRAINERS;
        const safeGallery = galRes.data?.data?.length ? galRes.data.data : FALLBACK_GALLERY;
        setPrograms(safePrograms.slice(0, 4));
        setAllPlans(safePlans);
        setPlans(safePlans.slice(0, 3));
        setTrainers(safeTrainers.slice(0, 4));
        setGallery(safeGallery.slice(0, 6));
        setLiveStats(statRes.data?.data || FALLBACK_STATS);
      })
      .catch(() => {
        setPrograms(FALLBACK_PROGRAMS.slice(0, 4));
        setAllPlans(FALLBACK_PLANS);
        setPlans(FALLBACK_PLANS.slice(0, 3));
        setTrainers(FALLBACK_TRAINERS.slice(0, 4));
        setGallery(FALLBACK_GALLERY.slice(0, 6));
        setLiveStats(FALLBACK_STATS);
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
    <div className="bg-[#000000] text-white">
      {/* Hero Section — Reference-Inspired Full-Bleed Dark Framing */}
      <section className="relative overflow-hidden bg-[#000000] pt-24 sm:pt-28">
        {/* Centered Top Headline, Subtitle & Dual CTA Buttons on Pure Black */}
        <div className="relative z-20 mx-auto w-full max-w-4xl px-4 pb-6 text-center sm:px-6 sm:pb-8">
          <div className="animate-fade-up">
            <h1 className="font-display mx-auto max-w-3xl text-3xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl md:text-[54px]">
              Transform Your Body.{' '}
              <span className="text-[#E50914]">Build Real Strength.</span>
            </h1>
            <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-[#E4E4E7] sm:text-base md:text-[17px]">
              Whether your goal is fat loss, muscle gain, strength, or confidence, our expert coaches and personalized programs help you achieve results that last.
            </p>

            {/* Dual High-Contrast CTAs: Solid White + Solid Crimson Red */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:mt-7 sm:gap-4">
              <a
                href="#success-stories"
                className="btn-white px-6 py-3 text-sm sm:px-7 sm:py-3.5"
              >
                View Success Stories
              </a>
              <Link
                to="/register-membership"
                className="btn-primary group px-6 py-3 text-sm sm:px-7 sm:py-3.5"
              >
                Start Your Transformation
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Full-Bleed Gym Photography with Seamless Top Fade + White Rounded Frame Overlay */}
        <div className="relative mx-auto -mt-4 w-full overflow-hidden sm:-mt-8">
          <div className="relative h-[320px] w-full sm:h-[440px] md:h-[520px] lg:h-[580px]">
            <SafeImage
              src={HERO_IMG}
              alt="HomieArena athletes performing dumbbell renegade rows in a modern sunlit dark gym"
              loading="eager"
              fetchPriority="high"
              fallbackSrc="/images/hero-gym.jpg"
              className="absolute inset-0 h-full w-full object-cover object-[center_44%] sm:object-[center_42%]"
            />

            {/* Smooth Pure-Black Top & Bottom Vignettes (leaves center bright & vibrant) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black via-black/70 to-transparent sm:h-36" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/55 to-transparent sm:h-32" />

            {/* Signature Thin White Rounded Border Frame enclosing BOTH athletes cleanly */}
            <div className="pointer-events-none absolute inset-x-4 bottom-6 top-[16%] z-10 mx-auto max-w-[1160px] sm:inset-x-8 sm:bottom-9 sm:top-[15%] lg:inset-x-12">
              <div className="h-full w-full rounded-[18px] border-[1.5px] border-white/85 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.85)] sm:rounded-[26px]" />
            </div>
          </div>
        </div>
      </section>

      {/* Compact Club Metrics Bar */}
      <section className="border-t border-white/[0.1] bg-[#000000] py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 text-center sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            [liveStats ? liveStats.totalPrograms : '6', 'Live Programs'],
            [liveStats ? liveStats.totalTrainers : '4', 'Certified Coaches'],
            [liveStats ? `${liveStats.totalClientsCoached}+` : '930+', 'Athletes Coached'],
            [liveStats && liveStats.avgTrainerRating ? `${liveStats.avgTrainerRating}/5` : '4.9/5', 'Coach Rating'],
          ].map(([val, label]) => (
            <div key={label} className="space-y-1">
              <p className="font-mono-num text-3xl font-extrabold text-white sm:text-4xl">
                {val}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Crimson Brand Ticker */}
      <div className="overflow-hidden border-y border-white/[0.1] bg-[#E50914] py-3.5 text-white">
        <div className="animate-marquee flex items-center gap-8 text-sm font-extrabold uppercase tracking-[0.22em] sm:text-base">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              {item}
              <span className="h-1.5 w-1.5 rotate-45 bg-white/80" />
            </span>
          ))}
        </div>
      </div>

      {/* Arena Difference */}
      <section className="bg-arena-grid relative border-b border-white/[0.08] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="The Arena Difference"
              title="More Than Weights. A Standard."
              subtitle="Every square foot of HomieArena is designed to eliminate friction between you and your strongest self."
            />
            <Link
              to="/about"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:text-[#FF5C64]"
            >
              Our Full Story <ArrowUpRight className="h-4 w-4 text-[#E50914]" />
            </Link>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map(({ icon: Icon, title, desc }, idx) => (
              <div key={title} className="arena-card arena-card-hover group rounded-2xl p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E50914]/30 bg-[#E50914]/12 text-[#FF5C64] transition duration-300 group-hover:bg-[#E50914] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono-num text-[11px] font-semibold text-[#52525B]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{desc}</p>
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
            <Link to="/services" className="btn-white shrink-0 px-5 py-2.5 text-xs">
              All Programs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {loading && programs.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="arena-card min-h-[320px] animate-pulse rounded-2xl bg-[#111111]"
                  />
                ))
              : programs.map((prog) => (
                  <Link
                    key={prog.id}
                    to={`/services?program=${encodeURIComponent(prog.id)}`}
                    className="arena-card arena-card-hover group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-2xl"
                  >
                    <SafeImage
                      src={prog.image}
                      alt={prog.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                    <div className="relative z-10 p-6 sm:p-8">
                      <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
                        <span className="rounded-md bg-[#E50914] px-2.5 py-1 text-white shadow-sm">
                          {prog.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-black/70 px-2.5 py-1 text-[#E4E4E7] backdrop-blur-sm">
                          <Clock className="h-3 w-3 text-[#FF5C64]" /> {prog.duration}
                        </span>
                        <span className="rounded-md border border-white/20 bg-black/70 px-2.5 py-1 text-[#E4E4E7] backdrop-blur-sm">
                          {prog.intensity}
                        </span>
                      </div>
                      <h3 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
                        {prog.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 max-w-lg text-sm text-[#D4D4D8]">
                        {prog.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF5C64] transition group-hover:text-white">
                        View Schedule &amp; Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* Interactive BMI & Plan Finder */}
      <section className="border-t border-white/[0.08] bg-[#080808] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-5 lg:items-center">
            <div className="lg:col-span-2">
              <SectionHeader
                eyebrow="Fitness Assessment"
                title="Find Your Ideal Arena Blueprint"
                subtitle="Enter your metrics and goal to get an instant BMI check, daily calorie & protein estimate, and matched training plan."
              />
              <div className="mt-6 inline-flex rounded-xl border border-white/[0.12] bg-[#000000] p-1">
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
                      unit === id ? 'bg-[#E50914] text-white' : 'text-[#A1A1AA] hover:text-white'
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

                <button type="submit" className="btn-primary w-full py-3.5 text-xs sm:text-sm">
                  <Calculator className="h-4 w-4" /> Calculate My Blueprint
                </button>
              </form>

              {calcResult && (
                <div className="animate-fade-up mt-6 rounded-2xl border border-[#E50914]/35 bg-black/85 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#FF5C64]">
                        <Activity className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#A1A1AA]">Your BMI Result</p>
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
                    <div className="rounded-xl bg-white/[0.04] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">Daily Target</p>
                      <p className="font-mono-num mt-0.5 text-lg font-bold text-white">
                        {calcResult.targetCalories} kcal
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">Protein Goal</p>
                      <p className="font-mono-num mt-0.5 text-lg font-bold text-white">
                        {calcResult.proteinGrams} g / day
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/[0.04] p-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#A1A1AA]">Best Match</p>
                      <p className="mt-0.5 truncate font-bold text-[#FF5C64]">
                        {calcResult.programTitle}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#A1A1AA]">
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
      <section className="relative overflow-hidden border-y border-white/[0.08] bg-[#0B0B0B] py-24">
        <div className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-80 opacity-80" />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Membership Plans"
              title="Simple Tiers. Zero Hidden Fees."
              subtitle="Pause or cancel anytime. Save up to 20% with annual billing or apply promo code HOMIE10 at checkout."
            />
            <div className="inline-flex flex-wrap rounded-xl border border-white/[0.12] bg-[#000000] p-1">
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
                      ? 'bg-[#E50914] text-white shadow-lg shadow-[#E50914]/30'
                      : 'text-[#A1A1AA] hover:text-white'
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
                    className="arena-card h-[420px] animate-pulse rounded-2xl bg-[#111111]"
                  />
                ))
              : plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`relative flex flex-col justify-between rounded-2xl border p-7 transition duration-300 ${
                      plan.featured
                        ? 'border-white/50 bg-gradient-to-b from-[#1C0A0D] via-[#101010] to-[#080808] shadow-[0_24px_60px_-20px_rgba(229,9,20,0.32)] ring-1 ring-[#E50914]/35'
                        : 'arena-card hover:border-white/30'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-3xl font-extrabold leading-tight text-white">
                          {plan.name}
                        </h3>
                        {plan.badge && (
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                              plan.featured
                                ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/30'
                                : 'border border-white/15 bg-white/[0.06] text-[#E4E4E7]'
                            }`}
                          >
                            {plan.featured && <Sparkles className="h-3 w-3" />}
                            {plan.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-[#A1A1AA]">{plan.tagline}</p>
                      <div className="mt-6 flex items-baseline gap-1.5">
                        <span className="font-mono-num font-display text-5xl font-extrabold text-white">
                          ${getPriceDisplay(plan)}
                        </span>
                        <span className="text-sm font-medium text-[#A1A1AA]">/ month</span>
                      </div>
                      <ul className="mt-6 space-y-3 border-t border-white/[0.1] pt-6 text-sm text-[#D4D4D8]">
                        {(plan.features || []).slice(0, 5).map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E50914]/15 text-[#FF5C64]">
                              <Check className="h-3 w-3" />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link
                      to={`/register-membership?plan=${plan.id}&cycle=${billing}`}
                      className={`mt-8 w-full py-3.5 text-sm ${
                        plan.featured ? 'btn-primary' : 'btn-white'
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
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white underline decoration-[#E50914] decoration-2 underline-offset-4 transition hover:text-[#FF5C64]"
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
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:text-[#FF5C64]"
            >
              Full Trainer Profiles <ArrowUpRight className="h-4 w-4 text-[#E50914]" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading && trainers.length === 0
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="arena-card aspect-[3/4] animate-pulse rounded-2xl bg-[#111111]"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0C0C] via-transparent to-transparent" />
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                        <Star className="h-3 w-3 fill-[#E50914] text-[#E50914]" /> {tr.rating}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF5C64]">
                        {tr.specialty}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white">
                        {tr.name}
                      </h3>
                      <p className="text-sm text-[#A1A1AA]">{tr.role}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="border-t border-white/[0.08] bg-[#0B0B0B] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader
              eyebrow="Inside The Arena"
              title="Energy Captured Daily"
              subtitle="Click any photo to open the full-screen Arena Gallery lightbox."
            />
            <Link to="/gallery" className="btn-white shrink-0 px-5 py-2.5 text-xs">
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
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5C64]">
                    {item.category}
                  </span>
                  <span className="font-display text-xl font-bold text-white">
                    {item.title}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Success Stories / Testimonials */}
      <section id="success-stories" className="scroll-mt-20 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Success Stories"
            title="Real People. Real Results."
            subtitle="See what consistent coaching, structured blocks, and a high-standard floor unlock."
            align="center"
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="arena-card arena-card-hover flex flex-col justify-between rounded-2xl p-7"
              >
                <div>
                  <div className="mb-4 flex gap-1 text-[#E50914]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#F4F4F5]">“{t.quote}”</p>
                </div>
                <footer className="mt-6 border-t border-white/[0.1] pt-4">
                  <p className="font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-[#A1A1AA]">{t.meta}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA — Framed Bold Red & Black */}
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-white/25 bg-gradient-to-br from-[#E50914] via-[#A8060E] to-[#0A0203] px-6 py-16 text-center shadow-[0_32px_80px_-28px_rgba(229,9,20,0.45)] sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-black/50 blur-3xl" />
          <div className="relative z-10">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-black/25 backdrop-blur-sm">
              <Trophy className="h-7 w-7 text-white" />
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] text-white sm:text-6xl">
              Claim Your First Month With 10% Off
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-white/90">
              Register online in under two minutes, unlock your instant digital Arena Pass, and apply code{' '}
              <span className="font-mono-num rounded-md border border-white/30 bg-black/35 px-2.5 py-0.5 font-bold text-white">
                HOMIE10
              </span>
              .
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3.5">
              <Link to="/contact" className="btn-white px-7 py-3.5 text-sm">
                Book a Free Trial
              </Link>
              <Link
                to="/register-membership"
                className="inline-flex items-center gap-2 rounded-[10px] border border-white/30 bg-black px-7 py-3.5 text-sm font-bold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-neutral-900"
              >
                Start Your Transformation <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
