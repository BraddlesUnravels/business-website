import {
  $,
  component$,
  useSignal,
  type QRL,
  type Signal,
} from "@builder.io/qwik";
import type { GalleryItem } from "./gallery-items";

type VideoItem = Extract<GalleryItem, { kind: "video" }>;

type GalleryVideoProps = {
  item: VideoItem;
  captionId: string;
  generation: Signal<number>;
  savedPosition: number | undefined;
  activated: boolean;
  videoRef: Signal<HTMLVideoElement | undefined>;
  onPlay$: QRL<() => void>;
};

export const restoreGalleryPosition = (
  video: HTMLVideoElement,
  position: number,
): boolean => {
  const seekable = video.seekable;
  if (seekable.length === 0) return false;
  const end = seekable.end(seekable.length - 1);

  video.currentTime = Math.min(Math.max(position, 0), Math.max(end, 0));
  return true;
};

export const GalleryVideo = component$<GalleryVideoProps>((props) => {
  const failed = useSignal(false);
  const posterFailed = useSignal(false);
  const played = useSignal(false);
  const requested = useSignal(false);
  // Promotion must not attach a source to the outgoing SSR player on switch.
  const promotedAtMount = useSignal(props.activated);
  const attempt = useSignal(0);
  const restoredGeneration = useSignal(-1);
  const generationAtRender = props.generation.value;

  const restorePosition$ = $((_: Event, video: HTMLVideoElement) => {
    if (
      props.generation.value !== generationAtRender ||
      restoredGeneration.value === generationAtRender
    ) {
      return;
    }

    const savedPosition = props.savedPosition;
    if (savedPosition === undefined) return;
    // Metadata can precede seekable ranges; canplay retries the same restore.
    if (restoreGalleryPosition(video, savedPosition))
      restoredGeneration.value = generationAtRender;
  });

  return (
    <div class="relative h-full w-full min-w-0">
      <img
        src={props.item.poster}
        width={props.item.w}
        height={props.item.h}
        alt=""
        class="hidden"
        onError$={() => {
          posterFailed.value = true;
        }}
      />
      <video
        key={`${props.item.key}:${attempt.value}`}
        ref={props.videoRef}
        src={
          promotedAtMount.value || attempt.value > 0
            ? props.item.src
            : undefined
        }
        poster={props.item.poster}
        width={props.item.w}
        height={props.item.h}
        controls={promotedAtMount.value || requested.value}
        playsInline
        preload={props.activated ? "metadata" : "none"}
        aria-label={props.item.title}
        aria-describedby={props.captionId}
        onLoadedMetadata$={restorePosition$}
        onCanPlay$={restorePosition$}
        onPlay$={$(() => {
          played.value = true;
          props.onPlay$();
        })}
        onError$={() => {
          failed.value = true;
        }}
        class="border-line-project bg-canvas-soft block h-full w-full rounded-xl border object-contain"
      />
      {!props.activated && !requested.value && (
        <button
          type="button"
          class="bg-surface-card text-brand-bright border-line-action hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-brand-bright absolute inset-0 m-auto h-11 w-fit cursor-pointer rounded-lg border px-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick$={async () => {
            const video = props.videoRef.value;
            if (!video || props.generation.value !== generationAtRender) return;
            requested.value = true;
            video.src = props.item.src;
            try {
              await video.play();
            } catch {
              if (props.generation.value === generationAtRender)
                failed.value = true;
            }
          }}
        >
          Play {props.item.title}
        </button>
      )}
      {posterFailed.value && !played.value && (
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 top-1/3 grid justify-items-center gap-3 p-3 text-center"
        >
          <span>{props.item.name}</span>
          <span class="text-3xl">▶</span>
        </div>
      )}

      {failed.value && (
        <div class="bg-surface text-ink-soft absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 rounded-lg border p-3 text-sm">
          <p role="status">This video could not be loaded.</p>
          <a class="underline" href={props.item.src}>
            Open the MP4 directly
          </a>
          <button
            type="button"
            class="text-brand-bright border-line-action hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-brand-bright min-h-11 cursor-pointer rounded-lg border px-3 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
            onClick$={() => {
              failed.value = false;
              restoredGeneration.value = -1;
              attempt.value += 1;
            }}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
});
