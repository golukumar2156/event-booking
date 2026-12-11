import type { ReactNode } from 'react';

/** Two-column frame for login/register: a decorative ticket beside the form. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
      <div className="hidden md:block">
        <p className="eyebrow text-violet">Live events · Real seats</p>
        <h1 className="mt-3 text-5xl font-extrabold leading-[0.95] lg:text-6xl">
          Find the show.
          <br />
          Get your seats.
        </h1>
        <div aria-hidden="true" className="ticket mt-10 max-w-sm -rotate-2">
          <div className="p-6">
            <p className="eyebrow text-paper/60">Admit one</p>
            <p className="mt-2 font-display text-3xl font-extrabold">Your next night out</p>
            <p className="mt-1 text-sm text-paper/60">Row — · Seat — · Gate opens soon</p>
          </div>
          <div className="ticket-divider flex items-center justify-between px-6 pb-6 pt-4">
            <span className="barcode h-10 w-32 text-paper/80" />
            <span className="font-mono text-xs text-paper/50">No. 000001</span>
          </div>
        </div>
      </div>

      <div className="surface mx-auto w-full max-w-md p-6 sm:p-8">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-1 text-ink-soft">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-6 border-t border-ink/5 pt-4 text-sm text-ink-soft">{footer}</div>
      </div>
    </div>
  );
}
