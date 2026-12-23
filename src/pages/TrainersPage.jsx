import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, AtSign, Award, Calendar, RefreshCw, Star, Users, X } from 'lucide-react';
import { api } from '../api/client.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { LoadingState } from '../components/ui/LoadingState.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

function specialtyToGoal(spec) {
  const s = String(spec || '').toLowerCase();
  if (s.includes('strength')) return 'Build Muscle & Strength';
  if (s.includes('hiit')) return 'Fat Loss & Conditioning';
  if (s.includes('combat')) return 'Combat & Boxing Skills';
  if (s.includes('mobility')) return 'Mobility & Recovery';
  return 'General Fitness';
}

export function TrainersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [specialty, setSpecialty] = useState('All');
  const [selected, setSelected] = useState(null);

  const loadTrainers = () => {
    setLoading(true);
    setError(false);
    api
      .get('/trainers')
      .then((res) => {
        const list = res.data?.data || [];
        setTrainers(list);
        const requested = searchParams.get('trainer');
        if (requested) {
          const match = list.find(
            (t) => t.id === requested || t.name.toLowerCase() === requested.toLowerCase()
          );
          if (match) setSelected(match);
        }
      })
      .catch(() => {
        setTrainers([]);
        setError(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrainers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeModal = () => {
    setSelected(null);
    if (searchParams.has('trainer')) {
      const next = new URLSearchParams(searchParams);
      next.delete('trainer');
      setSearchParams(next, { replace: true });
    }
  };

  useEffect(() => {
    if (!selected) return;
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
  }, [selected]);

  const specialties = useMemo(() => ['All', ...new Set(trainers.map((t) => t.specialty))], [trainers]);
  const filtered = useMemo(
    () => (specialty === 'All' ? trainers : trainers.filter((t) => t.specialty === specialty)),
    [trainers, specialty]
  );

  return (
    <div className="bg-[#06070A] pb-24 pt-24">
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="Trainers Profile"
          title="Meet Your Performance Crew"
          subtitle="Real coaches with years on the platform, competitive backgrounds, and a knack for unlocking confidence."
        />
        <div className="mt-10 flex flex-wrap gap-2">
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => setSpecialty(spec)}
              className={`rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
                specialty === spec
                  ? 'bg-[#FF5420] text-white shadow-lg shadow-[#FF5420]/25'
                  : 'border border-white/[0.08] bg-[#10131A] text-[#B4BCC8] hover:border-white/25 hover:text-white'
              }`}
            >
              {spec}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {loading ? (
            <LoadingState label="Loading coaching roster..." />
          ) : error ? (
            <EmptyState
              title="Could not load trainers"
              description="Make sure the backend API is running on port 5000, then click retry."
              action={
                <button type="button" onClick={loadTrainers} className="btn-primary px-5 py-2.5 text-xs">
                  <RefreshCw className="h-4 w-4" /> Retry
                </button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState title="No trainers found" description="Try another specialty filter." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((tr) => (
                <article
                  key={tr.id}
                  onClick={() => setSelected(tr)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(tr);
                    }
                  }}
                  className="arena-card arena-card-hover group flex cursor-pointer flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <SafeImage
                      src={tr.image}
                      alt={tr.name}
                      loading="eager"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0C0F15] via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full bg-[#FF5420] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      {tr.specialty}
                    </span>
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-[#FF5420] text-[#FF5420]" />
                      {tr.rating}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-2xl font-extrabold uppercase text-white">
                      {tr.name}
                    </h3>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF8252]">
                      {tr.role}
                    </p>
                    <p className="mt-2.5 line-clamp-2 text-sm text-[#848E9E]">{tr.bio}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-[#C8CFD9]">
                      <span>{tr.experience} exp</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-[#FF6B35]" />
                        {tr.clientsCount}+ athletes
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="arena-card animate-fade-up grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border-white/15 shadow-2xl md:grid-cols-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[280px] md:col-span-2">
              <SafeImage src={selected.image} alt={selected.name} className="h-full w-full object-cover object-top" />
            </div>
            <div className="relative p-6 sm:p-8 md:col-span-3">
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close trainer profile"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white transition hover:bg-[#FF5420]"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="badge-ember px-2.5 py-1 text-[10px]">{selected.specialty}</span>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase text-white">
                {selected.name}
              </h2>
              <p className="text-sm font-medium text-[#848E9E]">{selected.role}</p>
              <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/[0.08] bg-[#06070A]/70 p-3.5 text-center">
                <div>
                  <p className="font-mono-num text-lg font-bold text-white">{selected.experience}</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Experience</p>
                </div>
                <div>
                  <p className="font-mono-num text-lg font-bold text-[#FF6B35]">{selected.rating}★</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Rating</p>
                </div>
                <div>
                  <p className="font-mono-num text-lg font-bold text-white">{selected.clientsCount}+</p>
                  <p className="text-[10px] uppercase tracking-wider text-[#848E9E]">Clients</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#C8CFD9]">{selected.bio}</p>
              {selected.certifications?.length > 0 && (
                <div className="mt-5">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF8252]">
                    <Award className="h-3.5 w-3.5" /> Certifications
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selected.certifications.map((cert) => (
                      <span
                        key={cert}
                        className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-[#E4E7EC]"
                      >
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-5 space-y-2 text-xs text-[#B4BCC8]">
                <p className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#FF6B35]" />
                  {selected.schedule}
                </p>
                {selected.instagram && (
                  <p className="flex items-center gap-2">
                    <AtSign className="h-4 w-4 text-[#FF6B35]" />
                    {selected.instagram}
                  </p>
                )}
              </div>
              <Link
                to={`/register-membership?${new URLSearchParams({
                  trainer: selected.name,
                  goal: specialtyToGoal(selected.specialty),
                }).toString()}`}
                className="btn-primary mt-7 w-full py-3 text-xs"
              >
                Train With {selected.name.split(' ')[0]} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
