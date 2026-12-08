import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Where the site lives. GitHub Pages serves it at ericcflem.github.io/mygames/,
 * so everything is built under /mygames/. A Windows app build can pass
 * BASE_PATH=/ instead.
 */
const base = process.env.BASE_PATH ?? "/mygames/";

export default defineConfig(() => ({
  base,
  server: { port: 8080 },
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    // Pre-render the one page at build time: the output is plain HTML/CSS/JS files, no server needed.
    tanstackStart({ prerender: { enabled: true, crawlLinks: false } }),
    viteReact(),
  ],
}));
