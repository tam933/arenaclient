import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Flame,
  Info,
  KeyRound,
  Lock,
  MailCheck,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { api, getErrorMessage } from '../api/client.js';
import { OtpInput } from '../components/auth/OtpInput.jsx';
import { SafeImage } from '../components/ui/SafeImage.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const AUTH_BG = '/images/program-strength.jpg';

export function AuthPage({ initialMode = 'login' }) {
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next');
  const computedTab =
    nextPath === '/admin' ? 'admin' : initialMode === 'signup' ? 'signup' : 'login';

  const [tab, setTab] = useState(computedTab);
  const [loginMethod, setLoginMethod] = useState('otp');
  const [signupWithOtp, setSignupWithOtp] = useState(true);
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [otpStep, setOtpStep] = useState('request');
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [smtpConfigured, setSmtpConfigured] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register, sendOtp, verifyOtp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Keep tab synced when navigating directly between /login, /signup, and /login?next=/admin
  useEffect(() => {
    setTab(computedTab);
    setOtpStep('request');
    setOtpCode('');
    setDeliveryInfo(null);
    setError('');
  }, [computedTab]);

  useEffect(() => {
    api
      .get('/auth/otp/status')
      .then((res) => setSmtpConfigured(Boolean(res.data?.emailService?.configured)))
      .catch(() => setSmtpConfigured(null));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resetOtpFlow = () => {
    setOtpStep('request');
    setOtpCode('');
    setDeliveryInfo(null);
    setError('');
  };

  const switchTab = (nextTab) => {
    setTab(nextTab);
    resetOtpFlow();
  };

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
    setError('');
  };

  const redirectAfterAuth = (user) => {
    if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) navigate(nextPath);
    else if (user?.role === 'admin') navigate('/admin');
    else navigate('/profile');
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault?.();
    if (submitting) return;
    setError('');
    if (!form.email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (tab === 'signup' && (form.name.trim().length < 2 || form.password.length < 6)) {
      setError('Please enter your name (min 2 chars) and password (min 6 chars).');
      return;
    }

    setSubmitting(true);
    try {
      const purpose = tab === 'admin' ? 'admin' : tab === 'signup' ? 'signup' : 'login';
      const data = await sendOtp({ email: form.email.trim(), purpose, name: form.name.trim() });
      setDeliveryInfo(data);
      setOtpStep('verify');
      setOtpCode('');
      setCooldown(data.resendAfterSeconds || 60);
      showToast(
        data.deliveryMode === 'smtp'
          ? 'Verification code sent to your email!'
          : 'Dev preview OTP ready (configure SMTP for live email).',
        data.deliveryMode === 'smtp' ? 'success' : 'info'
      );
    } catch (err) {
      setError(getErrorMessage(err));
      if (err?.response?.data?.retryAfterSeconds) {
        setCooldown(err.response.data.retryAfterSeconds);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const purpose = tab === 'admin' ? 'admin' : tab === 'signup' ? 'signup' : 'login';
      const data = await verifyOtp({
        email: form.email.trim(),
        otp: otpCode,
        purpose,
        ...(tab === 'signup'
          ? { name: form.name.trim(), phone: form.phone.trim(), password: form.password }
          : {}),
      });
      showToast(data.message);
      redirectAfterAuth(data.user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (tab === 'login' || tab === 'admin') {
        const res = await login(form.email.trim(), form.password);
        showToast(`Welcome back, ${res.user.name}!`);
        redirectAfterAuth(res.user);
      } else {
        const res = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
        });
        showToast('Account created! Welcome to HomieArena.');
        redirectAfterAuth(res.user);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (targetTab, email, password, method = 'password') => {
    setTab(targetTab);
    if (targetTab === 'login') setLoginMethod(method);
    setOtpStep('request');
    setOtpCode('');
    setDeliveryInfo(null);
    setForm((p) => ({ ...p, email, password }));
    setError('');
  };

  const usingOtp =
    tab === 'admin' ||
    (tab === 'login' && loginMethod === 'otp') ||
    (tab === 'signup' && signupWithOtp);

  return (
    <div className="grid min-h-screen bg-[#000000] text-[#FFFFFF] lg:grid-cols-2">
      {/* Editorial Visual Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.08] p-12 lg:flex">
        <SafeImage
          src={AUTH_BG}
          alt="HomieArena athlete training"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/60 to-[#000000]/65" />
        <div className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-72" />

        <Link to="/" className="relative z-10 inline-flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3B45] via-[#E50914] to-[#99060D] text-white shadow-lg shadow-[#E50914]/25">
            <Flame className="h-5 w-5 fill-current" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-2xl font-extrabold uppercase tracking-wider text-white">
              Homie<span className="text-[#E50914]">Arena</span>
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#A1A1AA]">
              Performance Club
            </span>
          </div>
        </Link>

        <div className="relative z-10 max-w-md space-y-4 rounded-2xl border border-white/30 bg-black/45 p-7 backdrop-blur-md">
          <div className="badge-ember px-3.5 py-1.5 text-[10px] backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Email OTP · JWT · Bcrypt Secured
          </div>
          <h2 className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-white">
            Verified Access. Zero Guesswork.
          </h2>
          <p className="text-sm leading-relaxed text-[#D4D4D8]">
            Authenticate with a single-use 6-digit verification code hashed at rest with 5-minute expiry, attempt lockouts, and rate limiting — or use your account password.
          </p>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] transition hover:text-[#FF5C64]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back Home
            </Link>
            {smtpConfigured !== null && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  smtpConfigured
                    ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    smtpConfigured ? 'bg-emerald-400' : 'bg-amber-300'
                  }`}
                />
                {smtpConfigured ? 'SMTP Live' : 'Dev Preview Mode'}
              </span>
            )}
          </div>

          <div className="arena-card rounded-3xl p-6 sm:p-8">
            {/* Primary Tabs */}
            <div className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#000000] p-1">
              {[
                ['login', 'Member'],
                ['admin', 'Admin OTP'],
                ['signup', 'Sign Up'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => switchTab(id)}
                  className={`rounded-lg py-2.5 text-[11px] font-bold uppercase tracking-wider transition sm:text-xs ${
                    tab === id
                      ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/25'
                      : 'text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              {tab === 'admin'
                ? 'Admin Verification'
                : tab === 'signup'
                ? 'Create Account'
                : 'Welcome Back'}
            </h1>
            <p className="mt-1 text-sm text-[#A1A1AA]">
              {tab === 'admin'
                ? 'Enter your administrator email to receive a one-time 6-digit access code.'
                : tab === 'signup'
                ? 'Join HomieArena with optional email OTP verification.'
                : 'Sign in quickly with an email OTP or your password.'}
            </p>

            {/* Member Login Method Switch */}
            {tab === 'login' && otpStep === 'request' && (
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('otp');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    loginMethod === 'otp'
                      ? 'border-[#E50914]/60 bg-[#E50914]/12 text-white'
                      : 'border-white/[0.08] bg-[#000000] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <MailCheck className="h-3.5 w-3.5" />
                  Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('password');
                    setError('');
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    loginMethod === 'password'
                      ? 'border-[#E50914]/60 bg-[#E50914]/12 text-white'
                      : 'border-white/[0.08] bg-[#000000] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  Password
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                {error}
              </div>
            )}

            {/* OTP Verification Step */}
            {usingOtp && otpStep === 'verify' ? (
              <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
                <div className="rounded-xl border border-white/[0.08] bg-[#000000]/80 p-4 text-sm">
                  <p className="font-semibold text-white">
                    {deliveryInfo?.deliveryMode === 'smtp'
                      ? `Verification code emailed to ${form.email}`
                      : 'Development Mode (SMTP not configured)'}
                  </p>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    {deliveryInfo?.deliveryMode === 'smtp'
                      ? 'Check your inbox (and spam folder on first send). Code expires in 5 minutes.'
                      : 'Configure SMTP in backend/.env to deliver real emails. Click the preview code below to autofill.'}
                  </p>
                  {deliveryInfo?.devPreviewOtp && (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                      <span>Preview OTP:</span>
                      <button
                        type="button"
                        onClick={() => setOtpCode(deliveryInfo.devPreviewOtp)}
                        className="font-mono-num rounded bg-amber-400/20 px-2.5 py-0.5 text-sm font-bold tracking-widest text-amber-100 transition hover:bg-amber-400/35"
                        title="Click to autofill"
                      >
                        {deliveryInfo.devPreviewOtp}
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="arena-label mb-2">Enter 6-Digit OTP</label>
                  <OtpInput value={otpCode} onChange={setOtpCode} disabled={submitting} />
                </div>

                <button
                  type="submit"
                  disabled={submitting || otpCode.length !== 6}
                  className="btn-primary w-full py-3.5 text-xs sm:text-sm"
                >
                  {submitting ? 'Verifying...' : 'Verify & Continue'}
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={resetOtpFlow}
                    className="text-[#A1A1AA] transition hover:text-white"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    disabled={cooldown > 0 || submitting}
                    onClick={handleSendOtp}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#FF5C64] transition hover:text-white disabled:text-[#63636B]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend Code'}
                  </button>
                </div>
              </form>
            ) : usingOtp ? (
              /* OTP Request Step */
              <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
                {tab === 'signup' && (
                  <>
                    <div>
                      <label htmlFor="otp-name" className="arena-label">Full Name</label>
                      <input
                        id="otp-name"
                        type="text"
                        name="name"
                        required
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Alex Carter"
                        className="arena-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="otp-phone" className="arena-label">Phone (Optional)</label>
                      <input
                        id="otp-phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 234-5678"
                        className="arena-input"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="otp-email" className="arena-label">Email Address</label>
                  <input
                    id="otp-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={tab === 'admin' ? 'admin@homiearena.com' : 'you@example.com'}
                    className="arena-input"
                  />
                </div>

                {tab === 'signup' && (
                  <div>
                    <label htmlFor="otp-pass" className="arena-label">Password (min 6 chars)</label>
                    <div className="relative">
                      <input
                        id="otp-pass"
                        type={showPass ? 'text' : 'password'}
                        name="password"
                        required
                        minLength={6}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        className="arena-input pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3.5 text-xs sm:text-sm"
                >
                  {tab === 'admin' ? <Shield className="h-4 w-4" /> : <MailCheck className="h-4 w-4" />}
                  {submitting ? 'Sending OTP...' : 'Send 6-Digit Email OTP'}
                </button>

                {tab === 'signup' && (
                  <button
                    type="button"
                    onClick={() => setSignupWithOtp(false)}
                    className="block w-full text-center text-xs text-[#A1A1AA] transition hover:text-white"
                  >
                    Skip OTP & sign up with password only
                  </button>
                )}

                {smtpConfigured === false && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-[11px] leading-relaxed text-amber-200/90">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Real inbox delivery requires{' '}
                      <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[10px]">SMTP_HOST</code>,{' '}
                      <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[10px]">SMTP_USER</code>,{' '}
                      <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[10px]">SMTP_PASS</code>, and{' '}
                      <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[10px]">SMTP_FROM</code>{' '}
                      in{' '}
                      <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[10px]">backend/.env</code>.
                      Until then, a dev preview code appears right after sending.
                    </span>
                  </div>
                )}
              </form>
            ) : (
              /* Password Form */
              <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
                {tab === 'signup' && (
                  <>
                    <div>
                      <label htmlFor="pw-name" className="arena-label">Full Name</label>
                      <input
                        id="pw-name"
                        type="text"
                        name="name"
                        required
                        autoComplete="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Alex Carter"
                        className="arena-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="pw-phone" className="arena-label">Phone (Optional)</label>
                      <input
                        id="pw-phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 234-5678"
                        className="arena-input"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label htmlFor="pw-email" className="arena-label">Email Address</label>
                  <input
                    id="pw-email"
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="arena-input"
                  />
                </div>
                <div>
                  <label htmlFor="pw-password" className="arena-label">
                    {tab === 'signup' ? 'Password (min 6 chars)' : 'Password'}
                  </label>
                  <div className="relative">
                    <input
                      id="pw-password"
                      type={showPass ? 'text' : 'password'}
                      name="password"
                      required
                      minLength={tab === 'signup' ? 6 : 1}
                      autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="arena-input pr-11"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3.5 text-xs sm:text-sm"
                >
                  {submitting
                    ? 'Authenticating...'
                    : tab === 'signup'
                    ? 'Create Account'
                    : 'Sign In Securely'}
                  <ArrowRight className="h-4 w-4" />
                </button>
                {tab === 'signup' && (
                  <button
                    type="button"
                    onClick={() => setSignupWithOtp(true)}
                    className="block w-full text-center text-xs text-[#FF5C64] hover:underline"
                  >
                    Verify email with 6-digit OTP instead
                  </button>
                )}
              </form>
            )}
          </div>

          {/* Quick Demo Access */}
          <div className="arena-card mt-5 rounded-2xl p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A1A1AA]">
              <Lock className="h-3.5 w-3.5 text-[#F22630]" />
              Quick Demo Fill
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('login', 'alex@homiearena.com', 'Member@123', 'password')}
                className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-left text-xs transition hover:border-[#E50914]/50 hover:bg-white/[0.06]"
              >
                <p className="font-bold text-white">Member (Password)</p>
                <p className="truncate text-[10px] text-[#A1A1AA]">alex@homiearena.com</p>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin', 'admin@homiearena.com', 'Admin@123', 'otp')}
                className="rounded-xl border border-[#E50914]/30 bg-[#E50914]/10 px-3 py-2.5 text-left text-xs transition hover:border-[#E50914]"
              >
                <p className="font-bold text-[#FF5C64]">Admin (OTP)</p>
                <p className="truncate text-[10px] text-[#D4D4D8]">admin@homiearena.com</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
