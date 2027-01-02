import { useEffect, useState } from "react";

import type { TermLibrary } from "../domain/termLibrary.ts";

type Loaded = TermLibrary | "loading" | "failed";

let request: Promise<TermLibrary> | null = null;

async function fetchTerms(): Promise<TermLibrary> {
  const response = await fetch(new URL("terms.json", document.baseURI));
  if (!response.ok) throw new Error(`terms.json: ${response.status}`);
  return response.json();
}

export function useTermLibrary(): Loaded {
  const [loaded, setLoaded] = useState<Loaded>("loading");
  useEffect(() => {
    let isOpen = true;
    request ??= fetchTerms();
    void request
      .catch((): Loaded => {
        request = null;
        return "failed";
      })
      .then((next) => {
        if (isOpen) setLoaded(next);
      });
    return () => {
      isOpen = false;
    };
  }, []);
  return loaded;
}
