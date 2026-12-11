import { useId, type SelectHTMLAttributes } from 'react';
import { FieldShell, type FieldProps } from './Input';

type SelectProps = FieldProps & SelectHTMLAttributes<HTMLSelectElement>;

export function Select({
  label,
  error,
  hint,
  hideLabel,
  id,
  className = '',
  children,
  ...rest
}: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <FieldShell id={selectId} label={label} error={error} hint={hint} hideLabel={hideLabel}>
      <select
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`field-input appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2012%208'%3E%3Cpath%20d='M1%201l5%205%205-5'%20stroke='%231d1a24'%20stroke-width='2'%20fill='none'/%3E%3C/svg%3E")] bg-[length:12px_8px] bg-[right_0.75rem_center] bg-no-repeat pr-9 ${className}`}
        {...rest}
      >
        {children}
      </select>
    </FieldShell>
  );
}
