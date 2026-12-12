import { component$, useSignal } from "@builder.io/qwik";
import { createDOM } from "@builder.io/qwik/testing";
import { renderToString } from "@builder.io/qwik/server";
import { describe, expect, it, vi } from "vitest";
import { ProjectSection } from "~/components/ui/project-page/section";
import { StackedMediaGallery } from "~/components/ui/stacked-media-gallery/media-gallery";
import { GalleryVideo } from "~/components/ui/stacked-media-gallery/gallery-video";
import {
  galleryGeometry,
  galleryKeyTarget,
  galleryStackThreshold,
} from "~/components/ui/stacked-media-gallery/geometry";
import {
  galleryPresentation,
  toGalleryItems,
  validateGallery,
} from "~/components/ui/stacked-media-gallery/gallery-items";
import type {
  ProjectGallery,
  ProjectGalleryItem,
  ProjectImage,
  ProjectMedia,
} from "~/content/types";

vi.mock("~/components/ui/app-modal/image-viewer", () => ({
  ImageViewer: () => null,
}));

const image = (
  src: string,
  w = 390,
  h = 844,
  alt = `Image ${src}`,
): ProjectImage => ({
  src,
  w,
  h,
  alt,
  caption: `Caption ${src}`,
});

describe("gallery position restoration", () => {
  const Player = component$(() => {
    const generation = useSignal(1);
    const videoRef = useSignal<HTMLVideoElement>();
    const item = toGalleryItems(
      gallery([{ kind: "video", video: video("restore") }]),
    )[0]!;
    if (item.kind !== "video") return null;
    return (
      <GalleryVideo
        item={item}
        generation={generation}
        savedPosition={12}
        activated
        videoRef={videoRef}
        captionId="caption"
        onPlay$={() => {}}
      />
    );
  });

  it("should clamp a saved position and restore it only once per generation", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(<Player />);
    const element = screen.querySelector("video")!;
    Object.defineProperties(element, {
      seekable: { value: { length: 1, end: () => 6 } },
      currentTime: { value: 0, writable: true },
    });
    await userEvent("video", "loadedmetadata");
    expect(element.currentTime).toBe(6);
    element.currentTime = 2;
    await userEvent("video", "canplay");
    expect(element.currentTime).toBe(2);
  });

  it("should stay at zero when no range is seekable", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(<Player />);
    const element = screen.querySelector("video")!;
    Object.defineProperties(element, {
      seekable: { value: { length: 0 } },
      currentTime: { value: 0, writable: true },
    });
    await userEvent("video", "loadedmetadata");
    expect(element.currentTime).toBe(0);
  });
});

const video = (id: string, width = 390, height = 844): ProjectMedia => ({
  id,
  title: `Video ${id}`,
  label: "Mobile",
  src: `/${id}.mp4`,
  poster: `/${id}.jpg`,
  width,
  height,
  seconds: 8,
  caption: `Caption ${id}`,
  autoPlay: true,
  loop: true,
});

const gallery = (items: ProjectGalleryItem[]): ProjectGallery => ({
  id: "gallery-fixture",
  title: "Gallery fixture",
  deviceLabel: "Mobile",
  items,
});

const galleryImages = (count: number): ProjectGalleryItem[] =>
  Array.from({ length: count }, (_, index) => ({
    kind: "image" as const,
    image: image(`/image-${index + 1}.jpg`),
  }));

