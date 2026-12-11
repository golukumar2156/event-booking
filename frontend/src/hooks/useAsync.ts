import { useCallback, useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: unknown;
}

/**
 * Runs `fn` whenever it changes (memoise it with useCallback) and ignores stale responses
 * so a slow earlier request can't overwrite a newer one.
 */
export function useAsync<T>(fn: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then(
      (data) => active && setState({ data, loading: false, error: null }),
      (error: unknown) => active && setState((s) => ({ ...s, loading: false, error })),
    );
    return () => {
      active = false;
    };
  }, [fn, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}
