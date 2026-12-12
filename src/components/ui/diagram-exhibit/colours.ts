import type { PaintStyle } from "./model";
import { themeColourValue } from "~/theme/theme-colours";

const resolveColour = (colour: string | undefined, fallback: string) =>
  colour === undefined ? fallback : (themeColourValue(colour) ?? colour);

export const paintColour = (
  style: PaintStyle | undefined,
  kind: "fill" | "stroke" | "text",
  fallback: string,
) => resolveColour(style?.[kind], fallback);

export const paintOpacity = (
  style: PaintStyle | undefined,
  kind: "fillOpacity" | "strokeOpacity" | "textOpacity",
) => style?.[kind] ?? 1;
