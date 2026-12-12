import type { DiagramLayout, TextPaint } from "../model";
import { fail } from "./fields";

/** Narrowest canvas region the exhibit supports, in CSS px (a 320px phone). */
export const narrowestCanvasPx = 256;
/**
 * A diagram with a compact layout shows it while its canvas region is
 * narrower than this, in CSS px. Must match `@min-[25rem]` in diagram-canvas.
 */
export const compactBelowPx = 400;
/** Smallest rendered diagram text, in CSS px, at any supported width. */
export const minimumTextPx = 10;

const texts = (layout: DiagramLayout) =>
  layout.items.filter(
    (item): item is TextPaint => "kind" in item && item.kind === "text",
  );

/** Every text in the layout renders at the minimum size or larger when the canvas is `narrowestPx` wide. */
export const requireLegibleText = (
  layout: DiagramLayout,
  narrowestPx: number,
  diagram: string,
  list: string,
) => {
  layout.items.forEach((item, index) => {
    if (!("kind" in item) || item.kind !== "text") return;
    const rendered = (item.geometry.size * narrowestPx) / layout.canvas.width;
    if (rendered < minimumTextPx)
      fail(
        diagram,
        `${list}[${index}].geometry.size`,
        `text renders at ${rendered.toFixed(1)}px at a ${narrowestPx}px canvas, below the ${minimumTextPx}px minimum; enlarge it or add a compact layout`,
      );
  });
};

const words = (layout: DiagramLayout) =>
  texts(layout)
    .flatMap((item) => item.geometry.text.split(/\s+/))
    .filter(Boolean)
    .sort();

/** A compact layout may rearrange and re-wrap text but not change it. */
export const requireSameWords = (
  wide: DiagramLayout,
  compact: DiagramLayout,
  diagram: string,
) => {
  if (words(wide).join(" ") !== words(compact).join(" "))
    fail(
      diagram,
      "compact.items",
      "a compact layout must show the same words as the main layout",
    );
};
