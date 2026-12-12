import type { GalleryItem } from "./gallery-items";

const BASIS = 512;
const PEEK_MIN = 44;
const NEIGHBOUR_SCALE = 0.9;
const ACTIVE_FLOOR = 0.75;
const OVERLAP_START = 0.35;
const MAX_PEEK_WIDTH = 352;
const STACK_BUCKETS = [280, 320, 360] as const;

export type StackBucket = (typeof STACK_BUCKETS)[number];

export type GalleryGeometry = {
  minAspectRatio: number;
  activeAspectRatio: number;
  stackThreshold: StackBucket;
  canStack: boolean;
  minimumStackHeight: number;
  neighbourScale: number;
  overlapStart: number;
  neighbours: Array<{ index: number; side: "left" | "right" }>;
};

const aspectRatio = (item: GalleryItem): number => item.w / item.h;

const soloWidthThreshold = (ratio: number): number =>
  Math.min(ACTIVE_FLOOR * BASIS * ratio + PEEK_MIN * 2, MAX_PEEK_WIDTH);

export const galleryStackThreshold = (
  items: readonly GalleryItem[],
): StackBucket => {
  const requiredWidth = Math.max(
    0,
    ...items.map((item) => soloWidthThreshold(aspectRatio(item))),
  );
  return (
    STACK_BUCKETS.find((bucket) => bucket >= requiredWidth) ??
    STACK_BUCKETS[STACK_BUCKETS.length - 1]
  );
};

export const galleryGeometry = (
  items: readonly GalleryItem[],
  activeIndex: number,
): GalleryGeometry => {
  const validIndex =
    items.length === 0
      ? 0
      : Math.min(Math.max(activeIndex, 0), items.length - 1);
  const active = items[validIndex];
  const minAspectRatio =
    items.length === 0 ? 1 : Math.min(...items.map(aspectRatio));

  return {
    minAspectRatio,
    activeAspectRatio: active ? aspectRatio(active) : 1,
    stackThreshold: galleryStackThreshold(items),
    canStack: NEIGHBOUR_SCALE * BASIS * minAspectRatio >= PEEK_MIN,
    minimumStackHeight: Math.ceil(
      PEEK_MIN / (NEIGHBOUR_SCALE * minAspectRatio),
    ),
    neighbourScale: NEIGHBOUR_SCALE,
    overlapStart: OVERLAP_START,
    neighbours: [
      ...(validIndex > 0
        ? [{ index: validIndex - 1, side: "left" as const }]
        : []),
      ...(validIndex < items.length - 1
        ? [{ index: validIndex + 1, side: "right" as const }]
        : []),
    ],
  };
};

export const galleryKeyTarget = (
  key: string,
  activeIndex: number,
  itemCount: number,
  modifiers: { altKey?: boolean; ctrlKey?: boolean; metaKey?: boolean } = {},
): number | undefined => {
  if (modifiers.altKey || modifiers.ctrlKey || modifiers.metaKey) {
    return undefined;
  }

  const nextIndex =
    key === "ArrowLeft"
      ? activeIndex - 1
      : key === "ArrowRight"
        ? activeIndex + 1
        : activeIndex;

  return nextIndex >= 0 && nextIndex < itemCount && nextIndex !== activeIndex
    ? nextIndex
    : undefined;
};
