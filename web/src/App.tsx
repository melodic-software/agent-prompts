import { AppContext } from "./frame/AppContext.tsx";
import { Layout } from "./Layout.tsx";
import { manifest } from "./library.ts";
import { useAppState } from "./state/useAppState.ts";

export function App() {
  return (
    <AppContext value={useAppState(manifest)}>
      <Layout />
    </AppContext>
  );
}
