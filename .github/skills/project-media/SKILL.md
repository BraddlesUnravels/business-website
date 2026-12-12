---
name: project-media
description: Add or update portfolio screenshots, diagrams, video recordings, posters, captions, or media delivery.
---

# Project media

Use for changes to project images, diagrams, or recordings. First read [docs/media.md](../../../docs/media.md); it is the source of truth for imports and component placement.

- Keep assets in the matching `src/media/<project>/` directory. Review screenshots, video, and posters for customer or personal data before adding them.
- Follow the existing responsive image-import pattern and `ProjectImage` metadata. Import SVGs with `?url&no-inline`; use an original image URL only when the full-size viewer needs it.
- For video, add both MP4 and poster, register the import and metadata in `src/content/project-media.ts`, then reference the entry in the project module. A lookup entry alone does not render a clip.
- Header `project.videos` renders one video; put multiple clips in `section.videos` or `section.additionalVideos`.
- Check placement, captions, alt text, and desktop/mobile rendering. For delivery changes, test the built Bun server with GET, HEAD, and a satisfiable byte range; expect 200, 200, and 206 respectively.

Run the relevant Vitest/Playwright checks from [docs/testing.md](../../../docs/testing.md). Do not alter unrelated generated files under `dist/` or `server/`.

## Grouping media into a stacked gallery

Use the optional section-level `gallery` when two or more existing images or
recordings should be compared together. Add it to the relevant project section
and reference the existing media objects in the intended order:

```ts
gallery: {
  id: "lease-balance-result",
  title: "Choose leases and inspect balances",
  deviceLabel: "Mobile",
  items: [
    { kind: "image", image: existingProjectImage },
    { kind: "video", video: projectVideos["existing-video-id"] },
  ],
},
```

Keep the existing `ProjectImage` and `projectVideos` entries as the asset
source; do not copy media metadata into a second registry. Add `name` to an
item only when its default display name (image alt text or video title) is not
suitable. Remove media moved into the gallery from that section's `images`
and `videos` arrays so it is not shown twice.

Validate authoring changes with:

```sh
bun run test.unit -- project-galleries
```

The layout is fixed: at most three items are visible, there is no swipe
navigation, no group-level caption, and recordings do not autoplay, loop or
mute. One valid item uses the existing single-image or single-video
presentation; zero valid items renders no gallery. Do not add a gallery for
unrelated assets or change approved captions while grouping media.
