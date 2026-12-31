import { Link } from 'react-router-dom';
import { Flame, MapPin, Phone, Mail, Clock, Camera, PlayCircle, Share2, ShieldCheck, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="no-print relative border-t border-white/[0.1] bg-[#030303] text-[#C4C4CC]">
      <div className="arena-divider absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="group inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF2B36] via-[#E50914] to-[#99060D] text-white shadow-lg shadow-[#E50914]/25">
                <Flame className="h-5 w-5 fill-current" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-white">
                  Homie<span className="text-[#E50914]">Arena</span>
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#71717A]">
                  Performance Club
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Engineered for everyday athletes who train with intent. Calibrated strength floor, sprint turf, combat studio, and recovery lounge under one roof.
            </p>
            <div className="flex gap-2.5 pt-1">
              {[
                { icon: Camera, label: 'Gallery', to: '/gallery' },
                { icon: PlayCircle, label: 'Programs', to: '/services' },
                { icon: Share2, label: 'Contact', to: '/contact' },
              ].map(({ icon: Icon, label, to }) => (
                <Link
                  key={label}
                  to={to}
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#A1A1AA] transition hover:border-[#E50914]/60 hover:bg-[#E50914]/15 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                ['/', 'Home'],
                ['/about', 'About Us'],
                ['/services', 'Training Programs'],
                ['/plans', 'Membership Plans'],
                ['/trainers', 'Meet Our Trainers'],
                ['/gallery', 'Arena Gallery'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-[#A1A1AA] transition hover:text-[#FF5C64]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              Members
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                ['/register-membership', 'Membership Registration'],
                ['/login', 'Member Login'],
                ['/signup', 'Create Account'],
                ['/profile', 'My Digital Pass'],
                ['/contact', 'Contact & Tours'],
                ['/admin', 'Admin Dashboard'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-[#A1A1AA] transition hover:text-[#FF5C64]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white">
              Arena Info
            </h4>
            <ul className="space-y-3 text-sm text-[#A1A1AA]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                <span>418 Foundry District Blvd, Suite 2B, Austin, TX 78702</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E50914]" />
                <a href="tel:8607603050" className="transition hover:text-[#FF5C64]">
                  8607603050
                </a>
                <a
                  href="https://wa.me/918607603050"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <MessageCircle className="h-3 w-3" />
                  WhatsApp
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E50914]" />
                <a href="mailto:aryansinger435@gmail.com" className="break-all transition hover:text-[#FF5C64]">
                  aryansinger435@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" />
                <span>
                  Mon–Fri: 5:00 AM – 11:00 PM
                  <br />
                  Sat–Sun: 6:30 AM – 9:00 PM
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.1] pt-8 text-xs text-[#71717A] sm:flex-row">
          <p>© {new Date().getFullYear()} HomieArena Performance Club. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Protected with JWT, bcrypt hashing & rate limiting
          </p>
        </div>
      </div>
    </footer>
  );
}





