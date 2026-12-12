import { describe, expect, it } from "vitest";
import { validateGallery } from "~/components/ui/stacked-media-gallery/gallery-items";
import type { Project } from "~/content/types";

const projectModules = import.meta.glob<{ default: Project }>(
  "../../src/content/projects/*.ts",
  { eager: true },
);

const projects = Object.entries(projectModules).map(([path, module]) => ({
  path,
  project: module.default,
}));

describe("authored project galleries", () => {
  it("should validate every gallery in every project module", () => {
    const galleries = projects.flatMap(({ path, project }) =>
      project.sections.flatMap((section) =>
        section.gallery
          ? [{ path, project, section, gallery: section.gallery }]
          : [],
      ),
    );

    expect(galleries.map(({ project }) => project.slug)).toEqual([
      "lease-balance-calculation",
    ]);

    for (const { path, project, gallery } of galleries) {
      const { problems } = validateGallery(gallery);
      expect(problems, `${path}: ${gallery.id} should be valid`).toEqual([]);
      expect(
        gallery.items.length,
        `${project.slug}:${gallery.id} needs at least two authored items`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("should keep gallery IDs unique within each project", () => {
    for (const { path, project } of projects) {
      const galleryIds = project.sections.flatMap(({ gallery }) =>
        gallery ? [gallery.id] : [],
      );
      expect(
        new Set(galleryIds).size,
        `${path} has duplicate gallery IDs`,
      ).toBe(galleryIds.length);
    }
  });

  it("should not list gallery media again in its section media arrays", () => {
    for (const { path, project } of projects) {
      for (const section of project.sections) {
        const gallery = section.gallery;
        if (!gallery) continue;

        const sectionImageSources = new Set(
          section.images?.map(({ src }) => src) ?? [],
        );
        const sectionVideoIds = new Set(
          section.videos?.map(({ id }) => id) ?? [],
        );

        for (const item of gallery.items) {
          const identity =
            item.kind === "image" ? item.image.src : item.video.id;
          const isListedTwice =
            item.kind === "image"
              ? sectionImageSources.has(identity)
              : sectionVideoIds.has(identity);

          expect(
            isListedTwice,
            `${path}:${gallery.id} repeats ${item.kind} ${identity}`,
          ).toBe(false);
        }
      }
    }
  });
});
