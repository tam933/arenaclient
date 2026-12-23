import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Clock, Flame, UserCheck, X } from 'lucide-react';
import { api } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

export function ServicesPage() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [activeProgram, setActiveProgram] = useState(null);

  useEffect(() => {
    api
      .get('/programs')
      .then((res) => setPrograms(res.data?.data || []))
      .catch(() => setPrograms([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!activeProgram) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveProgram(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeProgram]);

  const categories = useMemo(() => ['All', ...new Set(programs.map((p) => p.category))], [programs]);
  const filtered = useMemo(
    () => (category === 'All' ? programs : programs.filter((p) => p.category === category)),
    [programs, category]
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
                  className="arena-card arena-card-hover group flex flex-col overflow-hidden rounded-2xl"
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
                        onClick={() => setActiveProgram(prog)}
                        className="text-xs font-bold uppercase tracking-wider text-[#F5F7FA] underline decoration-[#FF5420] decoration-2 underline-offset-4 transition hover:text-[#FF8252]"
                      >
                        Program Details
                      </button>
                      <Link
                        to="/register-membership"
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

      {activeProgram && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setActiveProgram(null)}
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
                onClick={() => setActiveProgram(null)}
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
                <Link to="/register-membership" className="btn-primary flex-1 px-5 py-3 text-xs">
                  Enroll With Membership <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveProgram(null)}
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
