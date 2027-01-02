import { useEffect, useState } from "react";

import type { Term, TermDetails, TermLibrary } from "../domain/termLibrary.ts";

type Loaded<T> = T | "loading" | "failed";

const loaded = new Map<string, unknown>();
const requests = new Map<string, Promise<unknown>>();

async function fetchJson(file: string): Promise<unknown> {
  const response = await fetch(new URL(file, document.baseURI));
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.json();
}

async function load(file: string): Promise<unknown> {
  if (loaded.has(file)) return loaded.get(file);
  const request = requests.get(file) ?? fetchJson(file);
  requests.set(file, request);
  try {
    loaded.set(file, await request);
    return loaded.get(file);
  } catch {
    return "failed";
  } finally {
    requests.delete(file);
  }
}

function useLoaded<T>(file: string): Loaded<T> {
  const [value, setValue] = useState(() => (loaded.get(file) ?? "loading") as Loaded<T>);
  useEffect(() => {
    let isOpen = true;
    void load(file).then((answer) => {
      if (isOpen) setValue(answer as Loaded<T>);
    });
    return () => {
      isOpen = false;
    };
  }, [file]);
  return value;
}

export const useTermLibrary = (): Loaded<TermLibrary> => useLoaded<TermLibrary>("terms.json");

export function useTermDetails({ term, list }: Term): Loaded<TermDetails> {
  const details = useLoaded<Readonly<Record<string, TermDetails>>>(`terms/${list}.json`);
  return typeof details === "string" ? details : (details[term] ?? "failed");
}
