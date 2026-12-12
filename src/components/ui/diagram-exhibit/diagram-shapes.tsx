import { paintColour, paintOpacity } from "./colours";
import {
  isConnection,
  type Arrow,
  type CirclePaint,
  type Connection,
  type DiagramItem,
  type Point,
  type RectPaint,
  type TextPaint,
} from "./model";

export const ArrowMarker = (props: { id: string; arrow: Arrow }) => {
  const { arrow } = props;
  return (
    <marker
      id={props.id}
      viewBox={arrow.viewBox.join(" ")}
      refX={arrow.ref[0]}
      refY={arrow.ref[1]}
      markerWidth={arrow.dimensions[0]}
      markerHeight={arrow.dimensions[1]}
      orient={arrow.orient === "auto" ? "auto" : arrow.orient}
      markerUnits={arrow.units}
    >
      <polygon
        points={arrow.points.map((point) => point.join(",")).join(" ")}
        fill={paintColour(arrow.style, "fill", "var(--color-brand-bright)")}
        fill-opacity={paintOpacity(arrow.style, "fillOpacity")}
        stroke={paintColour(arrow.style, "stroke", "none")}
        stroke-opacity={paintOpacity(arrow.style, "strokeOpacity")}
        stroke-width={arrow.style?.width ?? 0}
      />
    </marker>
  );
};

const pathData = (points: Point[]) =>
  points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point[0]} ${point[1]}`)
    .join(" ");

const ConnectionPath = (props: {
  connection: Connection;
  markerId?: string;
}) => {
  const { connection } = props;
  return (
    <path
      d={pathData(connection.points)}
      fill="none"
      stroke={paintColour(connection.style, "stroke", "var(--color-ink)")}
      stroke-opacity={paintOpacity(connection.style, "strokeOpacity")}
      stroke-width={connection.style?.width ?? 1}
      stroke-dasharray={connection.style?.dash?.join(" ") || undefined}
      marker-end={props.markerId ? `url(#${props.markerId})` : undefined}
    />
  );
};

const RectShape = (props: { rect: RectPaint }) => {
  const { geometry, style } = props.rect;
  return (
    <rect
      x={geometry.x}
      y={geometry.y}
      width={geometry.width}
      height={geometry.height}
      rx={geometry.radius}
      fill={paintColour(style, "fill", "none")}
      fill-opacity={paintOpacity(style, "fillOpacity")}
      stroke={paintColour(style, "stroke", "none")}
      stroke-opacity={paintOpacity(style, "strokeOpacity")}
      stroke-width={style?.width}
      stroke-dasharray={style?.dash?.join(" ") || undefined}
    />
  );
};

const CircleShape = (props: { circle: CirclePaint }) => {
  const { geometry, style } = props.circle;
  return (
    <circle
      cx={geometry.cx}
      cy={geometry.cy}
      r={geometry.r}
      fill={paintColour(style, "fill", "none")}
      fill-opacity={paintOpacity(style, "fillOpacity")}
      stroke={paintColour(style, "stroke", "none")}
      stroke-opacity={paintOpacity(style, "strokeOpacity")}
      stroke-width={style?.width}
    />
  );
};

const TextShape = (props: { label: TextPaint }) => {
  const { geometry, style } = props.label;
  return (
    <text
      x={geometry.x}
      y={geometry.y}
      fill={paintColour(style, "text", "var(--color-ink)")}
      fill-opacity={paintOpacity(style, "textOpacity")}
      font-family={geometry.family}
      font-size={geometry.size}
      font-weight={geometry.weight}
      letter-spacing={geometry.letterSpacing}
      text-anchor={geometry.anchor ?? "start"}
    >
      {geometry.text}
    </text>
  );
};

export const DiagramShape = (props: {
  item: DiagramItem;
  markerId?: string;
}) => {
  const { item } = props;
  if (isConnection(item))
    return <ConnectionPath connection={item} markerId={props.markerId} />;
  if (item.kind === "rect") return <RectShape rect={item} />;
  if (item.kind === "circle") return <CircleShape circle={item} />;
  return <TextShape label={item} />;
};
