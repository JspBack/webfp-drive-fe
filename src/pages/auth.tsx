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
    <main className="min-h-screen bg-paper text-ink lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <AuthShowcase />

      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-12 xl:px-16">
        <div className="lg:hidden">
          <Brand />
        </div>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            {mode === 'sign-in' ? 'Welcome back' : 'Get started'}
          </p>
          <h1 className="mt-3.5 font-serif text-4xl font-medium leading-[1.02] tracking-[-0.03em] text-ink">
            {mode === 'sign-in'
              ? 'Sign in to your drive'
              : 'Create your account'}
          </h1>
          <p className="mb-[30px] mt-3 text-[15px] leading-[1.55] text-muted">
            {mode === 'sign-in'
              ? 'Pick up right where you left off.'
              : 'Your secure space for all your files starts here.'}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              aria-label="Continue with Google"
              className="ui-btn px-3 text-[13.5px]"
              disabled={busy}
              onClick={startGoogleLogin}
              type="button"
            >
              <GoogleMark />
              Google
            </button>
            <button
              aria-label="Continue with GitHub"
              className="ui-btn px-3 text-[13.5px]"
              disabled={busy}
              onClick={startGitHubLogin}
              type="button"
            >
              <GitHubMark />
              GitHub
            </button>
          </div>

          <div className="my-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            <span className="h-px flex-1 bg-line" />
            or with email
            <span className="h-px flex-1 bg-line" />
          </div>

          <form className="grid gap-4" onSubmit={submit}>
            {mode === 'sign-up' && (
              <label>
                <span className="ui-label">Full name</span>
                <input
                  autoComplete="name"
                  className="ui-field"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                  value={name}
                />
              </label>
            )}
            <label>
              <span className="ui-label">Email address</span>
              <input
                autoComplete="email"
                className="ui-field"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </label>
            <label>
              <span className="ui-label">Password</span>
              <div className="relative">
                <input
                  autoComplete={
                    mode === 'sign-in' ? 'current-password' : 'new-password'
                  }
                  className="ui-field pr-12"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </label>
            {error && (
              <p className="ui-alert" role="alert">
                {error}
              </p>
            )}
            <button
              className="ui-btn ui-btn-solid mt-1 h-12 w-full"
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

          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'sign-in'
              ? 'New to WebFP Drive?'
              : 'Already have an account?'}{' '}
            <button
              className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent-dark disabled:opacity-60"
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
      </section>
    </main>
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
