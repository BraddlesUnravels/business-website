import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themeColours, themeColourValue } from "~/theme/theme-colours";

describe("Theme colour names", () => {
  it("should list exactly the --color-* tokens declared in theme.css", () => {
    const theme = readFileSync(
      join(import.meta.dirname, "../../src/theme/theme.css"),
      "utf8",
    );
    expect(themeColours).toEqual(
      Array.from(theme.matchAll(/--color-([a-z0-9-]+)\s*:/g), (m) => m[1]),
    );
  });

  it("should resolve token names, aliases and transparent to CSS values", () => {
    expect(themeColourValue("line-chip")).toBe("var(--color-line-chip)");
    expect(themeColourValue("surface-raised")).toBe(
      "var(--color-surface-raised)",
    );
    expect(themeColourValue("on-brand")).toBe("var(--color-ink-on-brand)");
    expect(themeColourValue("transparent")).toBe("transparent");
    expect(themeColourValue("not-a-token")).toBeUndefined();
  });
});
