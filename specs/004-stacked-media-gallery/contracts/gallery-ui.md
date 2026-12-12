# UI contract: Stacked media gallery

**Status**: Owner-approved on 2026-12-12. This is the observable contract that
tests and reviewers assert against. It covers markup, names, states and
interaction. Data shape and geometry are in [data-model.md](../data-model.md).
Text in quotes is exact. `{n}` is the 1-based position, `{N}` the item
count, `{name}` the item name and `{kind}` is "image" or "video".

## Structure (server-rendered)

```text
figure[aria-labelledby=title]                      ← @container, height reserved
  h3#title  "{title}" span.muted "({deviceLabel})"
  div.stage
    button.preview[prev]  aria-label="Show item {n} of {N}, {kind}: {name}"
      img[alt=""]  (+ decorative play glyph for video)
    div.active-slot[role=group][tabindex=-1][aria-label="{name}, item {n} of {N}"]
      image: a[href=fullSrc][aria-haspopup=dialog][aria-label="Enlarge image: {alt}"] > img[alt={alt}]
      video: video[controls][playsinline][preload][poster][aria-label={title}][aria-describedby=caption]
    button.preview[next]  …
    (items beyond ±1: present, hidden from layout, focus and accessibility tree)
  figcaption#caption  "{name}" "{caption}"  [View full size] (images)
  nav controls: button "Previous item" · indicator buttons · "n / N" · button "Next item"
  p[aria-live=polite][aria-atomic=true].sr-only   ← empty at SSR
```

| Element        | Contract                                                                                                                                                                                       | Requirements           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Outer          | One `<figure>` named by the title; not a landmark; no `aria-roledescription`                                                                                                                   | FR-001, FR-025         |
| Title          | Unchanged by selection                                                                                                                                                                         | FR-001                 |
| Previews       | Buttons in original order; contain only an image (poster for videos); never a `<video>`                                                                                                        | FR-005, FR-014, FR-023 |
| Hidden items   | In HTML; `hidden`/`display:none`; not focusable; inactive videos never contain `<video>`, `<source>` or video `src`                                                                            | FR-004, FR-014, FR-030 |
| Active slot    | Persistent across selection; receives focus when the activated preview disappears                                                                                                              | FR-028                 |
| Video in front | At most one `<video>` per gallery; native `controls`; no `autoplay`, `loop` or `muted` attribute; `preload="none"` when first rendered by the server, `"metadata"` after a visitor promotes it | FR-014, FR-015, FR-018 |
| Indicators     | `aria-label="Show item {n} of {N}: {name}"`; active one has `aria-current="true"`; hit area ≥ 44×44px                                                                                          | FR-023, FR-025, FR-029 |
| Prev/Next      | `aria-label="Previous item"`/`"Next item"`; hit area ≥ 44×44px; at the ends `aria-disabled="true"`, focusable, inert, styled disabled                                                          | FR-006, FR-023, FR-024 |
| Count          | Visible text `"{n} / {N}"`; not live                                                                                                                                                           | FR-006                 |
| Live region    | Empty initially; on visitor selection exactly `"Item {n} of {N}, {kind}: {name}"`; no playback announcements                                                                                   | FR-026                 |
| Caption        | Shows the active item's name and caption; no group caption; images add a "View full size" button                                                                                               | FR-001, FR-022         |

## Interaction

| Input                                              | Result                                                                                                                  |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Activate a preview, indicator, Previous or Next    | Item becomes active. The count, caption, indicators and live region update. A leaving recording is released (see below) |
| Left/Right arrow on nav controls or previews       | Previous/next item; no wrap; ignored with Alt, Ctrl or Meta; default prevented only when handled                        |
| Arrow keys inside the active slot or player        | Native behaviour only (seek, volume)                                                                                    |
| Activate the active image link or "View full size" | Existing image viewer opens with `fullSrc`; Escape closes; focus returns to the opener; selection unchanged             |
| Native fullscreen on the video                     | Same element; no second player; time kept on exit                                                                       |
| Pointer hover                                      | No selection or state change                                                                                            |
| Reduced motion                                     | Same final state, no transition                                                                                         |

**Leaving recording**: save the position if metadata is loaded, pause, remove
the source, release the element and bump the generation, all before the new
item becomes active. **Returning recording**: paused; seek to the saved time
(±1s) on metadata, ignoring stale generations; start at 0 if not seekable.

## Error states

| Condition                    | Visible result                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Video load or decode failure | Poster and caption stay; `role="status"` text "This video could not be loaded." with link "Open the MP4 directly" and button "Try again"; navigation stays enabled |
| Poster or image failure      | A neutral box at the declared aspect ratio with the item name (and play glyph for video); stage height unchanged                                                   |
| Invalid authoring data       | Reported by the content test; at runtime the invalid item is omitted                                                                                               |

## Without scripting

Under `@media (scripting: none)` (`noscript:` variant), the gallery shows
every item in original order, each with its name and caption. Images link to
their full-size file. Videos show their poster linked to the MP4 file.
Navigation controls, count and previews are hidden. If the gallery's initial
active item is a video, its server-rendered `<video preload="none">` may remain
in the hidden interactive stage; the sequential poster/link fallback remains
visible and no video bytes are requested (FR-030, AC21; owner-accepted
limitation D28).

## Authoring (FR-037)

1. In a project module, choose a section whose related images and recordings
   should be compared.
2. Add `gallery: { id, title, deviceLabel?, items }`. Use
   `{ kind: "image", image: <existing ProjectImage> }` and
   `{ kind: "video", video: projectVideos["<id>"] }` in the intended order;
   add `name` only if the default (recording title or image alt) is unsuitable.
3. Remove those entries from the section's `images`/`videos`.
4. Run `bun run test.unit -- project-galleries` to validate.

Fixed behaviours authors cannot change: at most three visible, no autoplay
or loop (also for a single recording), no group caption, internal layout
constants, and no swipe. One valid item uses the existing single
presentation; none renders nothing. Media not added to a
gallery keeps its existing presentation.
