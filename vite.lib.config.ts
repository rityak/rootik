import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const entryPath = resolve(import.meta.dirname, "src/index.ts");

/** Library build for npm (`dist/`). Ladle uses `vite.config.ts` without lib mode. */
export default defineConfig({
  plugins: [
    react(),
    {
      name: "rootik-css-entry",
      transform(code, id) {
        if (resolve(id) === entryPath) {
          return { code: `import "./styles/styles.css";\n${code}`, map: null };
        }
      },
    },
  ],
  build: {
    lib: {
      entry: entryPath,
      formats: ["es"],
      fileName: "index",
    },
    cssCodeSplit: false,
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        assetFileNames: "styles.css",
      },
    },
    emptyOutDir: true,
    outDir: "dist",
  },
});
