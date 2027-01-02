import { useEffect, useState } from "react";

import type { Term, TermDetails, TermLibrary } from "../domain/termLibrary.ts";

type Loaded<T> = T | "loading" | "failed";

const requests = new Map<string, Promise<unknown>>();

async function fetchJson(file: string): Promise<unknown> {
  const response = await fetch(new URL(file, document.baseURI));
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.json();
}

async function load<T>(file: string): Promise<Loaded<T>> {
  const request = requests.get(file) ?? fetchJson(file);
  requests.set(file, request);
  try {
    return (await request) as T;
  } catch {
    requests.delete(file);
    return "failed";
  }
}

function useTermFile<T>(file: string): Loaded<T> {
  const [answer, setAnswer] = useState<{ readonly file: string; readonly value: Loaded<T> }>();
  useEffect(() => {
    let isOpen = true;
    void load<T>(file).then((value) => {
      if (isOpen) setAnswer({ file, value });
    });
    return () => {
      isOpen = false;
    };
  }, [file]);
  return answer?.file === file ? answer.value : "loading";
}

export const useTermLibrary = (): Loaded<TermLibrary> => useTermFile<TermLibrary>("terms.json");

export function useTermDetails({ term, list }: Term): Loaded<TermDetails> {
  const details = useTermFile<Readonly<Record<string, TermDetails>>>(`terms/${list}.json`);
  return typeof details === "string" ? details : (details[term] ?? "failed");
}
