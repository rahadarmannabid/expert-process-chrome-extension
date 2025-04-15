import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        inject_react: "src/inject_react.tsx",
      },
      output: {
        // Output entry files (JS) in the root folder.
        entryFileNames: "[name].js",
        // Output dynamic chunks in the root folder.
        chunkFileNames: "[name].js",
        // Output assets (CSS, images, etc.) in the root folder.
        assetFileNames: "[name].[ext]",
      },
    },
  },
});
