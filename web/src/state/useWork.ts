import { useEffect, useState, useSyncExternalStore } from "react";

import { createWorkStore } from "./workStore.ts";

export type Session = ReturnType<typeof useWork>;

export function useWork() {
  const [store] = useState(createWorkStore);
  useEffect(() => store.connect(), [store]);
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { store, ...snapshot };
}
