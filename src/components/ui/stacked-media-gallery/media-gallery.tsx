import {
  $,
  component$,
  sync$,
  useId,
  useSignal,
  useStylesScoped$,
  useTask$,
} from "@builder.io/qwik";
import { isBrowser } from "@builder.io/qwik/build";
import type { ProjectGallery } from "~/content/types";
import { ImageViewer } from "../app-modal/image-viewer";
import { ImageWrapper } from "../image-wrapper";
import { MediaPlayer } from "../media-player";
import { galleryGeometry, galleryKeyTarget } from "./geometry";
import {
  renderGalleryControls,
  type GallerySelectionEvent,
} from "./gallery-controls";
import { renderGalleryFallback } from "./gallery-fallback";
import { asProjectImage, toGalleryItems } from "./gallery-items";
import { renderGalleryStage } from "./gallery-stage";
import { restoreGalleryPosition } from "./gallery-video";
import styles from "./stacked-media-gallery.css?inline";

const releasePlayer = (player: HTMLVideoElement | undefined) => {
  if (!player) return;
  player.pause();
  player.removeAttribute("src");
  player.load();
};

const playerPosition = (
  player: HTMLVideoElement | undefined,
): number | undefined => {
  if (!player || !(player.readyState >= 1)) return;
  const time = player.ended ? player.duration : player.currentTime;
  return Number.isFinite(time) ? time : undefined;
};

