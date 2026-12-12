# StackedMediaGallery — component specification

**Status:** Proposed, implementation-ready • **Version:** 1.1  
**Target:** Existing Qwik / TypeScript / Tailwind portfolio

## 1. Purpose and scope

Provide an opt-in presentation for related portfolio media, particularly portrait mobile screenshots and recordings. Use otherwise-empty horizontal space to show multiple assets without increasing the height of the media stage as asset count grows. One asset is fully visible in the foreground; neighbouring assets remain partially visible and can be selected.

Support images and native HTML video in the same ordered gallery. Retain the existing image viewer, media renderers, project content, theme, and responsive page shell wherever possible.

**Non-goals:** replacing all existing media presentations, automatic slideshows, playing multiple videos, editing assets, or adding an external carousel dependency. No changes to approved project copy or media are required.

## 2. Visual design

### 2.1 Composition

- Use one figure-like media block with a shared title, optional device label, media stage, navigation when needed, and active-item caption.
- Keep the foreground item centred, upright, fully visible, and at the highest stacking order. Preserve its intrinsic aspect ratio; never crop screenshots or recordings to fit.
- Place neighbouring assets behind the foreground item, offset horizontally to both sides where available. Their outer portions remain recognisable and selectable. No rotation, perspective distortion, blur, or strong dimming.
- Scale the first neighbour to 90% of its normal fitted size; scale the second neighbour (when enabled) to 81%. Vertically centre all items. Use the existing subtle borders, rounded corners, shadows and focus treatment from the approved site's visual theme.
- Use a small play indicator on visible portions of inactive video posters, where space allows; the indicator must not obscure the only clickable area.
- Display the active item count (e.g. 2 / 5), previous/next buttons and direct selection indicators. The title remains stable; the item label and caption follow selection.
- Never use empty device mockup frames, duplicated assets or placeholders to fill unused positions.

### 2.2 Reference dimensions

| Setting                           | Default                                                   |
| --------------------------------- | --------------------------------------------------------- |
| Maximum stage media height        | 640 CSS px, or the existing media-stage height if smaller |
| Maximum visible assets            | 3 (optional 5 on sufficiently wide containers)            |
| Adjacent scale                    | 0.90                                                      |
| Overlap                           | 35% of the narrower adjacent card, on wide containers     |
| Minimum targetable neighbour peek | 44 CSS px where neighbouring cards are shown              |
| Corner radius                     | Existing media token; fallback 8px                        |
| Transition                        | 220ms ease-out; none under reduced motion                 |

For equal-aspect-ratio portrait assets with foreground width W, an immediate neighbour has width 0.9W and its centre is offset approximately 0.635W. Three assets therefore occupy approximately 2.17W of horizontal width. For example, the 292px-wide screenshot in the reference can form a roughly 634px-wide gallery without increasing its approximately 630px display height. These are illustrative dimensions, not fixed layout widths.

### 2.3 Layout algorithm

```mermaid
flowchart TD
    A["Container width + declared asset dimensions"] --> B["Reserve stable stage height"]
    B --> C["Fit assets preserving aspect ratio"]
    C --> D["Centre active item; layer real neighbours behind"]
    D --> E{"Stack fits with usable peeks?"}
    E -->|Yes| F["Render stack"]
    E -->|No| G["Increase overlap; reduce common fit size"]
    G --> H{"Fits and remains readable?"}
    H -->|Yes| F
    H -->|No| I{"More than one visible item?"}
    I -->|Yes| J["Reduce visible count: 5 → 3 → 1"]
    J --> D
    I -->|No| K["Render active-only layout"]
```

**Layout invariants**

- Reserve height before assets load, based on available width, maximum media height and declared aspect ratios. Selection must not change stage height.
- For adjacent fitted widths A and B, centre-to-centre separation = (A + B)/2 − overlap × min(A, B). Apply outward from the active item; nearer items are layered over farther items.
- Keep preceding items on the left and following items on the right. Use absolute positioning or CSS grid layering; preserve a minimum exposed target of 44px per visible neighbour. Reduce visible count instead of clipping the active asset or showing unusable slivers.
- Use finite original order. Only real adjacent items appear at either end, without wraparound or duplicate cards. The active item stays centred even when one side is empty.

This is a visual stack, not a horizontally scrolling row. The active asset's internal video controls must not be overlapped by any neighbouring card.

## 3. Responsive behaviour

Base layout decisions on component/container width, since project content may sit in a narrower column than the viewport.

| Available width | Behaviour                                                                       |
| --------------- | ------------------------------------------------------------------------------- |
| ≥ 900px         | Up to five assets if explicitly enabled and sufficient space; otherwise three   |
| 640–899px       | Up to three; widen the stack using the available space                          |
| 360–639px       | Up to three with increased overlap; reduce fitted size only as necessary        |
| < 360px         | Active-only fallback if meaningful peeks cannot fit; navigation remains present |

