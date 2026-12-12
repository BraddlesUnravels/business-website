import type { GalleryItem } from "./gallery-items";

export const renderGalleryFallback = (items: GalleryItem[]) => (
  <div class="hidden gap-8 noscript:grid">
    {items.map((item) => (
      <div key={item.key}>
        <a href={item.kind === "image" ? item.fullSrc : item.src} class="block">
          <img
            src={item.kind === "image" ? item.src : item.poster}
            alt={item.kind === "image" ? item.alt : item.title}
            width={item.w}
            height={item.h}
            loading="lazy"
            class="border-line-project mx-auto max-h-[min(32rem,75svh)] max-w-full rounded-xl border object-contain"
          />
        </a>
        <p class="text-ink-muted mt-3 text-sm">
          <strong>{item.name}</strong> {item.caption}
        </p>
        {item.kind === "video" && (
          <a href={item.src} class="text-brand-bright underline">
            Open the MP4 directly
          </a>
        )}
      </div>
    ))}
  </div>
);
