export interface DraftStore {
  readonly values: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly write: (key: string, draft: Readonly<Record<string, unknown>> | null) => void;
}

export function useDraft<T extends object>(drafts: DraftStore, key: string, initial: T) {
  const typed = drafts.values[key] as Partial<T> | undefined;
  const fields: T = typed ? { ...initial, ...typed } : initial;
  const isDirty = JSON.stringify(fields) !== JSON.stringify(initial);
  return {
    fields,
    isDirty,
    patch: (change: Partial<T>) => drafts.write(key, { ...typed, ...change }),
    clear: () => {
      if (typed) drafts.write(key, null);
    },
  };
}
