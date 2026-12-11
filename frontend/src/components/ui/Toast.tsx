import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ToastContext,
  type ToastContextValue,
  type ToastItem,
  type ToastTone,
} from '../../context/toast-context';

const DURATION_MS = 4500;

const TONE_STYLES: Record<ToastTone, { bar: string; label: string }> = {
  success: { bar: 'bg-mint', label: 'Done' },
  error: { bar: 'bg-stamp', label: 'Error' },
  info: { bar: 'bg-violet', label: 'Note' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-3), { id, tone, message }]);
      setTimeout(() => dismiss(id), DURATION_MS);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      notify,
      success: (m) => notify(m, 'success'),
      error: (m) => notify(m, 'error'),
    }),
    [notify],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm animate-slide-up overflow-hidden rounded-lg bg-ink text-paper shadow-stub"
          >
            <span aria-hidden="true" className={`w-1.5 shrink-0 ${TONE_STYLES[t.tone].bar}`} />
            <div className="flex-1 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">
                {TONE_STYLES[t.tone].label}
              </p>
              <p className="text-sm">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="px-3 text-paper/60 hover:text-paper"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
