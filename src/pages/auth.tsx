import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  register,
  signIn,
  startGitHubLogin,
  startGoogleLogin,
  VerificationRequiredError,
} from '../lib/api';

import {
  ArrowIcon,
  AuthShowcase,
  Brand,
  GitHubMark,
  GoogleMark,
} from './auth-visuals';

type AuthMode = 'sign-in' | 'sign-up';

const fieldClass =
  'h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

export function Auth() {
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (mode === 'sign-up') {
        const challenge = await register(name.trim(), email, password);
        navigate('/auth/verify', {
          state: {
            email: challenge.email,
            message: challenge.message,
            expiresInMinutes: challenge.expires_in_minutes,
          },
        });
        return;
      }
      await signIn(email, password);
      navigate('/', { replace: true });
    } catch (cause) {
      if (cause instanceof VerificationRequiredError) {
        navigate('/auth/verify', { state: { email: cause.email } });
        return;
      }
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:grid lg:grid-cols-[1.08fr_0.92fr]">
      <AuthShowcase />

      <section className="relative flex min-h-screen flex-col overflow-hidden px-6 py-7 sm:px-10 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute -right-24 -top-16 size-80 rounded-full bg-indigo-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 size-80 rounded-full bg-sky-200/35 blur-3xl" />

        <div className="relative z-10 lg:hidden">
          <Brand />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-700">
              <span className="size-1.5 rounded-full bg-indigo-500" />
              {mode === 'sign-in' ? 'Welcome back' : 'Get started'}
            </p>
            <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-slate-950 sm:text-[2.5rem]">
              {mode === 'sign-in'
                ? 'Sign in to your drive'
                : 'Create your account'}
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              {mode === 'sign-in'
                ? 'Pick up right where you left off.'
                : 'Your secure space for all your files starts here.'}
            </p>
          </div>

          <div className="space-y-3">
            <button
              className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60"
              disabled={busy}
              onClick={startGoogleLogin}
              type="button"
            >
              <GoogleMark />
              Continue with Google
            </button>

            <button
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-slate-900 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60"
              disabled={busy}
              onClick={startGitHubLogin}
              type="button"
            >
              <GitHubMark />
              Continue with GitHub
            </button>
          </div>

          <div className="my-7 flex items-center gap-4 text-[11px] font-semibold tracking-[0.14em] text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            OR CONTINUE WITH EMAIL
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form className="space-y-5" onSubmit={submit}>
            {mode === 'sign-up' && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  Full name
                </span>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 grid w-11 place-items-center text-slate-400">
                    <UserIcon />
                  </span>
                  <input
                    autoComplete="name"
                    className={`${fieldClass} pl-11`}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    required
                    value={name}
                  />
                </div>
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </span>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 grid w-11 place-items-center text-slate-400">
                  <MailIcon />
                </span>
                <input
                  autoComplete="email"
                  className={`${fieldClass} pl-11`}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </span>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 grid w-11 place-items-center text-slate-400">
                  <LockIcon />
                </span>
                <input
                  autoComplete={
                    mode === 'sign-in' ? 'current-password' : 'new-password'
                  }
                  className={`${fieldClass} pl-11 pr-12`}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-slate-400 transition hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </label>
            {error && (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:from-indigo-700 hover:to-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60"
              disabled={busy}
              type="submit"
            >
              {busy
                ? 'Please wait…'
                : mode === 'sign-in'
                  ? 'Sign in'
                  : 'Create account'}
              {!busy && <ArrowIcon />}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            {mode === 'sign-in'
              ? 'New to WebFP Drive?'
              : 'Already have an account?'}{' '}
            <button
              className="font-semibold text-indigo-700 transition hover:text-indigo-900 disabled:opacity-60"
              disabled={busy}
              onClick={() => {
                setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
                setError('');
              }}
              type="button"
            >
              {mode === 'sign-in' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>

        <footer className="relative z-10 mt-auto border-t border-slate-200/70 pt-5 text-center text-xs text-slate-400">
          Your files stay yours. Always.
        </footer>
      </section>
    </main>
  );
}

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5 19.5c.8-3 3.4-4.5 7-4.5s6.2 1.5 7 4.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
        width="18"
        x="3"
        y="5"
      />
      <path
        d="m4.5 7.5 7.5 5.5 7.5-5.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <rect
        height="10"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.7"
        width="14"
        x="5"
        y="10.5"
      />
      <path
        d="M8 10.5V8a4 4 0 0 1 8 0v2.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
      <circle cx="12" cy="15.5" fill="currentColor" r="1.2" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M2.75 12S6.5 5.75 12 5.75 21.25 12 21.25 12 17.5 18.25 12 18.25 2.75 12 2.75 12Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="12"
        r="2.75"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="none"
      viewBox="0 0 24 24"
    >
      <path
        d="M4 4l16 16M9.9 6.1A9.7 9.7 0 0 1 12 5.75c5.5 0 9.25 6.25 9.25 6.25a16.6 16.6 0 0 1-3.1 3.72M6.2 7.9A16.3 16.3 0 0 0 2.75 12S6.5 18.25 12 18.25c1.1 0 2.1-.25 3.03-.64"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="M9.9 9.9a3 3 0 0 0 4.2 4.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}
