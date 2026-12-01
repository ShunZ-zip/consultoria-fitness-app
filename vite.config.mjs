import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  build: { outDir: "dist/client" },
  resolve: {
    alias: {
      "next/link": fileURLToPath(new URL("./src/site-link.tsx", import.meta.url)),
      "next/navigation": fileURLToPath(new URL("./src/site-navigation.ts", import.meta.url)),
    },
  },
});

