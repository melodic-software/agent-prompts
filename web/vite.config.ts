import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const { VITE_BASE_PATH } = loadEnv(mode, ".", "VITE_");
  const base = VITE_BASE_PATH?.trim() || "./";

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
