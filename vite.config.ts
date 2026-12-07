import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Shared Vite config for Ladle; library build lives in `vite.lib.config.ts`. */
export default defineConfig({
  plugins: [react()],
});
