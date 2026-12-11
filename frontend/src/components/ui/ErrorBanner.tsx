import { errorMessage } from '../../utils/errors';
import { Button } from './Button';

export function ErrorBanner({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border-2 border-stamp/40 bg-stamp-light px-4 py-3 text-stamp-dark sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="font-medium">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