export const StackedMediaGallery = component$<{ gallery: ProjectGallery }>(
  (props) => {
    useStylesScoped$(styles);
    const items = toGalleryItems(props.gallery);
    const id = useId();
    const titleId = `gallery-title-${id}`;
    const captionId = `gallery-caption-${id}`;
    const activeIndex = useSignal(0);
    const selectedKey = useSignal(items[0]?.key);
    const generation = useSignal(0);
    const positions = useSignal<Record<string, number>>({});
    const activated = useSignal(false);
    const announcement = useSignal("");
    const videoRef = useSignal<HTMLVideoElement>();
    const activeSlot = useSignal<HTMLDivElement>();
    const needsFocus = useSignal(false);
    const failures = useSignal<Record<string, boolean>>({});
    const viewerOpen = useSignal(false);
    const stackedPresentation = useSignal(items.length > 1);
    const singleRestoredGeneration = useSignal(-1);

    useTask$(({ track }) => {
      const nextItems = toGalleryItems(track(() => props.gallery));
      const retained = nextItems.findIndex(
        (item) => item.key === selectedKey.value,
      );
      const nextIndex =
        retained >= 0
          ? retained
          : Math.max(0, Math.min(activeIndex.value, nextItems.length - 1));
      const nextStacked = nextItems.length > 1;
      if (
        nextItems[nextIndex]?.key !== selectedKey.value ||
        nextStacked !== stackedPresentation.value
      ) {
        const time = playerPosition(videoRef.value);
        if (retained >= 0 && selectedKey.value && time !== undefined) {
          positions.value = { ...positions.value, [selectedKey.value]: time };
        }
        if (isBrowser) releasePlayer(videoRef.value);
        videoRef.value = undefined;
        generation.value += 1;
      }
      stackedPresentation.value = nextStacked;
      const keys = new Set(nextItems.map((item) => item.key));
      positions.value = Object.fromEntries(
        Object.entries(positions.value).filter(([key]) => keys.has(key)),
      );
      activeIndex.value = nextIndex;
      selectedKey.value = nextItems[nextIndex]?.key;
    });

    useTask$(({ track, cleanup }) => {
      const playerMayPlay = track(() => activated.value);
      if (!isBrowser || !playerMayPlay) return;
      // This task must reach the browser: server-only cleanups cannot resume.
      cleanup(() => releasePlayer(videoRef.value));
    });

    useTask$(({ track }) => {
      if (track(() => needsFocus.value) && isBrowser) {
        activeSlot.value?.focus({ preventScroll: true });
        needsFocus.value = false;
      }
    });

    const active = items[activeIndex.value];
    const restoreSingle$ = $((_: Event, player: HTMLVideoElement) => {
      if (
        player !== videoRef.value ||
        singleRestoredGeneration.value === generation.value
      )
        return;
      const saved = selectedKey.value
        ? positions.value[selectedKey.value]
        : undefined;
      if (saved !== undefined && restoreGalleryPosition(player, saved))
        singleRestoredGeneration.value = generation.value;
    });
    if (!active) return null;
    if (items.length === 1) {
      return active.kind === "image" ? (
        <div class="mt-8">
          <ImageWrapper image={asProjectImage(active)} />
        </div>
      ) : (
        <div class="mt-8">
          <MediaPlayer
            src={active.src}
            poster={active.poster}
            title={active.title}
            width={active.w}
            height={active.h}
            caption={active.caption}
            autoPlay={false}
            loop={false}
            preload={activated.value ? "metadata" : "none"}
            videoRef={videoRef}
            onLoadedMetadata$={restoreSingle$}
            onCanPlay$={restoreSingle$}
            onPlay$={$(() => {
              activated.value = true;
            })}
          />
        </div>
      );
    }

    const geometry = galleryGeometry(items, activeIndex.value);
    const select$ = $(
      (next: number, focus: boolean, sequence: number, figure: HTMLElement) => {
        if (sequence !== Number(figure.getAttribute("data-gallery-sequence")))
          return;
        if (next < 0 || next >= items.length || next === activeIndex.value)
          return;
        const player = videoRef.value;
        const leaving = items[activeIndex.value];
        const time = playerPosition(player);
        if (leaving?.kind === "video" && time !== undefined)
          positions.value = { ...positions.value, [leaving.key]: time };
        releasePlayer(player);
        videoRef.value = undefined;
        generation.value += 1;
        activated.value = true;
        activeIndex.value = next;
        const item = items[next]!;
        selectedKey.value = item.key;
        announcement.value = `Item ${next + 1} of ${items.length}, ${item.kind}: ${item.name}`;
        needsFocus.value = focus;
      },
    );

    const prepareSelection = sync$(
      (event: GallerySelectionEvent, element: HTMLElement) => {
        const index = Number(element.getAttribute("data-gallery-index"));
        const count = Number(element.getAttribute("data-gallery-count"));
        if ("key" in event) {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (!(
            (event.key === "ArrowLeft" && index > 0) ||
            (event.key === "ArrowRight" && index < count - 1)
          ))
            return;
          event.preventDefault();
        } else {
          event.galleryTarget = Number(
            element.getAttribute("data-gallery-target"),
          );
        }
        // Lazy imports can finish out of order, including an earlier no-op click.
        event.galleryIndex = index;
        event.galleryCount = count;
        const figure = element.closest("figure");
        if (figure) {
          const sequence =
            Number(figure.getAttribute("data-gallery-sequence") ?? 0) + 1;
          figure.setAttribute("data-gallery-sequence", String(sequence));
          event.gallerySequence = sequence;
        }
      },
    );
    const handleSelection$ = $(
      async (event: GallerySelectionEvent, element: HTMLElement) => {
        const figure = element.closest("figure");
        if (
          !figure ||
          event.galleryIndex === undefined ||
          event.galleryCount === undefined ||
          event.gallerySequence === undefined ||
          event.gallerySequence !==
            Number(figure.getAttribute("data-gallery-sequence"))
        )
          return;
        const next =
          "key" in event
            ? galleryKeyTarget(
                event.key,
                event.galleryIndex,
                event.galleryCount,
                event,
              )
            : event.galleryTarget;
        if (next !== undefined)
          await select$(
            next,
            element.getAttribute("data-preview") === "true",
            event.gallerySequence,
            figure,
          );
      },
    );

    return (
      <figure aria-labelledby={titleId} class="@container mt-8 min-w-0">
        {geometry.canStack && (
          <style
            dangerouslySetInnerHTML={`@container gallery-stage (max-height: ${geometry.minimumStackHeight}px) { [data-gallery-stage="${id}"] [data-preview] { display: none; } }`}
          />
        )}
        <h3 id={titleId} class="text-ink mb-3 font-semibold">
          {props.gallery.title}
          {props.gallery.deviceLabel !== undefined && (
            <span class="text-ink-muted text-sm font-normal">{` (${props.gallery.deviceLabel})`}</span>
          )}
        </h3>
        {renderGalleryStage({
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
          prepareSelection$: prepareSelection,
          handleSelection$,
        })}
        {active.kind === "image" && (
          <ImageViewer show={viewerOpen} image={asProjectImage(active)} />
        )}
        <figcaption
          id={captionId}
          class="text-ink-muted mt-3 text-sm leading-relaxed noscript:hidden"
        >
          <span class="text-ink-soft font-medium">{active.name}</span>{" "}
          {active.caption}{" "}
          {active.kind === "image" && (
            <button
              type="button"
              aria-haspopup="dialog"
              onClick$={(_, opener) => {
                opener.focus({ preventScroll: true });
                viewerOpen.value = true;
              }}
              class="text-brand-bright border-line-action hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-brand-bright min-h-11 cursor-pointer rounded-lg border px-3 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              View full size
            </button>
          )}
        </figcaption>
        {renderGalleryFallback(items)}
        {renderGalleryControls({
          title: props.gallery.title,
          items,
          activeIndex: activeIndex.value,
          prepareSelection$: prepareSelection,
          handleSelection$,
        })}
        <p
          aria-live="polite"
          aria-atomic="true"
          class="sr-only noscript:hidden"
        >
          {announcement.value}
        </p>
      </figure>
    );
  },
);
