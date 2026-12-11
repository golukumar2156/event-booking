import type { ReactNode } from 'react';

export type BadgeTone = 'stamp' | 'ink' | 'mint' | 'violet' | 'plum' | 'muted';

const TONES: Record<BadgeTone, string> = {
  stamp: 'bg-stamp-light text-stamp-dark ring-stamp/40',
  ink: 'bg-ink text-paper ring-ink',
  violet: 'bg-violet-light text-violet-dark ring-violet/30',
  mint: 'bg-mint-light text-mint-dark ring-mint/30',
  plum: 'bg-[#f1e2ec] text-[#6b2d5c] ring-[#6b2d5c]/25',
  muted: 'bg-paper-deep text-ink-soft ring-ink/10',
};

export function Badge({ tone = 'muted', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ring-1 ring-inset ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
