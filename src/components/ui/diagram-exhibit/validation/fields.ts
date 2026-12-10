import type { PaintStyle, Point } from "../model";
import { isThemeColour } from "~/theme/theme-colours";

export class DiagramExhibitValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DiagramExhibitValidationError";
  }
}

const hexColour =
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export const isObject = (value: unknown) =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const object = (value: unknown): Record<string, unknown> =>
  isObject(value) ? (value as Record<string, unknown>) : {};
export const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
export const opacity = (value: unknown): value is number =>
  finite(value) && value >= 0 && value <= 1;
export const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export function fail(diagram: string, field: string, detail: string): never {
  throw new DiagramExhibitValidationError(
    `Invalid diagram "${diagram}" at ${field}: ${detail}`,
  );
}

export const colour = (
  value: unknown,
  diagram: string,
  field: string,
): string => {
  if (
    typeof value !== "string" ||
    (!isThemeColour(value) && !hexColour.test(value))
  )
    fail(diagram, field, "unsupported or invalid colour");
  return value;
};

const optionalOpacity = (
  value: unknown,
  diagram: string,
  field: string,
): number | undefined => {
  if (value === undefined) return undefined;
  if (!opacity(value))
    fail(diagram, field, "opacity must be finite and between 0 and 1");
  return value;
};

export const point = (
  value: unknown,
  diagram: string,
  field: string,
): Point => {
  if (
    !Array.isArray(value) ||
    value.length !== 2 ||
    !value.every((entry: unknown) => finite(entry))
  )
    fail(diagram, field, "point must contain two finite coordinates");
  return [value[0] as number, value[1] as number];
};

export const paintStyle = (
  value: unknown,
  diagram: string,
  field: string,
): PaintStyle | undefined => {
  if (value === undefined) return undefined;
  if (!isObject(value)) fail(diagram, field, "expected an object");
  const r = object(value);
  const result: PaintStyle = {};
  if (r.fill !== undefined)
    result.fill = colour(r.fill, diagram, `${field}.fill`);
  if (r.fillOpacity !== undefined)
    result.fillOpacity = optionalOpacity(
      r.fillOpacity,
      diagram,
      `${field}.fillOpacity`,
    );
  if (r.stroke !== undefined)
    result.stroke = colour(r.stroke, diagram, `${field}.stroke`);
  if (r.strokeOpacity !== undefined)
    result.strokeOpacity = optionalOpacity(
      r.strokeOpacity,
      diagram,
      `${field}.strokeOpacity`,
    );
  if (r.text !== undefined)
    result.text = colour(r.text, diagram, `${field}.text`);
  if (r.textOpacity !== undefined)
    result.textOpacity = optionalOpacity(
      r.textOpacity,
      diagram,
      `${field}.textOpacity`,
    );
  if (r.width !== undefined) {
    if (!finite(r.width) || r.width < 0)
      fail(diagram, `${field}.width`, "width must be finite and non-negative");
    result.width = r.width;
  }
  if (r.dash !== undefined) {
    if (
      !Array.isArray(r.dash) ||
      r.dash.length === 0 ||
      !r.dash.every((entry) => finite(entry) && entry >= 0)
    )
      fail(diagram, `${field}.dash`, "dash must be a non-negative sequence");
    result.dash = r.dash as number[];
  }
  return result;
};
