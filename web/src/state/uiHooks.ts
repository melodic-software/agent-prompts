import { sameValue } from "../domain/changes.ts";

export interface DraftStore {
  readonly values: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly write: (key: string, draft: Readonly<Record<string, unknown>> | null) => void;
}

export function useDraft<T extends object>(drafts: DraftStore, key: string, initial: T) {
  const typed = drafts.values[key] as Partial<T> | undefined;
  const fields: T = typed ? { ...initial, ...typed } : initial;
  return {
    fields,
    patch: (change: Partial<T>) => {
      const changed = Object.entries({ ...typed, ...change }).filter(
        ([field, value]) => !sameValue(value, initial[field as keyof T]),
      );
      drafts.write(key, changed.length > 0 ? Object.fromEntries(changed) : null);
    },
    clear: () => {
      if (typed) drafts.write(key, null);
    },
  };
}
