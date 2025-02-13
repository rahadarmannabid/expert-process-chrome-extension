import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        inject_react: "src/inject_react.tsx",
      },
      output: {
        entryFileNames: "[name].js", // Ensures files are compiled to JS
      },
    },
  },
  plugins: [react()],
});
