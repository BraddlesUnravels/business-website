import type { Diagram, DiagramItem, DiagramLayout, Exhibit } from "./model";
import { connection } from "./validation/connection";
import {
  DiagramExhibitValidationError,
  fail,
  finite,
  isObject,
  object,
  text,
} from "./validation/fields";
import {
  compactBelowPx,
  narrowestCanvasPx,
  requireLegibleText,
  requireSameWords,
} from "./validation/legibility";
import { paint } from "./validation/paint";

export { DiagramExhibitValidationError };

const items = (
  value: unknown,
  diagram: string,
  list: string,
): DiagramItem[] => {
  if (!Array.isArray(value)) fail(diagram, list, "expected an ordered array");
  const itemIds = new Set<string>();
  const result = value.map((rawItem: unknown, itemIndex: number) => {
    const item =
      "kind" in object(rawItem)
        ? paint(rawItem, diagram, itemIndex, list)
        : connection(rawItem, diagram, itemIndex, list);
    if (itemIds.has(item.id))
      fail(
        diagram,
        `${list}[${itemIndex}].id`,
        `duplicate item identifier "${item.id}"`,
      );
    itemIds.add(item.id);
    return item;
  });
  result.forEach((item) => {
    if ("from" in item && item.from !== undefined && !itemIds.has(item.from))
      fail(diagram, list, `missing connection reference "${item.from}"`);
    if ("to" in item && item.to !== undefined && !itemIds.has(item.to))
      fail(diagram, list, `missing connection reference "${item.to}"`);
  });
  return result;
};

/** A canvas and its items; `prefix` names the layout in error paths. */
const layout = (
  value: Record<string, unknown>,
  diagram: string,
  prefix: string,
): DiagramLayout => {
  if (!isObject(value.canvas))
    fail(diagram, `${prefix}canvas`, "expected an object");
  const c = object(value.canvas);
  if (
    !finite(c.x) ||
    !finite(c.y) ||
    !finite(c.width) ||
    !finite(c.height) ||
    c.width <= 0 ||
    c.height <= 0
  )
    fail(
      diagram,
      `${prefix}canvas`,
      "origin and positive dimensions are required",
    );
  return {
    canvas: { x: c.x, y: c.y, width: c.width, height: c.height },
    items: items(value.items, diagram, `${prefix}items`),
  };
};

const note = (value: unknown, diagram: string): Diagram["note"] => {
  if (!isObject(value)) fail(diagram, "note", "expected an object");
  const n = object(value);
  if (!text(n.text))
    fail(diagram, "note.text", "expected non-empty plain text");
  if (
    n.emphasis !== undefined &&
    (!Array.isArray(n.emphasis) || !n.emphasis.every((entry) => text(entry)))
  )
    fail(diagram, "note.emphasis", "emphasis must be plain text entries");
  return {
    text: n.text,
    ...(n.emphasis !== undefined ? { emphasis: n.emphasis as string[] } : {}),
  };
};

const link = (value: unknown, diagram: string): Diagram["link"] => {
  if (value === undefined) return undefined;
  if (!isObject(value)) fail(diagram, "link", "expected an object");
  const l = object(value);
  if (!text(l.label) || !text(l.href))
    fail(diagram, "link", "label and href must be non-empty");
  if (!l.href.startsWith("/") && !l.href.startsWith("https://"))
    fail(
      diagram,
      "link.href",
      "only site-relative paths and HTTPS URLs are allowed",
    );
  return { label: l.label, href: l.href };
};

const diagram = (
  value: unknown,
  diagramIndex: number,
  seenIds: Set<string>,
): Diagram => {
  if (!isObject(value))
    throw new DiagramExhibitValidationError(
      `Diagram ${diagramIndex + 1} must be an object`,
    );
  const d = object(value);
  const id = text(d.id) ? d.id : `diagram-${diagramIndex + 1}`;
  if (!text(d.id)) fail(id, "id", "expected a non-empty identifier");
  if (seenIds.has(id)) fail(id, "id", "duplicate diagram identifier");
  seenIds.add(id);
  if (!text(d.tabLabel)) fail(id, "tabLabel", "expected non-empty plain text");
  if (!text(d.title)) fail(id, "title", "expected non-empty plain text");
  if (!text(d.description))
    fail(id, "description", "expected non-empty plain text");
  const main = layout(d, id, "");
  const compact =
    d.compact === undefined
      ? undefined
      : layout(
          isObject(d.compact)
            ? object(d.compact)
            : fail(id, "compact", "expected an object"),
          id,
          "compact.",
        );
  if (compact) {
    requireSameWords(main, compact, id);
    requireLegibleText(compact, narrowestCanvasPx, id, "compact.items");
    requireLegibleText(main, compactBelowPx, id, "items");
  } else requireLegibleText(main, narrowestCanvasPx, id, "items");
  const diagramNote = note(d.note, id);
  if (!text(d.footerLabel))
    fail(id, "footerLabel", "expected non-empty plain text");
  const diagramLink = link(d.link, id);
  return {
    id,
    tabLabel: d.tabLabel,
    title: d.title,
    description: d.description,
    ...main,
    ...(compact !== undefined ? { compact } : {}),
    note: diagramNote,
    footerLabel: d.footerLabel,
    ...(diagramLink !== undefined ? { link: diagramLink } : {}),
  };
};

export const validateExhibit = (value: unknown): Exhibit => {
  if (!isObject(value))
    throw new DiagramExhibitValidationError("Exhibit must be an object");
  const exhibit = object(value);
  if (!text(exhibit.heading))
    throw new DiagramExhibitValidationError(
      "Exhibit.heading must be non-empty plain text",
    );
  if (exhibit.counter !== undefined && typeof exhibit.counter !== "string")
    throw new DiagramExhibitValidationError(
      "Exhibit.counter must be plain text",
    );
  if (!Array.isArray(exhibit.diagrams))
    throw new DiagramExhibitValidationError(
      "Exhibit.diagrams must be an array",
    );
  const seenIds = new Set<string>();
  return {
    heading: exhibit.heading,
    ...(exhibit.counter !== undefined
      ? { counter: exhibit.counter as string }
      : {}),
    diagrams: exhibit.diagrams.map((raw, diagramIndex) =>
      diagram(raw, diagramIndex, seenIds),
    ),
  };
};
