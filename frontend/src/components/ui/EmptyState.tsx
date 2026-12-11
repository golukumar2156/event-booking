import type { ReactNode } from 'react';

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border-2 border-dashed border-paper-edge px-6 py-12 text-center">
      <svg aria-hidden="true" viewBox="0 0 64 40" className="mb-4 h-10 w-16 -rotate-6 text-violet">
        <path
          fill="currentColor"
          d="M4 4h56v10a6 6 0 0 0 0 12v10H4V26a6 6 0 0 0 0-12z"
          opacity=".15"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          d="M4 4h56v10a6 6 0 0 0 0 12v10H4V26a6 6 0 0 0 0-12z"
        />
        <path stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" d="M44 6v28" />
      </svg>
      <h2 className="text-2xl font-bold">{title}</h2>
      {message && <p className="mt-2 text-ink-soft">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