Breakpoints are suggested starting values, not guarantees: the fit and target-size constraints in §2.3 take precedence. At 320px viewport width, verify the actual inner container. All captions and controls wrap without page-level horizontal scrolling. For predominantly landscape media, default to a smaller visible count when necessary to preserve detail.

## 4. Media lifecycle

| State                 | Image                                        | Video                                                       |
| --------------------- | -------------------------------------------- | ----------------------------------------------------------- |
| Active                | Full preview; open existing full-size viewer | Native player, controls and explicit playback               |
| Visible inactive      | Static preview, selectable                   | Static poster, selectable; no video element/source attached |
| Outside visible stack | Not rendered in the stage                    | No player, stream, or decoder                               |
| Re-selected           | Normal preview                               | Recreate player at saved position, paused                   |

### 4.1 Video lifecycle (required)

```mermaid
stateDiagram-v2
    [*] --> Outside
    Outside --> Poster: enters visible stack
    Poster --> Outside: leaves visible stack
    Outside --> Loading: selected directly
    Poster --> Loading: promoted
    Loading --> Paused: metadata ready, restore time
    Paused --> Playing: explicit play
    Playing --> Paused: pause or ended
    Loading --> Release: deselected or unmount
    Playing --> Release: deselected or unmount
    Paused --> Release: deselected or unmount
    Release --> Poster: remains visible
    Release --> Outside: hidden or unmounted
    Loading --> Error: load fails
    Paused --> Error: media fails
    Playing --> Error: media fails
    Error --> Loading: retry while active
    Error --> Release: deselected or unmount
```

State meanings:

- **Outside / Poster:** No mounted video element, attached source, stream or decoder. A visible inactive item uses its own static poster, including previously played videos.
- **Loading / Paused / Playing:** Only the active asset may have a player; attach its sources with `preload="metadata"` (a browser hint, not a byte limit) and `playsinline`. Show its poster until ready. The initial active video follows the same loading-to-paused path.
- **Release:** Retain the last valid playback position by stable ID, pause, detach/unmount the source and release the player. Session-local position only; no persistent storage.
- **Error:** Retain poster and caption, expose an accessible retry/error message and allow navigation. If the poster fails or is missing, use a neutral aspect-ratio-preserving preview with the video title and play indicator.

### 4.2 Switching between videos

```mermaid
sequenceDiagram
    actor U as Visitor
    participant G as Gallery
    participant O as Outgoing player
    participant N as Incoming player
    U->>G: Select another item
    G->>O: Read valid currentTime and pause
    G->>G: Save time by stable ID
    G->>O: Detach source and release
    G->>G: Update active ID and generation
    opt Incoming item is video
        G->>N: Mount player with poster
        N-->>G: Metadata ready
        alt Selection still current
            G->>N: Restore saved time if seekable
            Note over N: Remain paused
        else Selection changed
            G->>G: Ignore stale metadata event
        end
    end
```

Where the outgoing asset is an image, skip the player-cleanup steps. Never autoplay on selection or restoration.

- Clamp saved time to available seekable range/duration. If seeking is unsupported, restart at zero. Preserve a completed video's end state; it may restart at zero on explicit play.
- Guard metadata/seek operations using active ID or selection generation. Preserve a pending saved position if metadata has not loaded; do not overwrite it with an uninitialised zero.
- Keep native mute, volume, seek and playback controls unless an accessible existing player is available. Retain supplied caption tracks/transcripts for recordings with meaningful speech or audio.

### 4.3 Full-size video viewing

```mermaid
flowchart TD
    A["Active inline player"] -->|Open existing video viewer| B["Save time; pause inline player"]
    B --> C["Viewer owns playback"]
    C -->|Close viewer| D["Save viewer time; stop viewer playback"]
    D --> E["Restore inline position, paused"]
```

Reuse the existing viewer if it supports video. Otherwise, native video fullscreen is sufficient when available. Never leave two players playing; pausing or releasing the player on gallery unmount is mandatory.

Only-one-player scope is per gallery instance. Reuse any existing site-wide coordination if present; this specification does not mandate new global playback infrastructure.

## 5. Interaction and accessibility

### 5.1 Selection and activation

```mermaid
flowchart TD
    A["User interaction"] --> B{"Interaction type"}
    B -->|"Neighbour / indicator / arrows"| C["Select item"]
    B -->|"Active image"| D["Open existing image viewer"]
    B -->|"Active video"| E["Operate native player, without navigation"]
    C --> F["Make item foreground"]
    F --> G["Update item label, caption and count"]
    F --> H{"Media type"}
    H -->|Image| I["Show full preview"]
    H -->|Video| J["Mount paused player"]
```