describe("stacked gallery geometry", () => {
  it("should gate stacking when a fitted long portrait cannot expose a 44px peek", () => {
    const items = toGalleryItems(
      gallery([
        { kind: "image", image: image("/landscape.jpg", 1600, 900) },
        { kind: "image", image: image("/long.jpg", 100, 1000) },
      ]),
    );
    const geometry = galleryGeometry(items, 0);
    // 44 / (0.9 * 0.1) = 488.888...px actual stage height.
    expect(geometry.canStack).toBe(true);
    expect(geometry.minimumStackHeight).toBe(489);
    expect(
      galleryGeometry(
        toGalleryItems(
          gallery([
            { kind: "image", image: image("/landscape.jpg", 1600, 900) },
            { kind: "image", image: image("/too-long.jpg", 50, 1000) },
          ]),
        ),
        0,
      ).canStack,
    ).toBe(false);
  });

  it("should use a hand-computed 44px peek threshold and bucket it upward", () => {
    const portraitItems = toGalleryItems(
      gallery([
        { kind: "image", image: image("/portrait.jpg", 2, 5) },
        { kind: "image", image: image("/portrait-2.jpg", 2, 5) },
      ]),
    );

    // At 2/5, a 512px solo stage is 204.8px wide; 75% plus 88px is 241.6px.
    // The minimum supported container-query bucket that can expose that peek is 280px.
    expect(galleryStackThreshold(portraitItems)).toBe(280);
    expect(galleryGeometry(portraitItems, 0).overlapStart).toBe(0.35);
    expect(galleryGeometry(portraitItems, 0).neighbourScale).toBe(0.9);
  });

  it("should round a wide-item threshold up to the next stack bucket", () => {
    const landscapeItems = toGalleryItems(
      gallery([
        { kind: "image", image: image("/wide.jpg", 16, 9) },
        { kind: "image", image: image("/wide-2.jpg", 16, 9) },
      ]),
    );

    expect(galleryStackThreshold(landscapeItems)).toBe(360);
    expect(galleryStackThreshold(landscapeItems)).toBeGreaterThanOrEqual(
      Math.min(0.75 * 512 * (16 / 9) + 88, 352),
    );
  });

  it("should derive the most portrait ratio for mixed content", () => {
    const mixedItems = toGalleryItems(
      gallery([
        { kind: "image", image: image("/landscape.jpg", 16, 9) },
        { kind: "image", image: image("/portrait.jpg", 3, 5) },
      ]),
    );

    expect(galleryGeometry(mixedItems, 0).minAspectRatio).toBe(3 / 5);
    expect(galleryGeometry(mixedItems, 1).activeAspectRatio).toBe(3 / 5);
  });

  it("should round exact readability boundaries upward only when exceeded", () => {
    const items = (ratio: number) =>
      toGalleryItems(
        gallery([
          { kind: "image", image: image("/one.jpg", ratio, 1) },
          { kind: "image", image: image("/two.jpg", ratio, 1) },
        ]),
      );
    expect(galleryStackThreshold(items(0.5))).toBe(280);
    expect(galleryStackThreshold(items(0.5001))).toBe(320);
    expect(galleryStackThreshold(items((320 - 88) / 384))).toBe(320);
    expect(galleryStackThreshold(items((320 - 88) / 384 + 0.0001))).toBe(360);
  });

  it.each([
    { count: 1, active: 0, expected: [] },
    { count: 2, active: 0, expected: [1] },
    { count: 3, active: 1, expected: [0, 2] },
    { count: 4, active: 3, expected: [2] },
    { count: 5, active: 2, expected: [1, 3] },
  ])(
    "should expose only immediate neighbours for $count items at $active",
    ({ count, active, expected }) => {
      const items = toGalleryItems(gallery(galleryImages(count)));
      expect(
        galleryGeometry(items, active).neighbours.map(({ index }) => index),
      ).toEqual(expected);
    },
  );

  it("should ignore modifiers and keep arrow navigation finite", () => {
    expect(galleryKeyTarget("ArrowRight", 0, 3)).toBe(1);
    expect(galleryKeyTarget("ArrowLeft", 2, 3)).toBe(1);
    expect(galleryKeyTarget("ArrowLeft", 0, 3)).toBeUndefined();
    expect(galleryKeyTarget("ArrowRight", 2, 3)).toBeUndefined();
    expect(
      galleryKeyTarget("ArrowRight", 0, 3, { altKey: true }),
    ).toBeUndefined();
    expect(
      galleryKeyTarget("ArrowLeft", 1, 3, { ctrlKey: true }),
    ).toBeUndefined();
    expect(
      galleryKeyTarget("ArrowRight", 1, 3, { metaKey: true }),
    ).toBeUndefined();
    expect(galleryKeyTarget("Enter", 1, 3)).toBeUndefined();
  });
});

