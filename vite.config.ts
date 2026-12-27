import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Relative paths, so the build runs from any folder (GitHub Pages serves it from a sub-path).
  base: "./",
  plugins: [react(), tailwindcss()],
});
