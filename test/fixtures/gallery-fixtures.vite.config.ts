import { fileURLToPath } from "node:url";
import { qwikVite } from "@builder.io/qwik/optimizer";
import { qwikCity } from "@builder.io/qwik-city/vite";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    qwikCity({
      routesDir: fileURLToPath(new URL("./gallery-routes", import.meta.url)),
      trailingSlash: false,
    }),
    qwikVite({ disableFontPreload: true }),
    tsconfigPaths({ root: "." }),
    tailwindcss(),
  ],
  ssr: { noExternal: true },
  server: { host: "127.0.0.1", port: 4179, strictPort: true },
});
