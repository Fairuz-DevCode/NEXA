import { useState, useCallback } from 'react';
import { extractApiErrorMessage } from '@/lib/api';

export interface UseApiMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (message: string, error: unknown, variables: TVariables) => void;
}

export function useApiMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseApiMutationOptions<TData, TVariables> = {}
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData> => {
      setLoading(true);
      setError(null);
      try {
        const result = await mutationFn(variables);
        options.onSuccess?.(result, variables);
        return result;
      } catch (err) {
        const message = extractApiErrorMessage(err);
        setError(message);
        options.onError?.(message, err, variables);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [mutationFn, options]
  );

  return { mutate, loading, error, resetError: () => setError(null) };
}
