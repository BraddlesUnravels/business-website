/**
 * Names of the `--color-*` tokens in src/theme/theme.css. A unit test keeps
 * this list identical to the theme, so diagram data can use any token by name.
 */
export const themeColours = [
  "canvas",
  "canvas-soft",
  "canvas-fade",
  "canvas-glow",
  "surface",
  "surface-raised",
  "surface-card",
  "surface-project",
  "surface-diagram",
  "surface-feature-start",
  "surface-feature-end",
  "surface-card-hover",
  "surface-chip",
  "ink",
  "ink-soft",
  "ink-muted",
  "ink-nav",
  "ink-on-brand",
  "line",
  "line-header",
  "line-action",
  "line-chip",
  "line-feature",
  "line-project",
  "line-card-hover",
  "brand",
  "brand-hover",
  "brand-muted",
  "brand-bright",
  "accent",
  "success",
] as const;

export type ThemeColour = (typeof themeColours)[number];

const tokens = new Set<string>(themeColours);
const aliases: Record<string, string> = { "on-brand": "ink-on-brand" };

const tokenName = (name: string) => aliases[name] ?? name;

export const isThemeColour = (name: string) =>
  name === "transparent" || tokens.has(tokenName(name));

/** CSS value for a theme colour name, or undefined for anything else. */
export const themeColourValue = (name: string) => {
  if (name === "transparent") return name;
  return tokens.has(tokenName(name))
    ? `var(--color-${tokenName(name)})`
    : undefined;
};
