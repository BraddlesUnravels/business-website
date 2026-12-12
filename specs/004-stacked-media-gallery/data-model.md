# Data model: Stacked media gallery

**Status**: Owner-approved on 2026-12-12. This file owns the authoring shape,
validation, derived geometry and runtime state. The observable markup and
interaction are in [contracts/gallery-ui.md](contracts/gallery-ui.md).
Decisions are referenced as D-numbers from the
[decision log](../../.project/work-records/004-coordinator-decisions.md).

## Authoring shape (D13)

Galleries are optional and section-scoped. Items **reference** existing typed
content: imported `ProjectImage` objects and `projectVideos` entries. Assets
are not copied and no new asset fields are added.

```ts
// src/content/types.ts (additions only)
export type ProjectGalleryItem =
  | { kind: "image"; image: ProjectImage; name?: string }
  | { kind: "video"; video: ProjectMedia; name?: string };

export type ProjectGallery = {
  id: string; // unique within the project; kebab-case
  title: string; // stable gallery heading
  deviceLabel?: string; // e.g. "Mobile"
  items: ProjectGalleryItem[];
};

export type ProjectSection = {
  // …existing fields unchanged…
  gallery?: ProjectGallery;
};
```

| Field         | Rule                                                                                                                 | Source requirement |
| ------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `gallery`     | Optional. Absent means the section renders exactly as today                                                          | FR-031, FR-032     |
| `id`          | Non-empty, kebab-case, unique among galleries in the project                                                         | FR-033             |
| `title`       | Non-empty after trimming; does not change with selection                                                             | FR-001             |
| `deviceLabel` | Optional plain text shown beside the title; no markup or rich-text fields                                            | FR-001, FR-033     |
| `items`       | Order is the original order; 0–N entries                                                                             | FR-023, FR-028     |
| `name`        | Optional item name (D26). Defaults to video `title`, else image `alt`. Not `ProjectMedia.label`, which is the device | FR-001, FR-025     |
| Item identity | Image: `image.src`; video: `video.id`                                                                                | FR-033, FR-034     |

**Section rendering rule.** When a section has a valid `gallery`, it renders
in place of the section's image and video lists: after subsections and
before `additionalVideos`. An item listed in the gallery MUST NOT also be
listed in the same section's `images` or `videos` (FR-032; content test).

## Normalised item (adapter)

`toGalleryItems(gallery)` converts authoring items into a render-only union.
It drops every field the gallery must not honour (D09).

```ts
type GalleryItem =
  | {
      kind: "image";
      key: string;
      name: string;
      src: string;
      srcset?: string;
      fullSrc: string;
      alt: string;
      caption: string;
      w: number;
      h: number;
    }
  | {
      kind: "video";
      key: string;
      name: string;
      src: string;
      poster: string;
      caption: string;
      title: string;
      w: number;
      h: number;
    };
// No autoPlay, loop, muted, seconds or device-label passthrough.
```

## Validation (D14)

`validateGallery(gallery)` returns `{ items: GalleryItem[]; problems: string[] }`
and never throws.

| Check                                    | Problem text includes     | Runtime effect          |
| ---------------------------------------- | ------------------------- | ----------------------- |
| Duplicate item identity                  | gallery ID, item identity | Later duplicate dropped |
| Width or height ≤ 0 or not finite        | gallery ID, item identity | Item dropped            |
| Missing `src`, or video without `poster` | gallery ID, item identity | Item dropped            |
| Empty caption, or image without `alt`    | gallery ID, item identity | Item dropped            |
| Empty or whitespace title                | gallery ID                | Gallery not rendered    |

After validation, the number of remaining items selects the presentation:

| Valid items | Presentation                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| 0           | Nothing rendered                                                                                                 |
| 1           | Existing single presentation: `ImageWrapper`, or `MediaPlayer` with `autoPlay: false, loop: false` (D24, FR-038) |
| ≥ 2         | Stacked gallery                                                                                                  |

`test/content/project-galleries.test.ts` runs `validateGallery` over every
project module and fails on any `problems` entry. It also fails on the
duplicate section-listing rule and on duplicate gallery IDs. This is how
authors see invalid data (FR-033, AC15).

## Geometry (D04, D05, D06, D21) {#geometry}

`galleryGeometry` is a pure function in
`src/components/ui/stacked-media-gallery/geometry.ts`. It is called during
render on server and client. It reads only declared `w/h` and never the DOM.

**Constants**: `BASIS = 32rem` (512px), `VIEWPORT_CAP = 75svh`,
`PEEK_MIN = 44px`, `NEIGHBOUR_SCALE = 0.9`, `OVERLAP_START = 0.35`,
`ACTIVE_FLOOR = 0.75`, `MAX_VISIBLE = 3`.

