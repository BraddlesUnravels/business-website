import { component$, useId, useSignal } from "@builder.io/qwik";
import { Typography } from "~/components/ui/typography";
import { DiagramPanel } from "./diagram-panel";
import { DiagramTabs } from "./diagram-tabs";
import type { Exhibit } from "./model";
import { TabPanel } from "./tab-panel";
import { validateExhibit } from "./validate";

export type DiagramExhibitProps = {
  exhibit: Exhibit;
};

export default component$<DiagramExhibitProps>((props) => {
  const instanceId = useId();
  const selected = useSignal(0);
  const exhibit = validateExhibit(props.exhibit);
  if (exhibit.diagrams.length === 0) return null;

  const headingId = `exhibit-heading-${instanceId}`;
  const tabbed = exhibit.diagrams.length > 1;

  return (
    <section
      class="border-line-action bg-surface shadow-canvas/40 min-w-0 overflow-hidden rounded-xl border shadow-[0_24px_65px]"
      aria-labelledby={headingId}
    >
      <div class="border-line-project from-surface-feature-start to-surface-feature-end flex items-center justify-between gap-2 border-b bg-linear-95/srgb px-4 py-3 sm:px-4.5">
        <Typography
          as="h2"
          id={headingId}
          variant="eyebrow"
          tone="brand"
          class="before:bg-brand flex items-center gap-2 text-xs tracking-widest before:size-1.75 before:shrink-0 before:rounded-xs"
        >
          {exhibit.heading}
        </Typography>
        {exhibit.counter ? (
          <Typography as="p" variant="x-small" tone="muted">
            {exhibit.counter}
          </Typography>
        ) : null}
      </div>
      {tabbed ? (
        <DiagramTabs
          label={`${exhibit.heading} diagrams`}
          labels={exhibit.diagrams.map((diagram) => diagram.tabLabel)}
          instanceId={instanceId}
          selected={selected}
        />
      ) : null}
      {exhibit.diagrams.map((diagram, index) =>
        tabbed ? (
          <TabPanel
            key={diagram.id}
            selected={selected}
            index={index}
            instanceId={instanceId}
          >
            <Typography
              as="h3"
              variant="small"
              class="hidden px-4 pt-3 font-semibold noscript:block"
            >
              {diagram.tabLabel}
            </Typography>
            <DiagramPanel
              diagram={diagram}
              instanceId={instanceId}
              index={index}
            />
          </TabPanel>
        ) : (
          <div key={diagram.id}>
            <DiagramPanel
              diagram={diagram}
              instanceId={instanceId}
              index={index}
            />
          </div>
        ),
      )}
    </section>
  );
});
