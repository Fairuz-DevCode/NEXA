import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface UrlFilterField<T> {
  defaultValue: T;
  parse: (raw: string | null) => T;
  serialize?: (value: T) => string | null;
}

export type UrlFilterSchema = Record<string, UrlFilterField<any>>;

export type InferUrlFilters<TSchema extends UrlFilterSchema> = {
  [K in keyof TSchema]: TSchema[K] extends UrlFilterField<infer T> ? T : never;
};

/**
 * Helper deklaratif untuk filter yang sinkron dengan query string URL.
 */
export function defineUrlFilters<TSchema extends UrlFilterSchema>(schema: TSchema) {
  return function useUrlFilters() {
    const [searchParams, setSearchParams] = useSearchParams();

    const values = useMemo(() => {
      const parsed = {} as InferUrlFilters<TSchema>;
      for (const key of Object.keys(schema) as Array<keyof TSchema>) {
        const field = schema[key];
        const raw = searchParams.get(String(key));
        parsed[key] = raw === null ? field.defaultValue : field.parse(raw);
      }
      return parsed;
    }, [searchParams]);

    const setFilters = useCallback(
      (patch: Partial<InferUrlFilters<TSchema>>, options?: { replace?: boolean }) => {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            for (const key of Object.keys(patch) as Array<keyof TSchema>) {
              const field = schema[key];
              const nextVal = patch[key];
              const serialized = field.serialize
                ? field.serialize(nextVal)
                : nextVal === field.defaultValue || nextVal === '' || nextVal == null
                  ? null
                  : String(nextVal);
              if (serialized === null || serialized === '') {
                next.delete(String(key));
              } else {
                next.set(String(key), serialized);
              }
            }
            return next;
          },
          { replace: options?.replace ?? true }
        );
      },
      [setSearchParams]
    );

    const resetFilters = useCallback(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const key of Object.keys(schema)) {
            next.delete(key);
          }
          return next;
        },
        { replace: true }
      );
    }, [setSearchParams]);

    return { values, setFilters, resetFilters };
  };
}
