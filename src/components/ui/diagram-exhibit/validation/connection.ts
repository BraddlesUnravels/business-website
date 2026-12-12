import type { Arrow, Connection, Point } from "../model";
import {
  fail,
  finite,
  isObject,
  object,
  paintStyle,
  point,
  text,
} from "./fields";

const finiteTuple = (value: unknown, length: number) =>
  Array.isArray(value) &&
  value.length === length &&
  value.every((entry) => finite(entry));

const arrow = (value: unknown, diagram: string, field: string): Arrow => {
  if (!isObject(value)) fail(diagram, field, "expected an object");
  const a = object(value);
  if (!finiteTuple(a.viewBox, 4))
    fail(
      diagram,
      `${field}.viewBox`,
      "viewBox must contain four finite values",
    );
  if (!finiteTuple(a.ref, 2))
    fail(diagram, `${field}.ref`, "ref must contain two finite coordinates");
  if (
    !Array.isArray(a.dimensions) ||
    a.dimensions.length !== 2 ||
    !a.dimensions.every((entry) => finite(entry) && entry > 0)
  )
    fail(diagram, `${field}.dimensions`, "dimensions must be positive");
  if (a.orient !== "auto" && !finite(a.orient))
    fail(diagram, `${field}.orient`, "orient must be auto or finite");
  if (a.units !== "strokeWidth" && a.units !== "userSpaceOnUse")
    fail(diagram, `${field}.units`, "invalid marker units");
  if (!Array.isArray(a.points) || a.points.length !== 3)
    fail(diagram, `${field}.points`, "arrow requires three points");
  const points = a.points.map((entry: unknown, pointIndex: number) =>
    point(entry, diagram, `${field}.points[${pointIndex}]`),
  ) as [Point, Point, Point];
  const style = paintStyle(a.style, diagram, `${field}.style`);
  const viewBox = a.viewBox as number[];
  const ref = a.ref as number[];
  const dimensions = a.dimensions as number[];
  return {
    viewBox: [viewBox[0], viewBox[1], viewBox[2], viewBox[3]],
    ref: [ref[0], ref[1]],
    dimensions: [dimensions[0], dimensions[1]],
    orient: a.orient as "auto" | number,
    units: a.units as "strokeWidth" | "userSpaceOnUse",
    points,
    ...(style !== undefined ? { style } : {}),
  };
};

export const connection = (
  value: unknown,
  diagram: string,
  index: number,
  list = "items",
): Connection => {
  const r = object(value);
  const field = `${list}[${index}]`;
  if (!text(r.id))
    fail(diagram, `${field}.id`, "expected a non-empty identifier");
  if (!Array.isArray(r.points) || r.points.length < 2)
    fail(diagram, `${field}.points`, "at least two points are required");
  const points = r.points.map((entry: unknown, pointIndex: number) =>
    point(entry, diagram, `${field}.points[${pointIndex}]`),
  );
  for (let i = 1; i < points.length; i += 1)
    if (points[i][0] === points[i - 1][0] && points[i][1] === points[i - 1][1])
      fail(diagram, `${field}.points[${i}]`, "consecutive points must differ");
  if (r.from !== undefined && !text(r.from))
    fail(diagram, `${field}.from`, "expected a non-empty item identifier");
  if (r.to !== undefined && !text(r.to))
    fail(diagram, `${field}.to`, "expected a non-empty item identifier");
  const result: Connection = {
    id: r.id,
    points,
    ...(r.from !== undefined ? { from: r.from as string } : {}),
    ...(r.to !== undefined ? { to: r.to as string } : {}),
  };
  const style = paintStyle(r.style, diagram, `${field}.style`);
  if (style !== undefined) result.style = style;
  if (r.arrow !== undefined)
    result.arrow = arrow(r.arrow, diagram, `${field}.arrow`);
  return result;
};
