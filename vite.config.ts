/**
 * Base Vite config.
 * Adapter configs load and extend this file during production builds.
 */
/// <reference types="vitest/config" />
import { fileURLToPath } from "node:url";
import { qwikVite } from "@builder.io/qwik/optimizer";
import { qwikCity } from "@builder.io/qwik-city/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type UserConfig } from "vite";
import { partytownVite } from "@qwik.dev/partytown/utils";
import tsconfigPaths from "vite-tsconfig-paths";
import pkg from "./package.json";
import { ssrAssets } from "./src/config/ssr-assets";
import { PARTYTOWN_LIBRARY_PATH } from "./src/config/partytown";
import { join } from "path";
type PkgDep = Record<string, string>;
const { dependencies = {}, devDependencies = {} } = pkg as {
  dependencies?: PkgDep;
  devDependencies?: PkgDep;
};
function errorOnDuplicatesPkgDeps(
  devDependencies: PkgDep,
  dependencies: PkgDep,
) {
  const duplicateDeps = Object.keys(devDependencies).filter(
    (dep) => dependencies[dep],
  );
  const qwikPkg = Object.keys(dependencies).filter((value) =>
    /qwik/i.test(value),
  );
  if (qwikPkg.length > 0) {
    throw new Error(
      `Move qwik packages ${qwikPkg.join(", ")} to devDependencies`,
    );
  }
  if (duplicateDeps.length > 0) {
    throw new Error(
      `The dependency "${duplicateDeps.join(", ")}" is listed in both "devDependencies" and "dependencies". Move duplicated dependencies to "devDependencies" only.`,
    );
  }
}
errorOnDuplicatesPkgDeps(devDependencies, dependencies);
/**
 * Vite normally starts from index.html, but the qwikCity plugin starts at
 * src/entry.ssr.tsx instead.
 *
 * Unit tests do not need qwikCity. Leaving it
 * enabled makes Vite SSR-load route modules (layout.tsx and friends); those
 * async loads race server teardown and log:
 *   transport was disconnected, cannot call "fetchModule"
 */

export default defineConfig(({ mode }): UserConfig => {
  const __dirname = fileURLToPath(new URL(".", import.meta.url));
  const isVitest = mode === "test" || process.env.VITEST === "true";
  const useQwikCity = !isVitest;
  return {
    envPrefix: ["VITE_", "PUBLIC_"],
    plugins: [
      ...(useQwikCity
        ? [
            qwikCity({ trailingSlash: false }),
            partytownVite({
              dest: fileURLToPath(
                new URL(`./dist${PARTYTOWN_LIBRARY_PATH}`, import.meta.url),
              ),
            }),
          ]
        : [
            // Retain real image metadata in content tests without starting routes.
            ...qwikCity({ trailingSlash: false }).slice(1),
          ]),
      qwikVite({ disableFontPreload: true }),
      ssrAssets(),
      tsconfigPaths({ root: "." }),
      tailwindcss(),
      partytownVite({ dest: join(__dirname, "dist", "~partytown") }),
    ],
    optimizeDeps: {
      exclude: [],
    },
    server: {
      headers: {
        "Cache-Control": "public, max-age=0",
      },
    },
    preview: {
      headers: {
        "Cache-Control": "public, max-age=600",
      },
    },
    define: isVitest
      ? {
          "globalThis.qTest": true,
          "globalThis.qDev": true,
        }
      : undefined,
    test: {
      name: "unit",
      include: ["test/**/*.{test,spec}.{ts,tsx}"],
      environment: "node",
      css: false,
      coverage: {
        provider: "v8",
        reporter: ["text", "html"],
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/entry.*.tsx",
          "src/root.tsx",
          "src/routes/**",
          "src/**/*.d.ts",
        ],
      },
    },
  };
});
