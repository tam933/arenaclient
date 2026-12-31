import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, HeartHandshake, Shield, Target, Zap } from 'lucide-react';
import { api } from '../api/client.js';
import { FALLBACK_STATS } from '../data/fallbackData.js';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { SectionHeader } from '../components/ui/SectionHeader.jsx';

const FACILITY_IMG = '/images/facility-turf.jpg';

const VALUES = [
  { icon: HeartHandshake, title: 'Zero Ego, All Respect', desc: 'Whether it is your first goblet squat or a 500 lb pull, everyone spots, cheers, and grows together.' },
  { icon: Target, title: 'Measurable Progression', desc: 'Random workouts yield random results. Our structured 12-week cycles track real strength and stamina.' },
  { icon: Shield, title: 'Longevity First', desc: 'Clean mechanics, warm-up protocols, sauna, and cold plunge ensure you train hard for decades.' },
  { icon: Zap, title: 'High-Voltage Craft', desc: 'Architectural lighting, custom sound design, and spotless equipment maintained every single hour.' },
];

const MILESTONES = [
  { year: '2021', title: 'The Garage Spark', desc: 'Started as a 1,800 sq ft warehouse barbell club with 3 racks and 22 founding friends.' },
  { year: '2023', title: 'The Foundry Expansion', desc: 'Moved into our 24,000 sq ft flagship space adding a 35m sprint turf lane and boxing studio.' },
  { year: '2025', title: 'Recovery Suite Launch', desc: 'Opened the wood-lined mobility room, infrared sauna deck, and dual cold plunge pools.' },
  { year: '2026', title: '1,850+ Strong', desc: 'Named top community performance club with 60+ weekly classes and quarterly Lift-Off events.' },
];

const ZONES = [
  { name: 'Strength Floor', spec: '12 power racks · 6 deadlift platforms · calibrated kg/lb plates' },
  { name: 'Conditioning Turf', spec: '35-meter black sprint lane · prowler sleds · Concept2 erg wall' },
  { name: 'Combat Studio', spec: '14 tear-drop & heavy bags · speed platforms · wrap bar' },
  { name: 'Recovery Lounge', spec: 'Infrared sauna · 42°F cold plunges · mobility flow studio' },
];

export function AboutPage() {
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    api
      .get('/stats/public')
      .then((res) => setLiveStats(res.data?.data || FALLBACK_STATS))
      .catch(() => setLiveStats(FALLBACK_STATS));
  }, []);

  return (
    <div className="bg-[#000000] pt-24">
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <SectionHeader
          as="h1"
          eyebrow="About HomieArena"
          title="Built By Athletes Who Outgrew Commercial Gyms"
          subtitle="We grew tired of fluorescent lights, broken cable pins, and impersonal chains. So we built the training arena we actually wanted to show up to every morning."
        />
        <div className="mt-12 overflow-hidden rounded-3xl border border-white/45 bg-black p-1.5 shadow-[0_30px_80px_-24px_rgba(0,0,0,0.95)]">
          <div className="relative aspect-[16/8] overflow-hidden rounded-[20px]">
            <SafeImage src={FACILITY_IMG} alt="HomieArena training facility" loading="eager" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/85 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                <Award className="h-4 w-4 text-[#F22630]" /> Voted #1 Community Gym · 2025 & 2026
              </div>
              <span className="font-mono-num text-xs font-semibold uppercase tracking-widest text-white/80">
                418 Foundry District Blvd
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/[0.08] bg-[#0B0B0B] py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            [liveStats ? liveStats.totalPrograms : '—', 'Live Programs'],
            [liveStats ? liveStats.totalTrainers : '—', 'Active Coaches'],
            [liveStats ? liveStats.totalMemberships : '—', 'Total Passes'],
            [liveStats && liveStats.avgTrainerRating ? `${liveStats.avgTrainerRating}/5` : '—', 'Avg Coach Rating'],
          ].map(([num, label]) => (
            <div key={label} className="text-center md:text-left">
              <p className="font-mono-num font-display text-4xl font-extrabold text-gradient-ember sm:text-5xl">
                {num}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Our Ethos"
          title="Four Rules On Every Wall"
          subtitle="This is what keeps the floor electric at 5:30 AM and welcoming on your very first day."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="arena-card arena-card-hover flex gap-5 rounded-2xl p-7">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E50914]/25 bg-[#E50914]/10 text-[#FF3B45]">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold uppercase text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A1A1AA]">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-white/[0.08] bg-[#0B0B0B] py-24">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <SectionHeader eyebrow="Arena Blueprint" title="Four Specialized Zones" />
            <div className="mt-8 space-y-4">
              {ZONES.map((zone, idx) => (
                <div key={zone.name} className="arena-card flex items-start gap-4 rounded-2xl p-5">
                  <span className="font-mono-num text-sm font-bold text-[#F22630]">0{idx + 1}</span>
                  <div>
                    <h4 className="font-display text-xl font-bold uppercase text-white">{zone.name}</h4>
                    <p className="mt-1 text-sm text-[#A1A1AA]">{zone.spec}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeader eyebrow="Our Journey" title="Milestones" />
            <div className="relative mt-8 space-y-7 border-l border-white/12 pl-6">
              {MILESTONES.map((m) => (
                <div key={m.year} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#0B0B0B] bg-[#E50914] shadow-[0_0_12px_rgba(229,9,20,0.8)]" />
                  <span className="font-mono-num text-xs font-bold text-[#FF5C64]">{m.year}</span>
                  <h4 className="font-display text-2xl font-bold uppercase text-white">{m.title}</h4>
                  <p className="mt-1 text-sm text-[#A1A1AA]">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
          Come Feel The Floor Yourself
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[#A1A1AA]">
          Drop in for a guided tour, meet the coaches, and test drive your first session free.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Link to="/contact" className="btn-white px-7 py-3 text-sm">
            Schedule a Visit
          </Link>
          <Link to="/register-membership" className="btn-primary px-7 py-3 text-sm">
            Become a Member <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
