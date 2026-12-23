import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Flame, Menu, X, Shield, User, LogOut, ChevronDown, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Programs' },
  { to: '/plans', label: 'Plans' },
  { to: '/trainers', label: 'Trainers' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (menuOpen && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen, mobileOpen]);

  const handleLogout = async () => {
    await logout();
    showToast('You have signed out safely.', 'info');
    navigate('/');
  };

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'arena-glass border-b border-white/[0.08] shadow-[0_8px_30px_-16px_rgba(0,0,0,0.9)]'
          : 'border-b border-transparent bg-gradient-to-b from-[#06070A]/85 via-[#06070A]/40 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF7A45] via-[#FF5420] to-[#C73409] text-white shadow-lg shadow-[#FF5420]/25 transition duration-200 group-hover:scale-105">
            <Flame className="h-5 w-5 fill-current" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-2xl font-extrabold uppercase tracking-wider text-[#F5F7FA]">
              Homie<span className="text-[#FF5420]">Arena</span>
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#848E9E]">
              Performance Club
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.025] p-1 backdrop-blur-md lg:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                  isActive
                    ? 'bg-white/[0.1] text-[#FF8252] shadow-sm'
                    : 'text-[#B4BCC8] hover:bg-white/[0.05] hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-[#F5F7FA] transition hover:border-white/25 hover:bg-white/[0.07]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A45] to-[#E03C0D] text-xs font-bold uppercase text-white">
                  {user?.name?.charAt(0) || 'U'}
                </span>
                <span className="max-w-[110px] truncate text-xs font-semibold">
                  {user?.name?.split(' ')[0]}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#848E9E] transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {menuOpen && (
                <div className="arena-card animate-fade-up absolute right-0 mt-2.5 w-56 overflow-hidden rounded-2xl p-1.5 shadow-2xl">
                  <div className="border-b border-white/[0.08] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#F5F7FA]">{user?.name}</p>
                    <p className="truncate text-xs text-[#848E9E]">{user?.email}</p>
                    <span className="mt-1.5 inline-block rounded-full bg-[#FF5420]/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#FF9166]">
                      {user?.role === 'admin' ? 'Administrator' : 'Member'}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#C8CFD9] transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <User className="h-4 w-4 text-[#FF5420]" /> My Membership
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#C8CFD9] transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <Shield className="h-4 w-4 text-[#FF5420]" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-400 transition hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-xl px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8CFD9] transition hover:bg-white/[0.05] hover:text-white"
            >
              Log In
            </Link>
          )}
          <Link to="/register-membership" className="btn-primary px-4 py-2.5 text-[11px]">
            Join Now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#F5F7FA] transition hover:border-white/25 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#06070A]/98 px-4 pb-6 pt-3 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'bg-[#FF5420]/15 text-[#FF8252]'
                      : 'text-[#C8CFD9] hover:bg-white/[0.05] hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4">
            {isAuthenticated ? (
              <>
                <Link to="/profile" className="btn-secondary py-2.5 text-xs">
                  <User className="h-4 w-4 text-[#FF5420]" /> My Membership
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#FF5420]/40 bg-[#FF5420]/10 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FF8252]"
                  >
                    <Shield className="h-4 w-4" /> Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl bg-rose-500/10 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-400"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-secondary py-2.5 text-xs">
                Log In / Sign Up
              </Link>
            )}
            <Link to="/register-membership" className="btn-primary py-3 text-xs">
              Join HomieArena <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
