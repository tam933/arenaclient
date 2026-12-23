import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-react';
import { api } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

const DAYS = ['All', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TIMETABLE = [
  { day: 'Mon', time: '6:30 AM', title: 'Foundations Strength', category: 'Strength', coach: 'Marcus Vance', duration: '60 min' },
  { day: 'Mon', time: '9:00 AM', title: 'Athletic Conditioning', category: 'Conditioning', coach: 'Sienna Morales', duration: '55 min' },
  { day: 'Mon', time: '5:30 PM', title: 'Arena HIIT Burn', category: 'HIIT', coach: 'Sienna Morales', duration: '45 min' },
  { day: 'Tue', time: '8:00 AM', title: 'Mobility & Recovery Flow', category: 'Mobility', coach: 'Priya Nair', duration: '45 min' },
  { day: 'Tue', time: '7:00 PM', title: 'Strike & Condition', category: 'Combat', coach: 'Devon Cole', duration: '50 min' },
  { day: 'Wed', time: '6:30 AM', title: 'Foundations Strength', category: 'Strength', coach: 'Marcus Vance', duration: '60 min' },
  { day: 'Wed', time: '12:30 PM', title: 'Arena HIIT Burn', category: 'HIIT', coach: 'Sienna Morales', duration: '45 min' },
  { day: 'Thu', time: '8:00 AM', title: 'Mobility & Recovery Flow', category: 'Mobility', coach: 'Priya Nair', duration: '45 min' },
  { day: 'Thu', time: '7:00 PM', title: 'Strike & Condition', category: 'Combat', coach: 'Devon Cole', duration: '50 min' },
  { day: 'Fri', time: '6:00 PM', title: 'Foundations Strength', category: 'Strength', coach: 'Marcus Vance', duration: '60 min' },
  { day: 'Sat', time: '9:00 AM', title: 'Athletic Conditioning', category: 'Conditioning', coach: 'Sienna Morales', duration: '55 min' },
  { day: 'Sat', time: '7:00 PM', title: 'Strike & Condition', category: 'Combat', coach: 'Devon Cole', duration: '50 min' },
  { day: 'Sun', time: '8:00 AM', title: 'Mobility & Recovery Flow', category: 'Mobility', coach: 'Priya Nair', duration: '45 min' },
];

function mapCategoryToGoal(cat) {
  const c = String(cat || '').toLowerCase();
  if (c.includes('strength')) return 'Build Muscle & Strength';
  if (c.includes('hiit')) return 'Fat Loss & Conditioning';
  if (c.includes('combat')) return 'Combat & Boxing Skills';
  if (c.includes('mobility')) return 'Mobility & Recovery';
  if (c.includes('conditioning')) return 'Athletic Performance';
  return 'General Fitness';
}

function buildEnrollUrl(prog) {
  const params = new URLSearchParams();
  if (prog.coach) params.set('trainer', prog.coach);
  if (prog.title) params.set('program', prog.title);
  params.set('goal', mapCategoryToGoal(prog.category));
  return `/register-membership?${params.toString()}`;
}

export function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState('All');
  const [selectedDay, setSelectedDay] = useState('All');
  const [activeProgram, setActiveProgram] = useState(null);

  const loadPrograms = () => {
    setLoading(true);
    setError(false);
    api
      .get('/programs')
      .then((res) => {
        const list = res.data?.data || [];
        setPrograms(list);
        const requestedId = searchParams.get('program');
        if (requestedId) {
          const found = list.find(
            (p) => p.id === requestedId || p.slug === requestedId || p.title.toLowerCase() === requestedId.toLowerCase()
          );
          if (found) setActiveProgram(found);
        }
      })
      .catch(() => {
        setPrograms([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPrograms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeProgram) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProgram]);

  const closeModal = () => {
    setActiveProgram(null);
    if (searchParams.has('program')) {
      const next = new URLSearchParams(searchParams);
      next.delete('program');
      setSearchParams(next, { replace: true });
    }
  };

  const categories = useMemo(() => ['All', ...new Set(programs.map((p) => p.category))], [programs]);
  const filtered = useMemo(
    () => (category === 'All' ? programs : programs.filter((p) => p.category === category)),
    [programs, category]
  );
  const filteredSchedule = useMemo(
    () => (selectedDay === 'All' ? TIMETABLE : TIMETABLE.filter((s) => s.day === selectedDay)),
    [selectedDay]
  );

  return (
    <div className="bg-[#06070A] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="Services & Training Programs"
          title="Built For Every Engine & Goal"
          subtitle="Structured strength blocks, metabolic conditioning, technical combat rounds, recovery flows, and bespoke 1-on-1 coaching."
        />
        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                category === cat
                  ? 'bg-[#FF5420] text-white shadow-lg shadow-[#FF5420]/25'
                  : 'border border-white/[0.08] bg-[#10131A] text-[#B4BCC8] hover:border-white/25 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingState label="Loading training programs..." />
          ) : error ? (
            <EmptyState
              title="Could not load programs"
              description="Make sure the backend API is running on port 5000, then click retry."
              action={
                <button type="button" onClick={loadPrograms} className="btn-primary px-5 py-2.5 text-xs">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No programs match this filter"
              description="Try selecting a different category."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((prog) => (
                <article
                  key={prog.id}
                  onClick={() => setActiveProgram(prog)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProgram(prog);
                    }
                  }}
                  className="arena-card arena-card-hover group flex cursor-pointer flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <SafeImage
                      src={prog.image}
                      alt={prog.title}
                      loading="eager"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C0F15] via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-md bg-[#FF5420] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      {prog.category}
                    </span>
                    <span className="absolute right-4 top-4 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      {prog.intensity}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                      {prog.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#848E9E]">
                      {prog.description}
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-white/[0.08] py-3.5 text-xs text-[#C8CFD9]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#FF6B35]" />
                        {prog.duration}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Flame className="h-3.5 w-3.5 text-[#FF6B35]" />
                        {prog.calories}
                      </div>
                      <div className="col-span-2 flex items-center gap-1.5 truncate">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#FF6B35]" />
                        <span className="truncate">{prog.schedule}</span>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProgram(prog);
                        }}
                        className="text-xs font-bold uppercase tracking-wider text-[#F5F7FA] underline decoration-[#FF5420] decoration-2 underline-offset-4 transition hover:text-[#FF8252]"
                      >
                        Program Details
                      </button>
                      <Link
                        to={buildEnrollUrl(prog)}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:border-[#FF5420] hover:bg-[#FF5420]"
                      >
                        Join <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Weekly Class Timetable */}
      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            eyebrow="Weekly Timetable"
            title="Live Class Schedule"
            subtitle="Filter sessions by day and jump directly into program details or membership enrollment."
          />
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-[#0B0D12] p-1">
            {DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                  selectedDay === day
                    ? 'bg-[#FF5420] text-white'
                    : 'text-[#848E9E] hover:text-white'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="arena-card mt-8 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-[#848E9E]">
              <tr>
                <th className="px-5 py-3.5">Day</th>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Session</th>
                <th className="px-5 py-3.5">Coach</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredSchedule.map((slot, idx) => {
                const matchedProgram = programs.find(
                  (p) => p.title.toLowerCase() === slot.title.toLowerCase()
                );
                return (
                  <tr key={`${slot.day}-${slot.time}-${idx}`} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5 font-bold uppercase text-[#FF8252]">{slot.day}</td>
                    <td className="font-mono-num px-5 py-3.5 text-white">{slot.time}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{slot.title}</p>
                      <p className="text-[11px] uppercase tracking-wider text-[#6E7787]">{slot.category}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#C8CFD9]">{slot.coach}</td>
                    <td className="px-5 py-3.5 text-[#848E9E]">{slot.duration}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {matchedProgram && (
                          <button
                            type="button"
                            onClick={() => setActiveProgram(matchedProgram)}
                            className="btn-secondary px-3 py-1.5 text-[10px]"
                          >
                            Details
                          </button>
                        )}
                        <Link
                          to={buildEnrollUrl(matchedProgram || slot)}
                          className="btn-primary px-3 py-1.5 text-[10px]"
                        >
                          Reserve <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {activeProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="arena-card animate-fade-up max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/8]">
              <SafeImage src={activeProgram.image} alt={activeProgram.title} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0F15] via-[#0C0F15]/30 to-transparent" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close program details"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-[#FF5420]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-5 left-6">
                <span className="rounded bg-[#FF5420] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  {activeProgram.category} · {activeProgram.intensity}
                </span>
                <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-white">
                  {activeProgram.title}
                </h2>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="leading-relaxed text-[#C8CFD9]">{activeProgram.description}</p>
              <div className="mt-6 grid gap-3 rounded-xl border border-white/[0.08] bg-[#06070A]/70 p-4 text-sm sm:grid-cols-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848E9E]">Lead Coach</span>
                  <p className="mt-1 flex items-center gap-1.5 font-semibold text-white">
                    <UserCheck className="h-4 w-4 text-[#FF6B35]" />
                    {activeProgram.coach}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848E9E]">Duration</span>
                  <p className="mt-1 font-semibold text-white">{activeProgram.duration}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848E9E]">Output</span>
                  <p className="mt-1 font-semibold text-white">{activeProgram.calories}</p>
                </div>
              </div>
              <div className="mt-6">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF8252]">Schedule</h4>
                <p className="mt-1 text-sm text-white">{activeProgram.schedule}</p>
              </div>
              {activeProgram.highlights?.length > 0 && (
                <div className="mt-6">
                  <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF8252]">
                    What You Get
                  </h4>
                  <ul className="grid gap-2.5 sm:grid-cols-2">
                    {activeProgram.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-sm text-[#D6DCE6]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF6B35]" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={buildEnrollUrl(activeProgram)} className="btn-primary flex-1 px-5 py-3 text-xs">
                  Enroll With Membership <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={closeModal}
                  className="btn-secondary px-5 py-3 text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
