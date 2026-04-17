import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@lib": resolve(__dirname, "src/lib"),
      "@features": resolve(__dirname, "src/features"),
      "@components": resolve(__dirname, "src/components"),
    },
  },
  build: {
    target: "es2020",
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      // UXP provides these modules at runtime — don't bundle them
      external: ["uxp", "premierepro"],
      output: {
        globals: { uxp: "require('uxp')", premierepro: "require('premierepro')" },
      },
    },
  },
  // UXP doesn't have a module system for external scripts the same way,
  // so ensure we inline dependencies
  optimizeDeps: {
    exclude: ["uxp", "premierepro"],
  },
});
