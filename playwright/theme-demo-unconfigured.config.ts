import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, defineConfig, devices } from "@playwright/test";
import {
  headlessShellPath,
  isolationCommand,
} from "./theme-demo-unconfigured-isolation";

// Playwright may clear its output directory. Each invocation owns a new one.
const output = mkdtempSync(join(tmpdir(), "theme-demo-unconfigured-"));

// Route interception alone cannot confine redirects. Apply an OS-level
// outbound network denial to the browser itself, even when invoked directly.
const isolation = isolationCommand();
const executable = headlessShellPath(chromium.executablePath());
const browserWrapper = join(output, "browser-isolated.sh");
const quote = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;
const command = [isolation.executable, ...isolation.args, executable]
  .map(quote)
  .join(" ");
writeFileSync(browserWrapper, `#!/bin/sh\nexec ${command} "$@"\n`, {
  mode: 0o700,
});

export default defineConfig({
  testDir: ".",
  testMatch: "theme-demo-unconfigured.case.ts",
  outputDir: join(output, "results"),
  reporter: [
    ["list"],
    ["html", { outputFolder: join(output, "report"), open: "never" }],
  ],
  workers: 1,
  retries: 0,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:4178",
    serviceWorkers: "block",
    launchOptions: { executablePath: browserWrapper },
  },
});
