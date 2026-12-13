import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const rawBase = env.VITE_BASE_PATH?.trim();
  const base = rawBase && rawBase.length > 0 ? rawBase : "./";

  return {
    base,
    plugins: [react()],
    build: {
      outDir: "dist",
      emptyOutDir: true,
      sourcemap: false,
    },
  };
});
