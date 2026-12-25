import { Link } from 'react-router-dom';

export function AuthShowcase() {
  return (
    <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-ink px-12 py-11 text-paper lg:flex xl:px-16">
      <Brand light />

      <div className="relative z-10 max-w-2xl">
        <h1 className="max-w-[620px] font-serif text-[clamp(44px,5.8vw,80px)] font-medium leading-[0.98] tracking-[-0.03em]">
          Yours to share.
          <br />
          Yours to <em className="text-accent">keep.</em>
        </h1>
        <p className="mt-6 max-w-[400px] text-base leading-[1.6] text-[#b9b3a5]">
          A quiet place for the work you want to keep, share, and find again.
        </p>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-24 h-56 w-80 -rotate-3"
      >
        <div className="absolute left-4 top-0 h-10 w-36 rounded-t-md bg-accent" />
        <div className="absolute inset-x-0 bottom-0 top-6 rounded-lg border-[1.5px] border-[#3d3a34] bg-[#252320]">
          <span className="absolute bottom-4 left-5 font-mono text-[11px] tracking-[0.08em] text-[#8e887a]">
            Q3 · 24 files
          </span>
        </div>
      </div>

      <div className="relative z-10 h-px w-14 bg-accent" aria-hidden="true" />
    </aside>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link className="inline-flex w-fit items-center gap-2.5" to="/">
      <span
        className={`grid size-[30px] place-items-center rounded font-mono text-[13px] font-bold ${
          light ? 'bg-paper text-ink' : 'bg-ink text-paper'
        }`}
      >
        W
      </span>
      <span
        className={`text-[15px] font-semibold tracking-[-0.02em] ${
          light ? 'text-paper' : 'text-ink'
        }`}
      >
        WebFP Drive
      </span>
    </Link>
  );
}

export function GoogleMark() {
  return (
    <svg aria-hidden="true" className="size-4.5" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

export function GitHubMark() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function ArrowIcon() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 20 20">
      <path
        d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}
