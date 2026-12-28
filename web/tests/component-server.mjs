import { after } from "node:test";
import { fileURLToPath } from "node:url";

import { createServer } from "vite";

export function startComponentServer() {
  const started = createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: false,
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  after(async () => (await started).close());
  return async (file) => (await started).ssrLoadModule(`/src/components/${file}.tsx`);
}
