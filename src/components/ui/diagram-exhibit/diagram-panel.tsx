import { Typography } from "~/components/ui/typography";
import { DiagramCanvas, type DiagramCanvasProps } from "./diagram-canvas";
import { noteSegments } from "./note-segments";

/** One diagram's canvas, note and footer, shared by tabbed and single views. */
export const DiagramPanel = (props: DiagramCanvasProps) => {
  const { note, footerLabel, link } = props.diagram;
  return (
    <>
      <DiagramCanvas {...props} />
      <Typography
        variant="small"
        tone="soft"
        class="bg-surface-card px-3 py-3 sm:min-h-17 sm:px-4.5"
      >
        {noteSegments(note.text, note.emphasis).map((segment, index) =>
          segment.emphasised ? (
            <strong key={index} class="text-brand font-semibold">
              {segment.text}
            </strong>
          ) : (
            segment.text
          ),
        )}
      </Typography>
      <div class="border-line-project bg-surface-raised flex items-center justify-between gap-3 border-t px-3 py-3 sm:px-4.5">
        <Typography variant="x-small" tone="muted" class="uppercase">
          {footerLabel}
        </Typography>
        {link ? (
          <a
            class="text-brand-bright shrink-0 whitespace-nowrap underline underline-offset-4"
            href={link.href}
          >
            <Typography variant="x-small" tone="brand-bright">
              {link.label} ↗
            </Typography>
          </a>
        ) : null}
      </div>
    </>
  );
};
