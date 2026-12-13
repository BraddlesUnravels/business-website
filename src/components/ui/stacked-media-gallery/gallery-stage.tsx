import { $, type QRL, type Signal, type SyncQRL } from "@builder.io/qwik";
import type { GalleryGeometry } from "./geometry";
import type { SelectionHandler } from "./gallery-controls";
import type { GalleryItem } from "./gallery-items";
import { GalleryVideo } from "./gallery-video";

type GalleryStageProps = {
  id: string;
  captionId: string;
  items: GalleryItem[];
  active: GalleryItem;
  activeIndex: Signal<number>;
  geometry: GalleryGeometry;
  activeSlot: Signal<HTMLDivElement | undefined>;
  failures: Signal<Record<string, boolean>>;
  viewerOpen: Signal<boolean>;
  generation: Signal<number>;
  positions: Signal<Record<string, number>>;
  activated: Signal<boolean>;
  videoRef: Signal<HTMLVideoElement | undefined>;
  prepareSelection$: SyncQRL<SelectionHandler>;
  handleSelection$: QRL<SelectionHandler>;
};

const thresholdClass = {
  280: "@min-[280px]:block",
  320: "@min-[320px]:block",
  360: "@min-[360px]:block",
} as const;

// Called in the gallery's render scope so scoped CSS and the active slot persist.
export const renderGalleryStage = ({
  id,
  captionId,
  items,
  active,
  activeIndex,
  geometry,
  activeSlot,
  failures,
  viewerOpen,
  generation,
  positions,
  activated,
  videoRef,
  prepareSelection$,
  handleSelection$,
}: GalleryStageProps) => {
  const preview = (item: GalleryItem, index: number) => (
    <button
      key={item.key}
      type="button"
      hidden={Math.abs(index - activeIndex.value) !== 1}
      data-preview="true"
      data-gallery-index={activeIndex.value}
      data-gallery-count={items.length}
      data-gallery-target={index}
      data-side={index < activeIndex.value ? "left" : "right"}
      aria-label={`Show item ${index + 1} of ${items.length}, ${item.kind}: ${item.name}`}
      onClick$={[prepareSelection$, handleSelection$]}
      onKeyDown$={[prepareSelection$, handleSelection$]}
      style={{
        "--item-ratio": item.w / item.h,
        display: Math.abs(index - activeIndex.value) !== 1 ? "none" : undefined,
      }}
      class={`gallery-preview bg-surface-card border-line-action hover:border-brand-bright focus-visible:outline-brand-bright absolute z-0 hidden overflow-hidden rounded-xl border p-0 focus-visible:outline-2 focus-visible:-outline-offset-2 ${thresholdClass[geometry.stackThreshold]}`}
    >
      {failures.value[item.key] ? (
        <span class="grid h-full place-items-center px-2 text-sm">
          {item.name}
        </span>
      ) : (
        <img
          src={item.kind === "image" ? item.src : item.poster}
          alt=""
          width={item.w}
          height={item.h}
          loading="lazy"
          onError$={() => {
            failures.value = { ...failures.value, [item.key]: true };
          }}
          class="h-full w-full object-contain"
        />
      )}
      {item.kind === "video" && (
        <span
          aria-hidden="true"
          class="gallery-play bg-surface/90 text-ink absolute top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-xl"
        >
          ▶
        </span>
      )}
    </button>
  );

  return (
    <div
      data-gallery-stage={id}
      data-stack-disabled={geometry.canStack ? undefined : "true"}
      style={{
        "--gallery-min-ratio": geometry.minAspectRatio,
        "--active-ratio": active.w / active.h,
      }}
      class="gallery-stage relative isolate min-w-0 overflow-hidden rounded-xl noscript:hidden"
    >
      {items.slice(0, activeIndex.value).map(preview)}
      <div
        ref={activeSlot}
        role="group"
        tabIndex={-1}
        aria-label={`${active.name}, item ${activeIndex.value + 1} of ${items.length}`}
        class="gallery-active focus-visible:outline-accent absolute z-10 focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        {active.kind === "image" ? (
          <a
            href={active.fullSrc}
            aria-haspopup="dialog"
            aria-label={`Enlarge image: ${active.alt}`}
            preventdefault:click
            onClick$={(_, opener) => {
              opener.focus({ preventScroll: true });
              viewerOpen.value = true;
            }}
            class="bg-canvas-soft border-line-project block h-full w-full overflow-hidden rounded-xl border"
          >
            {failures.value[active.key] ? (
              <span
                role="img"
                aria-label={active.alt}
                class="grid h-full place-items-center p-3 text-center"
              >
                {active.name}
              </span>
            ) : (
              <img
                src={active.src}
                srcset={active.srcset}
                sizes="(min-width: 640px) 512px, 100vw"
                alt={active.alt}
                width={active.w}
                height={active.h}
                loading="lazy"
                onError$={() => {
                  failures.value = {
                    ...failures.value,
                    [active.key]: true,
                  };
                }}
                class="h-full w-full object-contain"
              />
            )}
          </a>
        ) : (
          <GalleryVideo
            key={`${active.key}:${generation.value}`}
            item={active}
            captionId={captionId}
            generation={generation}
            savedPosition={positions.value[active.key]}
            activated={activated.value}
            videoRef={videoRef}
            onPlay$={$(() => {
              activated.value = true;
            })}
          />
        )}
      </div>
      {items
        .slice(activeIndex.value + 1)
        .map((item, offset) => preview(item, activeIndex.value + offset + 1))}
    </div>
  );
};
