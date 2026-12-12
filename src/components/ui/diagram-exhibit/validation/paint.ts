import type { Paint } from "../model";
import { fail, finite, isObject, object, paintStyle, text } from "./fields";

type Geometry = Record<string, unknown>;

const rectGeometry = (g: Geometry, diagram: string, field: string) => {
  if (
    !finite(g.x) ||
    !finite(g.y) ||
    !finite(g.width) ||
    !finite(g.height) ||
    g.width <= 0 ||
    g.height <= 0
  )
    fail(diagram, `${field}.geometry`, "invalid rectangle geometry");
  if (g.radius !== undefined && (!finite(g.radius) || g.radius < 0))
    fail(diagram, `${field}.geometry.radius`, "radius must be non-negative");
  return {
    x: g.x,
    y: g.y,
    width: g.width,
    height: g.height,
    ...(g.radius !== undefined ? { radius: g.radius as number } : {}),
  };
};

const circleGeometry = (g: Geometry, diagram: string, field: string) => {
  if (!finite(g.cx) || !finite(g.cy) || !finite(g.r) || g.r <= 0)
    fail(diagram, `${field}.geometry`, "invalid circle geometry");
  return { cx: g.cx, cy: g.cy, r: g.r };
};

const textGeometry = (g: Geometry, diagram: string, field: string) => {
  if (
    !finite(g.x) ||
    !finite(g.y) ||
    !text(g.text) ||
    !text(g.family) ||
    !finite(g.size) ||
    g.size <= 0
  )
    fail(diagram, `${field}.geometry`, "invalid text geometry");
  if (
    g.weight !== undefined &&
    g.weight !== "normal" &&
    g.weight !== "bold" &&
    (!finite(g.weight) || g.weight <= 0)
  )
    fail(diagram, `${field}.geometry.weight`, "invalid text weight");
  if (g.letterSpacing !== undefined && !finite(g.letterSpacing))
    fail(
      diagram,
      `${field}.geometry.letterSpacing`,
      "letter spacing must be finite",
    );
  if (
    g.anchor !== undefined &&
    g.anchor !== "start" &&
    g.anchor !== "middle" &&
    g.anchor !== "end"
  )
    fail(diagram, `${field}.geometry.anchor`, "invalid text anchor");
  return {
    x: g.x,
    y: g.y,
    text: g.text,
    family: g.family,
    size: g.size,
    ...(g.weight !== undefined
      ? { weight: g.weight as number | "normal" | "bold" }
      : {}),
    ...(g.letterSpacing !== undefined
      ? { letterSpacing: g.letterSpacing as number }
      : {}),
    ...(g.anchor !== undefined
      ? { anchor: g.anchor as "start" | "middle" | "end" }
      : {}),
  };
};

export const paint = (
  value: unknown,
  diagram: string,
  index: number,
  list = "items",
): Paint => {
  const r = object(value);
  const field = `${list}[${index}]`;
  if (!text(r.id))
    fail(diagram, `${field}.id`, "expected a non-empty identifier");
  if (!isObject(r.geometry))
    fail(diagram, `${field}.geometry`, "expected an object");
  const g = object(r.geometry);
  const style = paintStyle(r.style, diagram, `${field}.style`);
  const optionalStyle = style !== undefined ? { style } : {};
  if (r.kind === "rect")
    return {
      id: r.id,
      kind: "rect",
      geometry: rectGeometry(g, diagram, field),
      ...optionalStyle,
    };
  if (r.kind === "circle")
    return {
      id: r.id,
      kind: "circle",
      geometry: circleGeometry(g, diagram, field),
      ...optionalStyle,
    };
  if (r.kind === "text")
    return {
      id: r.id,
      kind: "text",
      geometry: textGeometry(g, diagram, field),
      ...optionalStyle,
    };
  return fail(
    diagram,
    `${field}.kind`,
    `unsupported paint kind "${String(r.kind)}"`,
  );
};
