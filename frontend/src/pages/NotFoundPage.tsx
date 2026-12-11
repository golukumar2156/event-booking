import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <div className="ticket mx-auto max-w-xs -rotate-3">
        <div className="p-6">
          <p className="eyebrow text-paper/60">Error</p>
          <p className="font-display text-7xl font-extrabold">404</p>
        </div>
        <div className="ticket-divider px-6 pb-6 pt-4">
          <span className="inline-block -rotate-6 rounded border-2 border-stamp px-2 py-1 font-mono text-xs uppercase tracking-widest text-stamp">
            Void
          </span>
        </div>
      </div>
      <h1 className="mt-10 text-3xl font-extrabold">This ticket doesn’t scan.</h1>
      <p className="mt-2 text-ink-soft">The page you’re looking for doesn’t exist.</p>
      <Link
        to="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-violet px-4 text-sm font-semibold text-white hover:bg-violet-dark"
      >
        Back to events
      </Link>
    </div>
  );
}