- Previous/next select exactly one position; disable at first/last item respectively. Direct indicators activate their associated item.
- Left/right arrows navigate only when gallery navigation or item controls have focus, not within native player controls. Optional swipe navigates only on intentional horizontal gestures outside player areas.
- Escape closes the existing viewer without otherwise changing selection.

### 5.2 Accessibility

- No automatic cycling. No hover-only essential interactions.
- Use semantic buttons for inactive preview targets and navigation; do not nest a video or interactive video controls inside a button.
- Use labelled figure/group semantics: accessible gallery name from title, position and active item label announced through a polite live region on selection. Avoid announcing playback-time events. Give selection indicators descriptive labels such as "Show screen 3: Budget summary", and mark the current one with aria-current.
- Preserve meaningful image alt text, and provide an accessible video title, caption and transcript/caption tracks where supplied. The inactive button's accessible name must identify the item and media type; redundant poster alt text may be empty.
- Visible keyboard focus, logical original-order tab stops, minimum 44px usable pointer targets for navigation where possible. Hidden assets are removed from focus order and accessibility tree; inactive visible items remain available.
- Keep focus on stable navigation controls after activation. If a promoted preview button disappears, transfer focus to the active image button or a labelled active video container/appropriate player control without scrolling the page. Return viewer focus to its opener.
- Respect prefers-reduced-motion: selection and layout remain usable without animation.
- If swipe is implemented, preserve normal vertical page scrolling and never intercept seeking or other video-control gestures. The buttons provide a complete alternative.

## 6. Proposed data / component API

The declarations below define a **proposed adapter contract**, not the current repository's exact type names. Reconcile with existing Project, image optimisation and projectVideos definitions before implementation. Preserve existing source fields, rendition metadata and captions rather than copying assets.

```ts
type GalleryMediaBase = {
  id: string; // stable, unique within the gallery
  title: string;
  caption?: string;
  width: number; // positive intrinsic dimensions
  height: number;
};

type GalleryImage = GalleryMediaBase & {
  type: "image";
  src: string;
  fullSrc?: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  tone?: string; // preserve existing media theme if applicable
};

type GalleryVideo = GalleryMediaBase & {
  type: "video";
  sources: ReadonlyArray<{ src: string; type?: string }>;
  poster: string;
  tracks?: ReadonlyArray<{
    src: string;
    kind: "captions" | "subtitles" | "descriptions" | "chapters" | "metadata";
    srclang?: string;
    label?: string;
    default?: boolean;
  }>;
  transcript?: string;
};

type GalleryMediaItem = GalleryImage | GalleryVideo;

interface StackedMediaGalleryProps {
  title: string;
  deviceLabel?: string;
  caption?: string; // fallback if active item has no caption
  items: readonly GalleryMediaItem[];
  initialIndex?: number; // default 0; clamp to valid range
  maxVisible?: 3 | 5; // default 3; fit may reduce count
  overlap?: number; // default 0.35; validate 0 <= value < 1
  secondaryScale?: number; // default 0.90; validate 0 < value <= 1
  maxImageHeight?: number; // default 640; CSS pixels, applies to videos too
}
```

Use the existing framework image metadata in the adapter if it provides `w`/`h` (rather than `width`/`height`). Validate positive dimensions, unique IDs, non-empty sources, supported media kinds and valid configuration at data/build boundaries where possible. Require a poster for video in the data contract; still handle a broken URL gracefully.

Example (illustrative IDs only; no claim that additional screenshots exist):

```tsx
<StackedMediaGallery
  title="Choose leases and inspect balances"
  deviceLabel="Mobile"
  items={leaseMedia}
  maxVisible={3}
  overlap={0.35}
  secondaryScale={0.9}
  maxImageHeight={640}
/>
```

Use component-local state (e.g. Qwik signals and a serializable map/object of playback positions), stable keys by item ID, and a browser-only player reference. Do not serialize a DOM element or create a media player during SSR. The initial stage is deterministic on server and client; responsive styling should not cause a hydration mismatch. Measure the container only on the client if CSS alone is insufficient; clean up any observers.

If the input changes, retain the current item by ID when possible; otherwise clamp selection to a valid remaining index, pause/remove any outgoing player, and clear stale playback entries. For an empty collection render no component. For one item use the existing single-media presentation with no stack or navigation (video behaviour still follows §4).

## 7. Portfolio integration

The provided project definitions contain `images` arrays with optimised imports or `src`, `fullSrc`, `alt`, `caption`, and, in some entries, `w`/`h` and `tone`. They also use `videos` referencing `projectVideos`, both at project level and within sections. The current type definitions, component implementations and video manifest were not supplied, so their exact APIs must be inspected in the implementation repository.

