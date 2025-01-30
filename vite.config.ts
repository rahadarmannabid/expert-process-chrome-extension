import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        service_worker: "src/service_worker.ts",
        content_script: "src/content_script.tsx",
        content:"src/content.js"
      },
      output: {
        entryFileNames: "[name].js", // Ensures files are compiled to JS
      },
    },
  },
  plugins: [react()],
});
