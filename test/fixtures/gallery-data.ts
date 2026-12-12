import type { ProjectGallery, ProjectGalleryItem } from "~/content/types";
import poster from "./gallery-media/gallery-demo.jpg?url&no-inline";
import clip from "./gallery-media/gallery-demo.mp4?url&no-inline";
import landscape from "./gallery-media/gallery-landscape.svg?url&no-inline";
import tall from "./gallery-media/gallery-tall.svg?url&no-inline";

const image = (number: number, wide = false): ProjectGalleryItem => ({
  kind: "image",
  name: `Screen ${number}`,
  image: {
    src: `${wide ? landscape : poster}#image-${number}`,
    fullSrc: wide ? landscape : poster,
    w: wide ? 844 : 390,
    h: wide ? 390 : 844,
    alt: `Synthetic screen ${number}`,
    caption: `Screen ${number} caption.`,
  },
});

const video = (number: number): ProjectGalleryItem => ({
  kind: "video",
  name: `Recording ${number}`,
  video: {
    id: `recording-${number}`,
    title: `Recording ${number}`,
    label: "Mobile",
    src: `${clip}${clip.includes("?") ? "&" : "?"}recording=${number}`,
    poster,
    width: 390,
    height: 844,
    seconds: 6,
    caption: `Recording ${number} caption.`,
    autoPlay: true,
    loop: true,
  },
});

export const fixtureGallery = (scenario: string): ProjectGallery => {
  const firstVideo = video(1);
  const firstImage = image(1);
  const items: Record<string, ProjectGalleryItem[]> = {
    images: [image(1), image(2), image(3)],
    two: [image(1), image(2)],
    five: [image(1), image(2, true), video(1), image(4), video(2)],
    extreme: [
      image(1, true),
      {
        kind: "image",
        name: "Long screen",
        image: {
          src: tall,
          w: 100,
          h: 1000,
          alt: "Synthetic long screen",
          caption: "Long portrait fixture.",
        },
      },
    ],
    videos: [image(1), video(1), video(2)],
    recordings: [video(1), video(2)],
    "video-first": [video(1), image(2), video(2)],
    empty: [],
    "single-image": [image(1)],
    "single-video": [video(1)],
    "missing-image": [
      firstImage.kind === "image"
        ? {
            ...firstImage,
            image: { ...firstImage.image, src: "/missing-gallery-image.jpg" },
          }
        : firstImage,
      image(2),
    ],
    "missing-video": [
      image(1),
      firstVideo.kind === "video"
        ? {
            ...firstVideo,
            video: { ...firstVideo.video, src: "/missing-gallery-video.mp4" },
          }
        : firstVideo,
      image(3),
    ],
    "missing-poster": [
      image(1),
      firstVideo.kind === "video"
        ? {
            ...firstVideo,
            video: {
              ...firstVideo.video,
              poster: "/missing-gallery-poster.jpg",
            },
          }
        : firstVideo,
      image(3),
    ],
    data: [image(1), video(1), video(2)],
    "count-change": [image(1), video(1)],
    instances: [image(1), image(2), image(3)],
  };
  return {
    id: `fixture-${scenario}`,
    title: "Gallery fixture",
    deviceLabel: "Mobile",
    items: items[scenario] ?? [],
  };
};
