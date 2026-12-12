import { DiagramShape, ArrowMarker } from "./diagram-shapes";
import { diagramPartId } from "./ids";
import {
  isConnection,
  type Connection,
  type Diagram,
  type DiagramLayout,
} from "./model";

export type DiagramCanvasProps = {
  diagram: Diagram;
  instanceId: string;
  index: number;
};

type DiagramSvgProps = DiagramCanvasProps & {
  layout: "main" | "compact";
  class: string;
};

const DiagramSvg = (props: DiagramSvgProps) => {
  const { diagram, instanceId, index, layout } = props;
  const { canvas, items }: DiagramLayout =
    layout === "compact" && diagram.compact ? diagram.compact : diagram;
  const { x, y, width, height } = canvas;
  const titleId = diagramPartId("title", instanceId, index, layout);
  const descriptionId = diagramPartId("description", instanceId, index, layout);
  const connections = items.filter(isConnection);
  const markerId = (connection: Connection) =>
    `${diagramPartId("marker", instanceId, index, layout)}-${connections.indexOf(connection)}`;

  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      role="img"
      aria-labelledby={`${titleId} ${descriptionId}`}
      style={{ aspectRatio: `${width} / ${height}` }}
      class={`mx-auto h-auto w-full max-w-lg ${props.class}`}
    >
      <title id={titleId}>{diagram.title}</title>
      <desc id={descriptionId}>{diagram.description}</desc>
      <defs>
        {connections.map((connection) =>
          connection.arrow ? (
            <ArrowMarker
              key={connection.id}
              id={markerId(connection)}
              arrow={connection.arrow}
            />
          ) : null,
        )}
      </defs>
      {items.map((item) => (
        <DiagramShape
          key={item.id}
          item={item}
          markerId={
            isConnection(item) && item.arrow ? markerId(item) : undefined
          }
        />
      ))}
    </svg>
  );
};

/**
 * The diagram scaled to the region's width. A diagram with a compact layout
 * shows it while the region is narrower than 25rem (`compactBelowPx`); the
 * container query needs no script, and the hidden layout leaves the
 * accessibility tree.
 */
export const DiagramCanvas = (props: DiagramCanvasProps) => (
  <div class="diagram-backdrop @container px-1.25 py-2 sm:px-3.5 sm:pt-3.75 sm:pb-1.5">
    {props.diagram.compact ? (
      <>
        <DiagramSvg
          {...props}
          layout="compact"
          class="block @min-[25rem]:hidden"
        />
        <DiagramSvg
          {...props}
          layout="main"
          class="hidden @min-[25rem]:block"
        />
      </>
    ) : (
      <DiagramSvg {...props} layout="main" class="block" />
    )}
  </div>
);
