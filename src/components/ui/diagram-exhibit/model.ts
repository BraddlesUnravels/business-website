export type Colour = string;

export type PaintStyle = {
  fill?: Colour;
  fillOpacity?: number;
  stroke?: Colour;
  strokeOpacity?: number;
  text?: Colour;
  textOpacity?: number;
  width?: number;
  dash?: number[];
};

export type Point = [number, number];

export type RectPaint = {
  id: string;
  kind: "rect";
  geometry: {
    x: number;
    y: number;
    width: number;
    height: number;
    radius?: number;
  };
  style?: PaintStyle;
};

export type CirclePaint = {
  id: string;
  kind: "circle";
  geometry: { cx: number; cy: number; r: number };
  style?: PaintStyle;
};

export type TextPaint = {
  id: string;
  kind: "text";
  geometry: {
    x: number;
    y: number;
    text: string;
    family: string;
    size: number;
    weight?: number | "normal" | "bold";
    letterSpacing?: number;
    anchor?: "start" | "middle" | "end";
  };
  style?: PaintStyle;
};

export type Paint = RectPaint | CirclePaint | TextPaint;

export type Arrow = {
  viewBox: [number, number, number, number];
  ref: Point;
  dimensions: [number, number];
  orient: "auto" | number;
  units: "strokeWidth" | "userSpaceOnUse";
  points: [Point, Point, Point];
  style?: PaintStyle;
};

export type Connection = {
  id: string;
  points: Point[];
  from?: string;
  to?: string;
  style?: PaintStyle;
  arrow?: Arrow;
};

export type DiagramItem = Paint | Connection;

export type Canvas = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** An arrangement of the diagram's items on its own canvas. */
export type DiagramLayout = {
  canvas: Canvas;
  items: DiagramItem[];
};

export type Diagram = DiagramLayout & {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
  /** Narrow-canvas arrangement of the same words; see `compactBelowPx`. */
  compact?: DiagramLayout;
  note: { text: string; emphasis?: string[] };
  footerLabel: string;
  link?: { label: string; href: string };
};

export type Exhibit = {
  heading: string;
  counter?: string;
  diagrams: Diagram[];
};

export const isConnection = (item: DiagramItem): item is Connection =>
  "points" in item;