describe("gallery validation and adapter", () => {
  it("should report duplicate identities and drop later duplicates at runtime", () => {
    const duplicateImage = image("/same.jpg");
    const result = validateGallery(
      gallery([
        { kind: "image", image: duplicateImage },
        { kind: "image", image: duplicateImage },
      ]),
    );

    expect(result.items).toHaveLength(1);
    expect(result.problems).toEqual([
      expect.stringContaining("gallery-fixture"),
    ]);
    expect(result.problems[0]).toContain("/same.jpg");
  });

  it("should reject invalid IDs and whitespace-only titles", () => {
    expect(
      validateGallery({
        ...gallery(galleryImages(2)),
        id: "Invalid ID",
      }).problems[0],
    ).toContain("kebab-case");

    const invalidTitle = validateGallery({
      ...gallery(galleryImages(2)),
      title: "  ",
    });

    expect(invalidTitle.problems[0]).toContain("non-empty title");
    expect(invalidTitle.items).toEqual([]);
  });

  it("should reject rich device labels and blank explicit item names", () => {
    expect(
      validateGallery({
        ...gallery(galleryImages(2)),
        deviceLabel: "<b>Mobile</b>",
      }).problems[0],
    ).toContain("plain text");
    expect(
      validateGallery(
        gallery([{ kind: "image", image: image("/one.jpg"), name: " " }]),
      ).problems[0],
    ).toContain("/one.jpg");
  });

  it("should drop malformed items but keep the other valid item", () => {
    const invalidDimensions = image(
      "/bad-dimensions.jpg",
      0,
      Number.POSITIVE_INFINITY,
    );
    const result = validateGallery(
      gallery([
        { kind: "image", image: invalidDimensions },
        { kind: "image", image: image("/good.jpg") },
      ]),
    );

    expect(result.items.map(({ src }) => src)).toEqual(["/good.jpg"]);
    expect(result.problems[0]).toContain("gallery-fixture");
    expect(result.problems[0]).toContain("/bad-dimensions.jpg");
  });

  it.each([
    { field: "source", source: "", poster: "/poster.jpg", caption: "Caption" },
    { field: "poster", source: "/video.mp4", poster: "", caption: "Caption" },
    {
      field: "caption",
      source: "/video.mp4",
      poster: "/poster.jpg",
      caption: " ",
    },
  ])(
    "should omit a video with an invalid $field",
    ({ source, poster, caption }) => {
      const invalidVideo: ProjectMedia = {
        ...video("invalid"),
        src: source,
        poster,
        caption,
      };
      const result = validateGallery(
        gallery([{ kind: "video", video: invalidVideo }]),
      );

      expect(result.items).toEqual([]);
      expect(result.problems[0]).toContain("gallery-fixture");
      expect(result.problems[0]).toContain("invalid");
    },
  );

  it("should omit an image without alt text or a non-empty caption", () => {
    const noAlt = { ...image("/no-alt.jpg"), alt: "" };
    const noCaption = { ...image("/no-caption.jpg"), caption: "" };
    const result = validateGallery(
      gallery([
        { kind: "image", image: noAlt },
        { kind: "image", image: noCaption },
      ]),
    );

    expect(result.items).toEqual([]);
    expect(result.problems).toHaveLength(2);
    expect(result.problems.join(" ")).toContain("/no-alt.jpg");
    expect(result.problems.join(" ")).toContain("/no-caption.jpg");
  });

  it("should use item-name defaults and strip non-gallery video controls", () => {
    const items = toGalleryItems(
      gallery([
        { kind: "image", image: image("/image.jpg") },
        { kind: "video", video: video("video") },
      ]),
    );

    expect(items[0]).toMatchObject({
      kind: "image",
      key: "image:/image.jpg",
      name: "Image /image.jpg",
      src: "/image.jpg",
      fullSrc: "/image.jpg",
      alt: "Image /image.jpg",
      caption: "Caption /image.jpg",
      w: 390,
      h: 844,
    });
    expect(items[1]).toMatchObject({
      kind: "video",
      key: "video:video",
      name: "Video video",
      src: "/video.mp4",
      poster: "/video.jpg",
      caption: "Caption video",
      title: "Video video",
      w: 390,
      h: 844,
    });
    expect(Object.keys(items[1]!)).toEqual([
      "kind",
      "key",
      "name",
      "src",
      "poster",
      "caption",
      "title",
      "w",
      "h",
    ]);
  });

  it("should preserve a supplied name and optional image metadata", () => {
    const items = toGalleryItems(
      gallery([
        {
          kind: "image",
          image: {
            ...image("/full.jpg"),
            srcset: "/small.jpg 400w",
            fullSrc: "/original.jpg",
          },
          name: "Compare the layout",
        },
      ]),
    );

    expect(items[0]).toMatchObject({
      name: "Compare the layout",
      srcset: "/small.jpg 400w",
      fullSrc: "/original.jpg",
    });
  });

  it.each([
    { count: 0, expected: "empty" },
    { count: 1, expected: "single" },
    { count: 2, expected: "stacked" },
  ] as const)(
    "should choose $expected presentation for $count valid items",
    ({ count, expected }) => {
      expect(
        galleryPresentation(toGalleryItems(gallery(galleryImages(count)))),
      ).toBe(expected);
    },
  );

  it("should return a problem rather than throw for unreadable runtime input", () => {
    const result = validateGallery(undefined as unknown as ProjectGallery);
    expect(result.items).toEqual([]);
    expect(result.problems).toHaveLength(1);
  });
});

