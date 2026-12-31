import { createContext, useContext } from "react";

import type { useAppState } from "../state/useAppState.ts";

export type App = ReturnType<typeof useAppState>;

export const AppContext = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp needs an AppContext around it");
  return app;
}
