import type {
  ProjectGallery,
  ProjectGalleryItem,
  ProjectImage,
} from "~/content/types";

export type GalleryItem =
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

export type GalleryPresentation = "empty" | "single" | "stacked";

type GalleryValidation = {
  items: GalleryItem[];
  problems: string[];
};

const hasText = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object";
const validDimensions = (w: number, h: number): boolean =>
  Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0;

const itemIdentity = (item: ProjectGalleryItem): string =>
  item.kind === "image" ? item.image.src : item.video.id;

const normalizeItem = (
  item: ProjectGalleryItem,
  galleryId: string,
  problems: string[],
): GalleryItem | undefined => {
  const identity = itemIdentity(item);
  const label = `${galleryId} item "${identity}"`;
  if (item.name !== undefined && !hasText(item.name)) {
    problems.push(`${label} must have a non-empty display name when supplied.`);
    return undefined;
  }

  if (item.kind === "image") {
    const image = item.image;
    if (!validDimensions(image.w, image.h)) {
      problems.push(`${label} must have finite positive dimensions.`);
      return undefined;
    }
    if (!hasText(image.src)) {
      problems.push(`${label} must have a source.`);
      return undefined;
    }
    if (!hasText(image.alt)) {
      problems.push(`${label} must have alternative text.`);
      return undefined;
    }
    if (!hasText(image.caption)) {
      problems.push(`${label} must have a caption.`);
      return undefined;
    }

    return {
      kind: "image",
      key: `image:${image.src}`,
      name: item.name ?? image.alt,
      src: image.src,
      ...(image.srcset === undefined ? {} : { srcset: image.srcset }),
      fullSrc: image.fullSrc ?? image.src,
      alt: image.alt,
      caption: image.caption,
      w: image.w,
      h: image.h,
    };
  }

  const video = item.video;
  if (!hasText(video.id) || !hasText(video.title)) {
    problems.push(`${label} must have an identity and title.`);
    return undefined;
  }
  if (!validDimensions(video.width, video.height)) {
    problems.push(`${label} must have finite positive dimensions.`);
    return undefined;
  }
  if (!hasText(video.src)) {
    problems.push(`${label} must have a source.`);
    return undefined;
  }
  if (!hasText(video.poster)) {
    problems.push(`${label} must have a poster.`);
    return undefined;
  }
  if (!hasText(video.caption)) {
    problems.push(`${label} must have a caption.`);
    return undefined;
  }

  return {
    kind: "video",
    key: `video:${video.id}`,
    name: item.name ?? video.title,
    src: video.src,
    poster: video.poster,
    caption: video.caption,
    title: video.title,
    w: video.width,
    h: video.height,
  };
};

export const toGalleryItems = (gallery: ProjectGallery): GalleryItem[] =>
  validateGallery(gallery).items;

export const validateGallery = (gallery: ProjectGallery): GalleryValidation => {
  if (!isRecord(gallery) || !Array.isArray(gallery.items)) {
    return { items: [], problems: ["Gallery data must contain an item list."] };
  }
  const problems: string[] = [];
  const idIsValid =
    typeof gallery.id === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gallery.id);
  const titleIsValid = hasText(gallery.title);

  if (!idIsValid) {
    problems.push(`Gallery "${gallery.id}" must have a kebab-case ID.`);
  }
  if (!titleIsValid) {
    problems.push(`Gallery "${gallery.id}" must have a non-empty title.`);
  }
  if (
    gallery.deviceLabel !== undefined &&
    (typeof gallery.deviceLabel !== "string" ||
      /[<>]/.test(gallery.deviceLabel))
  ) {
    problems.push(`Gallery "${gallery.id}" device label must be plain text.`);
    return { items: [], problems };
  }

  if (!idIsValid || !titleIsValid) {
    return { items: [], problems };
  }

  const seen = new Set<string>();
  const items: GalleryItem[] = [];

  for (const item of gallery.items) {
    if (
      !isRecord(item) ||
      (item.kind !== "image" && item.kind !== "video") ||
      !isRecord(item.kind === "image" ? item.image : item.video)
    ) {
      problems.push(`Gallery "${gallery.id}" has an invalid item.`);
      continue;
    }
    const identity = itemIdentity(item);
    if (seen.has(`${item.kind}:${identity}`)) {
      problems.push(
        `Gallery "${gallery.id}" has duplicate item identity "${identity}".`,
      );
      continue;
    }
    seen.add(`${item.kind}:${identity}`);

    const normalized = normalizeItem(item, gallery.id, problems);
    if (normalized) items.push(normalized);
  }

  return { items, problems };
};

export const galleryPresentation = (
  items: readonly GalleryItem[],
): GalleryPresentation =>
  items.length === 0 ? "empty" : items.length === 1 ? "single" : "stacked";

export const asProjectImage = (
  item: Extract<GalleryItem, { kind: "image" }>,
): ProjectImage => ({
  src: item.src,
  ...(item.srcset === undefined ? {} : { srcset: item.srcset }),
  w: item.w,
  h: item.h,
  alt: item.alt,
  caption: item.caption,
  fullSrc: item.fullSrc,
});
