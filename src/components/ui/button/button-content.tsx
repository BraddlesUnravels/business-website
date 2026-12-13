import { Fragment, type JSXOutput } from "@builder.io/qwik";

/**
 * Icons are decorative and non-interactive; icon-only controls need a label.
 * Opaque components and CSS can hide content that structural checks cannot inspect.
 */
type Icons = {
  "start-icons"?: JSXOutput;
  "end-icon"?: JSXOutput;
};

export type ButtonContent = Icons &
  (
    | { text: string; "aria-label"?: string }
    | ({
        text?: never;
        "aria-label": string;
      } & ({ "start-icons": JSXOutput } | { "end-icon": JSXOutput }))
  );

const graphicalAttributes: Record<string, readonly string[]> = {
  path: ["d"],
  circle: ["r"],
  ellipse: ["rx", "ry"],
  rect: ["width", "height"],
  line: ["x1", "y1", "x2", "y2"],
  polyline: ["points"],
  polygon: ["points"],
  use: ["href", "xlink:href"],
  image: ["href", "xlink:href"],
  img: ["src"],
};

const nonRenderingSvgElements = new Set([
  "title",
  "desc",
  "metadata",
  "defs",
  "symbol",
  "clipPath",
  "mask",
  "pattern",
  "marker",
  "linearGradient",
  "radialGradient",
  "filter",
  "style",
  "script",
]);

const dimensionAttributes: Record<string, readonly string[]> = {
  svg: ["width", "height"],
  circle: ["r"],
  ellipse: ["rx", "ry"],
  rect: ["width", "height"],
  image: ["width", "height"],
};

const attribute = (props: unknown, name: string): unknown => {
  if (!props || typeof props !== "object" || !(name in props)) return undefined;
  return Object.entries(props).find(([key]) => key === name)?.[1];
};

const hasAttribute = (props: unknown, name: string): boolean => {
  const value = attribute(props, name);
  return typeof value === "number"
    ? value !== 0
    : typeof value === "string" && value.trim().length > 0;
};

const nonPositiveDimension = (value: unknown): boolean => {
  if (typeof value === "number") return value <= 0;
  if (typeof value !== "string") return false;
  const dimension = value
    .trim()
    .match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?:[a-z%]+)?$/i);
  return dimension !== null && Number(dimension[1]) <= 0;
};

const hasIcon = (icon: unknown): boolean => {
  if (Array.isArray(icon)) return icon.some(hasIcon);
  if (typeof icon === "string") return icon.trim().length > 0;
  if (typeof icon === "number") return true;
  if (!icon || typeof icon !== "object" || !("type" in icon)) return false;
  if (typeof icon.type === "function" && icon.type !== Fragment) return true;
  if (typeof icon.type === "string") {
    if (nonRenderingSvgElements.has(icon.type)) return false;
    const get = (name: string) =>
      ("props" in icon ? attribute(icon.props, name) : undefined) ??
      ("immutableProps" in icon
        ? attribute(icon.immutableProps, name)
        : undefined);
    if (icon.type === "svg") {
      const viewBox = get("viewBox");
      if (typeof viewBox === "string") {
        const values = viewBox
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        if (
          values.length === 4 &&
          values.every(Number.isFinite) &&
          (values[2]! <= 0 || values[3]! <= 0)
        ) {
          return false;
        }
      }
    }
    const dimensions = dimensionAttributes[icon.type] ?? [];
    if (dimensions.some((name) => nonPositiveDimension(get(name)))) {
      return false;
    }
    const attributes = graphicalAttributes[icon.type];
    if (attributes) {
      const has = (name: string) =>
        ("props" in icon && hasAttribute(icon.props, name)) ||
        ("immutableProps" in icon && hasAttribute(icon.immutableProps, name));
      return icon.type === "ellipse" || icon.type === "rect"
        ? attributes.every(has)
        : attributes.some(has);
    }
  }
  return "children" in icon && hasIcon(icon.children);
};

export const renderButtonContent = ({
  text,
  "start-icons": startIcons,
  "end-icon": endIcon,
  "aria-label": ariaLabel,
}: Icons & { text?: string; "aria-label"?: string }) => {
  if (text !== undefined && !text.trim()) {
    throw new Error("Button text must not be empty.");
  }
  if (
    text === undefined &&
    (!ariaLabel?.trim() || (!hasIcon(startIcons) && !hasIcon(endIcon)))
  ) {
    throw new Error(
      "Icon-only buttons require an icon and an accessible label.",
    );
  }
  if (ariaLabel !== undefined && !ariaLabel.trim()) {
    throw new Error("Button accessible label must not be empty.");
  }

  return (
    <>
      {hasIcon(startIcons) && <span aria-hidden="true">{startIcons}</span>}
      {text}
      {hasIcon(endIcon) && <span aria-hidden="true">{endIcon}</span>}
    </>
  );
};
