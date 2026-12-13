import type { QRL, SyncQRL } from "@builder.io/qwik";
import type { GalleryItem } from "./gallery-items";

export type GallerySelectionEvent = (MouseEvent | KeyboardEvent) & {
  galleryIndex?: number;
  galleryCount?: number;
  gallerySequence?: number;
  galleryTarget?: number;
};

export type SelectionHandler = (
  event: GallerySelectionEvent,
  element: HTMLElement,
) => void;

type GalleryControlsProps = {
  title: string;
  items: GalleryItem[];
  activeIndex: number;
  prepareSelection$: SyncQRL<SelectionHandler>;
  handleSelection$: QRL<SelectionHandler>;
};

const controlClass =
  "text-brand-bright border-line-action bg-surface-card focus-visible:outline-brand-bright min-h-11 min-w-11 rounded-lg border px-3 text-sm font-semibold hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-not-allowed aria-disabled:border-line aria-disabled:opacity-50";

// A render function keeps the synchronous QRL out of serialized component props.
export const renderGalleryControls = (props: GalleryControlsProps) => (
  <nav
    aria-label={`${props.title} items`}
    class="mt-4 flex min-w-0 flex-wrap items-center justify-center gap-2 noscript:hidden"
  >
    <button
      type="button"
      aria-label="Previous item"
      aria-disabled={props.activeIndex === 0}
      data-gallery-index={props.activeIndex}
      data-gallery-count={props.items.length}
      data-gallery-target={props.activeIndex - 1}
      onKeyDown$={[props.prepareSelection$, props.handleSelection$]}
      onClick$={[props.prepareSelection$, props.handleSelection$]}
      class={controlClass}
    >
      Previous item
    </button>
    <div class="flex min-w-0 flex-wrap justify-center">
      {props.items.map((item, index) => (
        <button
          key={item.key}
          type="button"
          aria-label={`Show item ${index + 1} of ${props.items.length}: ${item.name}`}
          aria-current={index === props.activeIndex ? "true" : undefined}
          data-gallery-index={props.activeIndex}
          data-gallery-count={props.items.length}
          data-gallery-target={index}
          onKeyDown$={[props.prepareSelection$, props.handleSelection$]}
          onClick$={[props.prepareSelection$, props.handleSelection$]}
          class="border-line-action bg-surface-card focus-visible:outline-brand-bright hover:border-brand-bright hover:bg-surface-chip grid min-h-11 min-w-11 place-items-center rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span
            aria-hidden="true"
            class={`h-2.5 w-2.5 rounded-full ${index === props.activeIndex ? "bg-brand" : "bg-ink-muted/50"}`}
          />
        </button>
      ))}
    </div>
    <span class="text-ink-muted text-sm">{`${props.activeIndex + 1} / ${props.items.length}`}</span>
    <button
      type="button"
      aria-label="Next item"
      aria-disabled={props.activeIndex === props.items.length - 1}
      data-gallery-index={props.activeIndex}
      data-gallery-count={props.items.length}
      data-gallery-target={props.activeIndex + 1}
      onKeyDown$={[props.prepareSelection$, props.handleSelection$]}
      onClick$={[props.prepareSelection$, props.handleSelection$]}
      class={controlClass}
    >
      Next item
    </button>
  </nav>
);
