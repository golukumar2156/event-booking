import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerOnDark' | 'stamp';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

// Disabled styling lives per variant so the "stamp" look can stay fully opaque.
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-violet text-white shadow-[0_3px_0_theme(colors.violet.dark)] hover:bg-violet-dark active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:shadow-none',
  secondary: 'bg-ink text-paper hover:bg-ink-soft disabled:opacity-50',
  ghost:
    'bg-transparent text-ink ring-2 ring-inset ring-ink/15 hover:bg-paper-deep/60 hover:ring-ink/30 disabled:opacity-50',
  danger:
    'bg-transparent text-stamp-dark ring-2 ring-inset ring-stamp/50 hover:bg-stamp-light disabled:opacity-50',
  dangerOnDark:
    'bg-transparent text-stamp ring-2 ring-inset ring-stamp/60 hover:bg-stamp/10 disabled:opacity-50',
  // Rubber-stamp label used for "Sold out" / "Event started" on dark ticket cards.
  stamp:
    '-rotate-3 bg-transparent font-mono uppercase tracking-[0.15em] text-stamp ring-2 ring-inset ring-stamp',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    className = '',
    children,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
});
