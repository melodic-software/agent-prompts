import { keepIdentity } from "../domain/changes.ts";
import { readText, type StorageWriteResult, writeText } from "./storage.ts";

type Update<T> = (value: T) => T;

interface StoredValue<T> {
  readonly get: () => T;
  readonly getSaved: () => T;
  readonly refresh: () => T;
  readonly change: (update: Update<T>) => StorageWriteResult;
  readonly saveLess: (less: T, complete: Update<T>) => boolean;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function createStoredValue<T>(key: string, read: (raw: unknown) => T): StoredValue<T> {
  let text = readText(key);
  let saved = read(parseJson(text));
  let value = saved;
  let pending: readonly Update<T>[] = [];

  function refresh(): T {
    const latest = readText(key);
    if (latest !== text) {
      text = latest;
      saved = keepIdentity(saved, read(parseJson(latest)));
    }
    const replayed = pending.reduce((before, update) => update(before), saved);
    value = keepIdentity(saved, replayed);
    return value;
  }

  function write(next: T): StorageWriteResult {
    const written = JSON.stringify(next);
    const result = writeText(key, written);
    if (result.ok) {
      text = written;
      saved = next;
    }
    return result;
  }

  function change(update: Update<T>): StorageWriteResult {
    if (update(refresh()) !== value) pending = [...pending, update];
    const next = refresh();
    const result: StorageWriteResult = next === saved ? { ok: true } : write(next);
    if (result.ok) pending = [];
    return result;
  }

  function saveLess(less: T, complete: Update<T>): boolean {
    if (!write(less).ok) return false;
    pending = [complete];
    return true;
  }

  return { get: () => value, getSaved: () => saved, refresh, change, saveLess };
}

export function watchStorage(keys: readonly string[], onNews: () => void): () => void {
  const onStorage = ({ key }: StorageEvent) => {
    if (key === null || keys.includes(key)) onNews();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", onNews);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", onNews);
  };
}
