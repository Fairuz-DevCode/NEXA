import { useState, useEffect, useCallback, useRef } from 'react';
import { extractApiErrorMessage } from '@/lib/api';

export interface UseApiQueryOptions<T> {
  enabled?: boolean;
  initialData?: T;
  onSuccess?: (data: T) => void;
  onError?: (message: string, error: unknown) => void;
}

export interface UseApiQueryResult<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<T | undefined>;
  setData: React.Dispatch<React.SetStateAction<T | undefined>>;
}

/**
 * Reusable query hook berbasis React state + Axios (tanpa TanStack Query).
 */
export function useApiQuery<T>(
  queryFn: () => Promise<T>,
  deps: readonly unknown[] = [],
  options: UseApiQueryOptions<T> = {}
): UseApiQueryResult<T> {
  const { enabled = true, initialData, onSuccess, onError } = options;
  const [data, setData] = useState<T | undefined>(initialData);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const queryFnRef = useRef(queryFn);
  queryFnRef.current = queryFn;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await queryFnRef.current();
      setData(result);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const message = extractApiErrorMessage(err);
      setError(message);
      onError?.(message, err);
      return undefined;
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    void refetch();
  }, [enabled, refetch]);

  return { data, loading, error, refetch, setData };
}
