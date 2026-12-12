type DiagramPart = "tab" | "panel" | "title" | "description" | "marker";

/** Document-unique ID for one part of one diagram in an exhibit instance. */
export const diagramPartId = (
  part: DiagramPart,
  instanceId: string,
  diagramIndex: number,
  layout: "main" | "compact" = "main",
) =>
  `diagram-${part}-${instanceId}-${diagramIndex}${layout === "compact" ? "-compact" : ""}`;