```mermaid
flowchart TD
    A["Existing project media definitions"] --> B{"Explicit stacked group?"}
    B -->|No| C["Existing media presentation"]
    B -->|Yes| D["Ordered image and video references"]
    D --> E["Normalise with media adapters"]
    E --> F["StackedMediaGallery"]
    F --> G["Reuse existing image renderer / viewer"]
    F --> H["Reuse existing video player"]
```

Prefer the existing media group abstraction if available: for example, `presentation: "stacked"`, shared title, ordered references to existing descriptors. Introduce only the stack layout and lifecycle manager. Do not indiscriminately merge all project `images` and `videos` arrays or change their existing order. Preserve optimised renditions, full-resolution links and original assets; do not duplicate media files.

- Apply the new variant only to explicitly grouped assets; all non-opted-in media retain their current rendering. Keep existing project routes, copy, and approved Cobalt Slate Gold styling.
- Use the lease-balance mobile media as the initial integration example once additional related assets are available. Do not create artificial evidence screenshots to populate the gallery.
- Keep implementation narrowly scoped; do not introduce new dependencies for layout or state unless justified by an existing architectural convention.

## 8. Acceptance criteria and verification

| ID   | Scenario                            | Pass condition                                                                                                                                 |
| ---- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| AC01 | Three portrait images               | Foreground fully visible; adjacent previews overlap; no additional stage height relative to one fitted image of equal aspect ratio             |
| AC02 | Five or more mixed assets           | Maximum visible count respected; all items reachable in original order; no duplicates; stage height stable                                     |
| AC03 | Select background image             | Selected image becomes active; title stable; item label, caption and count update                                                              |
| AC04 | Select background video             | Correct poster becomes native player; remains paused until explicit play                                                                       |
| AC05 | Switch away mid-playback            | Old playback/audio stops; player/source removed; current time retained                                                                         |
| AC06 | Return to video                     | Position restored within normal seek tolerance (e.g. ±1s for seekable recordings); remains paused                                              |
| AC07 | Rapid video navigation              | Only current player exists; no stale seek/play, overlapping audio or uncaught promise errors                                                   |
| AC08 | Inactive video network              | No requests for its video source while it has never been activated; poster requests are permitted                                              |
| AC09 | Desktop and narrow containers       | Stage fits at 320, 375, 640, 900 and 1200px viewport widths and in a narrow content column; active item uncropped; no horizontal page overflow |
| AC10 | Mixed aspect ratios                 | Portrait/landscape content fits without stretching; height stable, controls remain accessible; neighbour count reduces if needed               |
| AC11 | Keyboard and screen reader          | All items accessible via labelled controls, correct order, active selection announced, no hidden focus targets; native player keys unaffected  |
| AC12 | Reduced motion                      | Navigation works without animation                                                                                                             |
| AC13 | Empty/one/two items                 | No rendering for empty; existing single-media variant for one; valid two-item stack without duplicate/empty cards                              |
| AC14 | End of gallery                      | Finite navigation; first/last arrows disabled; no unexpected wrapping                                                                          |
| AC15 | Missing media or metadata           | Error/placeholder state keeps layout stable; other items still selectable; unsupported resume falls back safely                                |
| AC16 | Image viewer                        | Correct full-resolution asset opens; closing restores focus and gallery state                                                                  |
| AC17 | Video fullscreen/viewer and unmount | Playback cannot continue in an old inline/detached player; position retained when returning to same gallery                                    |
| AC18 | Existing project regression         | Non-opted-in images/videos, captions, navigation and theme remain unchanged                                                                    |
| AC19 | SSR and responsive loading          | No layout shift from missing media dimensions, hydration warnings or inaccessible pre-enhancement state                                        |
| AC20 | Data changes                        | Stable ID selection maintained or valid fallback; removed video stops and stale playback state is discarded                                    |

Test coverage should include pure layout/selection calculations, component media lifecycle and keyboard interactions, and real-browser playback/network checks. Verify desktop Safari/Chromium and touch layouts, including native video controls; use real seekable fixtures rather than asserting browser buffering via mocks alone.

## 9. Definition of done

- Implement reusable component and schema/adapter integration, with existing gallery patterns preserved.
- Demonstrate image-only, video-only and mixed groups with one, two, three, and more than three assets.
- Verify visual fit against the supplied screenshot's approximately 630px-tall media stage.
- Pass applicable acceptance criteria and existing application checks.
- Document configuration and how to opt in to the new presentation.

**Design decision:** static posters for background videos, no autoplay on promotion, finite item ordering, and no global playback infrastructure added by default. These defaults prioritise useful previews, performance and predictable behaviour.
