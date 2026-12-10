import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth, type AuthUser } from '../context/AuthContext';
import { EDITORIAL_IMAGES } from '../data/destinations';
import { DestinationMedia } from '../components/DestinationMedia';

interface AuthPageProps {
  initialMode: 'login' | 'signup';
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onSuccess: (signedInUser?: AuthUser) => void;
}

export function AuthPage({ initialMode, onSwitchMode, onSuccess }: AuthPageProps) {
  const { user, login, loginWithDemo, signUp, demoAccounts, isAuthenticated } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setErrorMessage('');
  }, [initialMode]);

  useEffect(() => {
    if (isAuthenticated && user) {
      onSuccess(user);
    }
  }, [isAuthenticated, user, onSuccess]);

  const handleTabSwitch = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setErrorMessage('');
    onSwitchMode(nextMode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await signUp({ fullName, email, phone, password });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMessage(res.error ?? 'Could not create account.');
        return;
      }
      onSuccess(res.user);
      return;
    }

    setSubmitting(true);
    const res = await login({ email, password });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMessage(res.error ?? 'Could not sign in.');
      return;
    }
    onSuccess(res.user);
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setErrorMessage('');
    setSubmitting(true);
    const res = await loginWithDemo(demoEmail);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMessage(res.error ?? 'Demo login failed.');
      return;
    }
    onSuccess(res.user);
  };

  return (
    <div className="min-h-screen bg-[#0A1B03] text-[#E1FAD6]">
      <section className="relative overflow-hidden bg-[#0A1B03] py-14 sm:py-20">
        <div className="pointer-events-none absolute inset-0">
          <DestinationMedia
            src={EDITORIAL_IMAGES.coastalDrive}
            alt="South African coastal mountain road"
            priority
            className="h-full w-full"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0A1B03]/90 via-[#0A1B03]/75 to-[#0A1B03]/80"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 items-start gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Editorial Account Value Props */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 lg:pt-6"
          >
            <p className="font-mono-tabular text-xs font-medium tracking-wider text-[#C4E057]">
              VEYA TRAVELLER ACCOUNT
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-bold leading-[1.04] tracking-[-0.035em] text-white">
              {mode === 'login'
                ? 'Welcome back to your getaway planner.'
                : 'Create your Veya Escapes account.'}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#E1FAD6]/90">
              Keep your favourite provinces, Johannesburg pickup preferences, and
              written enquiry briefs organised in one place.
            </p>

            <div className="mt-8 space-y-3.5">
              {[
                'Save South African escapes to compare routes and rates',
                'Autofill your contact details inside the Enquiry Studio',
                'Keep a copy of every enquiry reference brief you generate',
                'Zero upfront card details or booking fees required',
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-3 text-sm text-white">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C4E057] text-[#0A1B03]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Auth Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="veya-card-dark rounded-2xl border border-[#E1FAD6]/20 p-6 shadow-2xl sm:p-8">
              {/* Mode Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E1FAD6]/15 bg-[#0A1B03] p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => handleTabSwitch('login')}
                  className={`min-h-10 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                    mode === 'login'
                      ? 'bg-[#C4E057] text-[#0A1B03]'
                      : 'text-[#E1FAD6]/80 hover:text-white'
                  }`}
                >
                  Log in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => handleTabSwitch('signup')}
                  className={`min-h-10 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                    mode === 'signup'
                      ? 'bg-[#C4E057] text-[#0A1B03]'
                      : 'text-[#E1FAD6]/80 hover:text-white'
                  }`}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {mode === 'signup' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-xs font-semibold text-[#E1FAD6]"
                      >
                        Full name *
                      </label>
                      <div className="relative mt-1.5">
                        <User
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                          aria-hidden="true"
                        />
                        <input
                          id="auth-fullname"
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Thabo Mokoena"
                          className="h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-9 pr-3 text-sm text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-phone"
                        className="block text-xs font-semibold text-[#E1FAD6]"
                      >
                        WhatsApp / mobile (optional)
                      </label>
                      <div className="relative mt-1.5">
                        <Phone
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                          aria-hidden="true"
                        />
                        <input
                          id="auth-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+27 82 123 4567"
                          className="h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-9 pr-3 text-sm text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Email address *
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-9 pr-3 text-sm text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold text-[#E1FAD6]"
                  >
                    Password *
                  </label>
                  <div className="relative mt-1.5">
                    <Lock
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signup' ? 'At least 8 characters' : 'Enter your password'
                      }
                      className="h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-9 pr-11 text-sm text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#B6CEA9] hover:text-[#C4E057]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-semibold text-[#E1FAD6]"
                    >
                      Confirm password *
                    </label>
                    <div className="relative mt-1.5">
                      <Lock
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B6CEA9]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="h-11 w-full rounded-lg border border-[#E1FAD6]/20 bg-[#0A1B03] pl-9 pr-3 text-sm text-white placeholder:text-[#B6CEA9]/70 focus:border-[#C4E057] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {errorMessage && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#C4E057]/50 bg-[#0A1B03] px-4 py-2.5 text-xs font-semibold text-[#C4E057]"
                  >
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C4E057] px-6 py-3 text-sm font-bold text-[#0A1B03] transition-colors hover:bg-[#D2EB70] disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                    </>
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Log in to Veya' : 'Create Account'}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 pt-2 text-xs text-[#B6CEA9]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C4E057]" aria-hidden="true" />
                  <span>
                    Your profile and saved escapes stay stored securely in this browser.
                  </span>
                </div>
              </form>

              {/* Instant Admin & Customer Demo Logins */}
              <div className="mt-7 border-t border-[#E1FAD6]/15 pt-6">
                <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#C4E057]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>DEMO DASHBOARD LOGINS</span>
                </div>
                <p className="mt-1 text-xs text-[#B6CEA9]">
                  Preview either the full Admin Operations Dashboard or the Customer
                  Traveller Dashboard in one click:
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {demoAccounts.map((demo) => (
                    <div
                      key={demo.id}
                      className={`flex flex-col justify-between rounded-xl border bg-[#0A1B03] p-4 ${
                        demo.role === 'admin'
                          ? 'border-[#C4E057]/45'
                          : 'border-[#E1FAD6]/20'
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-[#0A1B03] ${
                            demo.role === 'admin' ? 'bg-[#C4E057]' : 'bg-[#E1FAD6]'
                          }`}
                        >
                          {demo.roleTag}
                        </span>
                        <p className="mt-2 text-sm font-semibold text-white">
                          {demo.fullName}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#B6CEA9]">
                          {demo.description}
                        </p>
                        <p className="mt-2 font-mono-tabular text-[11px] text-white break-all">
                          {demo.email}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#E1FAD6]/80">
                          Pass: {demo.password}
                        </p>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleDemoLogin(demo.email)}
                          className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-[#0A1B03] transition-colors ${
                            demo.role === 'admin'
                              ? 'bg-[#C4E057] hover:bg-[#D2EB70]'
                              : 'bg-[#E1FAD6] hover:bg-[#C4E057]'
                          }`}
                        >
                          <span>
                            {demo.role === 'admin' ? 'Open Admin' : 'Open Customer'}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleTabSwitch('login');
                            setEmail(demo.email);
                            setPassword(demo.password);
                          }}
                          className="inline-flex min-h-9 items-center rounded-lg border border-[#E1FAD6]/20 px-2.5 py-1.5 text-xs font-semibold text-[#E1FAD6] hover:border-[#C4E057] hover:text-[#C4E057]"
                        >
                          Fill
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
