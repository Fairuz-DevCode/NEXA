export interface LookupEntry<TValue extends string = string> {
  value: TValue;
  label: string;
  badgeVariant?: string;
  className?: string;
  description?: string;
}

export interface LookupHelper<TValue extends string, TEntry extends LookupEntry<TValue>> {
  readonly entries: readonly TEntry[];
  readonly map: Readonly<Record<TValue, TEntry>>;
  readonly options: ReadonlyArray<{ value: TValue; label: string }>;
  get(value: string | null | undefined): TEntry | undefined;
  getLabel(value: string | null | undefined, fallback?: string): string;
}

/**
 * Helper untuk membuat dictionary/lookup enum & status badge secara type-safe.
 */
export function createLookup<
  const TValue extends string,
  const TEntry extends LookupEntry<TValue>,
>(entries: readonly TEntry[]): LookupHelper<TValue, TEntry> {
  const map = Object.fromEntries(entries.map((entry) => [entry.value, entry])) as Record<
    TValue,
    TEntry
  >;
  const options = entries.map((entry) => ({ value: entry.value, label: entry.label }));

  return {
    entries,
    map,
    options,
    get(value) {
      if (!value) return undefined;
      return map[value as TValue];
    },
    getLabel(value, fallback = '-') {
      if (!value) return fallback;
      return map[value as TValue]?.label ?? fallback;
    },
  };
}
