const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function idOf(entry: unknown): unknown {
  if (Array.isArray(entry)) return undefined;
  return isRecord(entry) ? (entry.id ?? entry.slug ?? entry.name) : entry;
}

function hasOwnIds(list: readonly unknown[]): boolean {
  const ids = list.filter((entry) => typeof entry === "object").map(idOf);
  return !ids.includes(undefined) && new Set(ids).size === ids.length;
}

const allKeys = (...records: readonly Record<string, unknown>[]): string[] =>
  Array.from(new Set(records.flatMap((record) => Object.keys(record))));

export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((entry, index) => sameValue(entry, b[index]));
  }
  if (isRecord(a) && isRecord(b)) return allKeys(a, b).every((key) => sameValue(a[key], b[key]));
  return false;
}

export function keepIdentity<T>(prev: T, next: T): T;
export function keepIdentity(prev: unknown, next: unknown): unknown {
  if (sameValue(prev, next)) return prev;
  if (Array.isArray(prev) && Array.isArray(next)) {
    const known = new Map(prev.map((entry) => [idOf(entry), entry]));
    return next.map((entry) => keepIdentity(known.get(idOf(entry)), entry));
  }
  if (isRecord(prev) && isRecord(next)) {
    return Object.fromEntries(
      Object.entries(next).map(([key, value]) => [key, keepIdentity(prev[key], value)]),
    );
  }
  return next;
}

export function applyChange<T>(from: T, to: T, onto: T): T;
export function applyChange(from: unknown, to: unknown, onto: unknown): unknown {
  if (sameValue(from, to)) return onto;
  if (sameValue(from, onto)) return to;
  if (Array.isArray(from) && Array.isArray(to) && Array.isArray(onto)) {
    if (![from, to, onto].every(hasOwnIds)) return to;
    const before = new Map(from.map((entry) => [idOf(entry), entry]));
    const after = new Map(to.map((entry) => [idOf(entry), entry]));
    const present = new Set(onto.map(idOf));
    const kept = onto.flatMap((entry) => {
      const id = idOf(entry);
      if (!before.has(id)) return [entry];
      return after.has(id) ? [applyChange(before.get(id), after.get(id), entry)] : [];
    });
    const added = to.filter((entry) => !before.has(idOf(entry)) && !present.has(idOf(entry)));
    return [...kept, ...added];
  }
  if (isRecord(from) && isRecord(to) && isRecord(onto)) {
    return Object.fromEntries(
      allKeys(onto, to)
        .map((key) => [key, applyChange(from[key], to[key], onto[key])] as const)
        .filter(([, value]) => value !== undefined),
    );
  }
  return to;
}