describe("stacked gallery rendering", () => {
  const mixedGallery = gallery([
    { kind: "image", image: image("/front.jpg") },
    { kind: "video", video: video("first") },
    { kind: "image", image: image("/third.jpg") },
    { kind: "video", video: video("second") },
  ]);

  const ChangingGallery = component$(() => {
    const data = useSignal(mixedGallery);
    return (
      <>
        <button
          aria-label="Reverse"
          onClick$={() => {
            data.value = {
              ...data.value,
              items: [...data.value.items].reverse(),
            };
          }}
        >
          Reverse
        </button>
        <button
          aria-label="Remove selected"
          onClick$={() => {
            data.value = {
              ...data.value,
              items: data.value.items.filter(
                (item) =>
                  item.kind !== "image" || item.image.src !== "/third.jpg",
              ),
            };
          }}
        >
          Remove selected
        </button>
        <StackedMediaGallery gallery={data.value} />
      </>
    );
  });

  it("should retain identity after reordering and choose the nearest remaining item", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(<ChangingGallery />);
    await userEvent(
      'button[aria-label="Show item 3 of 4: Image /third.jpg"]',
      "click",
    );
    await userEvent('button[aria-label="Reverse"]', "click");
    expect(
      screen.querySelector('[role="group"]')?.getAttribute("aria-label"),
    ).toBe("Image /third.jpg, item 2 of 4");
    await userEvent('button[aria-label="Remove selected"]', "click");
    expect(
      screen.querySelector('[role="group"]')?.getAttribute("aria-label"),
    ).toBe("Video first, item 2 of 3");
  });

  it("should server-render the title, active item, hidden far previews and empty live region", async () => {
    const videoFirstGallery = gallery([
      { kind: "video", video: video("initial") },
      { kind: "image", image: image("/second.jpg") },
      { kind: "image", image: image("/third.jpg") },
      { kind: "video", video: video("inactive") },
    ]);
    const { html } = await renderToString(
      <StackedMediaGallery gallery={videoFirstGallery} />,
      {
        containerTagName: "div",
        symbolMapper: (name) => [name, "/test-qrl.js"],
      },
    );

    expect(html).toContain("Gallery fixture");
    expect(html).toContain("(Mobile)");
    expect(html).toContain('aria-label="Video initial, item 1 of 4"');
    expect(html).toContain(
      'aria-label="Show item 2 of 4, image: Image /second.jpg"',
    );
    expect(html).toContain('preload="none"');
    expect(html).not.toMatch(/<video[^>]*\ssrc=/);
    expect(html.replace(/<!--[\s\S]*?-->/g, "")).toContain(
      ">Play Video initial<",
    );
    expect(html).not.toContain("autoplay");
    expect(html.replace(/<!--[\s\S]*?-->/g, "")).toMatch(
      /aria-live="polite"[^>]*><\/p>/,
    );
    expect(html).toMatch(/hidden[^>]*aria-label="Show item 4 of 4/);
    expect(html).not.toMatch(/<video[^>]*src="\/inactive.mp4"/);
    expect(html).toMatch(
      /<button(?=[^>]*aria-label="Previous item")(?=[^>]*aria-disabled="true")[^>]*>/,
    );
    expect(html).toContain(">1 / 4<");
  });

  it("should announce a selected item and mount only its video player", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(<StackedMediaGallery gallery={mixedGallery} />);

    await userEvent(
      'button[aria-label="Show item 2 of 4: Video first"]',
      "click",
    );

    expect(screen.querySelectorAll("video")).toHaveLength(1);
    expect(screen.querySelector("video")?.getAttribute("src")).toBe(
      "/first.mp4",
    );
    expect(screen.querySelector("video")?.getAttribute("preload")).toBe(
      "metadata",
    );
    expect(screen.querySelector('[aria-live="polite"]')?.textContent).toBe(
      "Item 2 of 4, video: Video first",
    );
    expect(screen.querySelectorAll("video[src]")).toHaveLength(1);
    expect(screen.querySelector('button[aria-current="true"]')).toBeTruthy();

    Object.assign(screen.querySelector("video")!, {
      pause: vi.fn(),
      load: vi.fn(),
    });
    await userEvent('button[aria-label="Next item"]', "click");
    expect(screen.querySelectorAll("video")).toHaveLength(0);
    expect(screen.querySelector("video[src]")).toBeFalsy();
    expect(screen.querySelector('[aria-live="polite"]')?.textContent).toBe(
      "Item 3 of 4, image: Image /third.jpg",
    );
  });

  it("should render a single gallery item using the existing presentation", async () => {
    const { render, screen } = await createDOM();
    await render(
      <ProjectSection
        index={0}
        section={{
          title: "Single recording",
          gallery: gallery([{ kind: "video", video: video("solo") }]),
          images: [image("/duplicate.jpg")],
          videos: [video("duplicate")],
        }}
      />,
    );

    const player = screen.querySelector("video");
    expect(player?.getAttribute("src")).toBe("/solo.mp4");
    expect(player?.hasAttribute("autoplay")).toBe(false);
    expect(player?.hasAttribute("loop")).toBe(false);
    expect(screen.querySelectorAll("figure")).toHaveLength(1);
    expect(screen.querySelector('img[src="/duplicate.jpg"]')).toBeFalsy();
    expect(screen.querySelector('video[src="/duplicate.mp4"]')).toBeFalsy();
  });

  it("should keep separate gallery instances and navigations independent", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(
      <div>
        <StackedMediaGallery
          gallery={{ ...mixedGallery, id: "first-gallery", title: "First" }}
        />
        <StackedMediaGallery
          gallery={{ ...mixedGallery, id: "second-gallery", title: "Second" }}
        />
      </div>,
    );

    const nextButtons = screen.querySelectorAll(
      'nav button[aria-label="Next item"]',
    );
    await userEvent(nextButtons[0]!, "click");

    expect(
      screen
        .querySelectorAll('button[aria-current="true"]')[0]
        ?.getAttribute("aria-label"),
    ).toBe("Show item 2 of 4: Video first");
    expect(
      screen
        .querySelectorAll('button[aria-current="true"]')[1]
        ?.getAttribute("aria-label"),
    ).toBe("Show item 1 of 4: Image /front.jpg");
    expect(screen.querySelectorAll("nav span").length).toBeGreaterThan(0);
  });
});