| Quantity                     | Definition                                                                                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `r_i`                        | `w_i / h_i` for each item                                                                                                                                             |
| `r_min`                      | Most portrait ratio in the gallery                                                                                                                                    |
| Stage height `H`             | CSS `min(32rem, 75svh, calc((100cqi − 88px) / r_min))`; fallback `min(32rem, 75svh)` when `cqi` is unsupported                                                        |
| Card in front                | Height `H`, width `min(H·r_active, 100cqi − 88px)`; wider items are letterboxed by `object-contain`, never cropped (FR-002)                                           |
| Neighbour                    | Scaled 0.9, behind, anchored outward from the centre; overlap starts at 0.35 and grows as width shrinks; never covers the controls area of the card in front (FR-012) |
| Single-item solo width `N_i` | `min(BASIS·r_i, …)` at the basis height                                                                                                                               |
| Per-item threshold `f(N_i)`  | `min(0.75·N_i + 88, 352)` px                                                                                                                                          |
| Gallery stack threshold `T`  | `max_i f(N_i)`, rounded **up** to the next bucket                                                                                                                     |
| Buckets                      | 280, 320, 360 px, each with a literal Tailwind class `@min-[…]:` so the CSS is statically extractable                                                                 |

Below `T` only the item in front is visible, and neighbours are
`display:none`. At or above `T` the item in front and up to one neighbour on
each side are visible. `T` is constant per gallery and does not depend on
selection, so selection never switches between stacked and single layout
(FR-009, FR-011). The outline's breakpoint table is illustrative.

Worked example (lease, r≈0.449 and 0.471): `N≈241`, `T≈269` → bucket 280.
It stacks at a 320px viewport (≈280px column) and above.

Unit tests cover:

- threshold boundaries at a 44px peek and an exact 75% floor;
- bucket ≥ threshold;
- `r_min` selection with mixed portrait and landscape items;
- the visible set for first, middle and last positions with 1–5 items.

## Runtime state

| State             | Type                                              | Lifetime                  | Notes                                                                                               |
| ----------------- | ------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------- |
| `active`          | index signal                                      | component                 | Initial 0. After data change: same identity, else nearest valid index (FR-034)                      |
| `generation`      | number signal                                     | component                 | Increment on every switch; async restore ignores stale generations (AC07)                           |
| `positions`       | `Record<videoKey, seconds>`                       | component; page view only | Replaced, not mutated. Written only when `readyState ≥ 1`; never persisted (FR-019)                 |
| `status`          | `Record<videoKey, "idle" \| "error">` + `attempt` | component                 | "Try again" increments `attempt` to remount the player                                              |
| `announcement`    | string                                            | component                 | Empty at SSR; set only on visitor selection (FR-026)                                                |
| `playerActivated` | boolean                                           | component                 | Set on play or selection; tracked by a browser-reached task whose cleanup releases the player (D19) |

### Recording lifecycle

```mermaid
stateDiagram-v2
  [*] --> Poster: not in front
  Poster --> Paused: brought to front (player mounted, preload none or metadata)
  Paused --> Playing: explicit play
  Playing --> Paused: pause or ended
  Paused --> Poster: leaves front (save time if metadata, pause, remove src, load)
  Playing --> Poster: leaves front (save time, pause, remove src, load)
  Paused --> Error: load or decode error
  Error --> Paused: Try again
  Error --> Poster: leaves front
  Poster --> [*]: gallery removed
  Playing --> [*]: gallery removed (cleanup releases player)
```

Restore on `loadedmetadata` (and idempotently on `canplay`) under a
generation guard: clamp the saved time to the end of the last seekable
range, else `duration`. If nothing is seekable, start at 0. Never call
`play()`.

## Integration instance (D15)

`src/content/projects/lease-balance-calculation.ts`, section "The result":

| Field         | Value                                                                          |
| ------------- | ------------------------------------------------------------------------------ |
| `id`          | `lease-balance-result`                                                         |
| `title`       | `Choose leases and inspect balances` (existing manifest title)                 |
| `deviceLabel` | `Mobile`                                                                       |
| Item 1        | existing mobile screenshot `ProjectImage`, removed from the section's `images` |
| Item 2        | `projectVideos["autodash-lease-workflow-mobile"]` (existing caption verbatim)  |

No new copy, assets or claims are introduced. Publication of this placement
needs owner ratification (A-08 in [spec.md](spec.md#assumptions)). The
recording is also still published on `/projects/autodash`; that page is
unchanged.
