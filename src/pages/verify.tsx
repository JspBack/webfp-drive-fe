import { type FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { resendVerification, verifyEmail } from '../lib/api';

type VerifyState = {
  email?: string;
  message?: string;
  expiresInMinutes?: number;
};

export function Verify() {
  const location = useLocation();
  const state = (location.state ?? {}) as VerifyState;
  const email = (state.email ?? '').trim();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await verifyEmail(email, code.trim());
      navigate('/', { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setResending(true);
    setError('');
    setNotice('');
    try {
      await resendVerification(email);
      setNotice('A new code is on its way. Check your inbox.');
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : 'Could not resend the code.',
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col bg-paper px-6 py-7 text-ink sm:px-10">
      <div className="flex items-center justify-between gap-4">
        <Link className="inline-flex w-fit items-center gap-2.5" to="/">
          <span className="grid size-[30px] place-items-center rounded bg-ink font-mono text-[13px] font-bold text-paper">
            W
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">
            WebFP Drive
          </span>
        </Link>
        <Link
          className="font-mono text-xs text-muted transition hover:text-ink"
          to="/auth/sign-in"
        >
          Back to sign in
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-12">
        <div className="mb-8">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
            Verify your email
          </p>
          <h1 className="font-serif text-4xl font-medium leading-[1.02] tracking-[-0.03em] text-ink">
            Check your inbox
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {email ? (
              <>
                We sent an email to{' '}
                <span className="font-medium text-ink">{email}</span>. Enter the
                six-digit code from that email to finish creating your account.
                {typeof state.expiresInMinutes === 'number' &&
                  ` The code expires in ${state.expiresInMinutes} minutes.`}
              </>
            ) : (
              'We emailed you a six-digit code to finish creating your account.'
            )}
          </p>
        </div>

        {!email ? (
          <p className="ui-note bg-card">
            We could not find an email to verify.{' '}
            <Link
              className="font-semibold underline decoration-accent decoration-2 underline-offset-2"
              to="/auth/sign-up"
            >
              Sign up again
            </Link>{' '}
            to get a new code.
          </p>
        ) : (
          <>
            <form className="space-y-5" onSubmit={submit}>
              <label>
                <span className="ui-label">Verification code</span>
                <input
                  autoComplete="one-time-code"
                  className="h-14 w-full rounded-md border-[1.5px] border-line bg-card px-3 text-center font-mono text-xl font-semibold tracking-[0.4em] text-ink outline-none transition placeholder:font-sans placeholder:text-[15px] placeholder:font-normal placeholder:tracking-normal placeholder:text-[#a39c8d] hover:border-[#b5ad9b] focus:border-ink focus:shadow-[3px_3px_0_#e04a2a]"
                  inputMode="numeric"
                  maxLength={6}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  pattern="[0-9]*"
                  placeholder="000000"
                  required
                  value={code}
                />
              </label>
              {notice && <p className="ui-note bg-card">{notice}</p>}
              {error && (
                <p className="ui-alert" role="alert">
                  {error}
                </p>
              )}
              <button
                className="ui-btn ui-btn-solid h-12 w-full"
                disabled={busy || code.length !== 6}
                type="submit"
              >
                {busy ? 'Verifying…' : 'Verify and continue'}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between gap-4 text-sm">
              <button
                className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 transition hover:text-accent-dark disabled:opacity-60"
                disabled={resending}
                onClick={resend}
                type="button"
              >
                {resending ? 'Sending…' : 'Resend code'}
              </button>
              <Link
                className="text-muted transition hover:text-ink"
                to="/auth/sign-up"
              >
                Use a different email
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
