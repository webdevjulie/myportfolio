import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Vercel serves the site at the domain root; do not use the old GitHub Pages subpath.
  output: "static",

  devToolbar: {
    enabled: false,
  },

  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },
});
