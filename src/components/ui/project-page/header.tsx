import { Slot, component$ } from "@builder.io/qwik";
import type { Project } from "~/content/types";
import { GithubRepoButton } from "../github-repo-button";
import { CardRow } from "../project-display/stat-card";
import { ProjectImages } from "../image-list";
import { OptionalMedia } from "../media-player";
import { Typography } from "../typography";

type HeaderProps = {
  project: Pick<
    Project,
    | "category"
    | "title"
    | "introduction"
    | "repoUrl"
    | "metrics"
    | "images"
    | "videos"
  >;
};

export const ProjectHeader = component$<HeaderProps>(({ project }) => {
  return (
    <header class="w-full pt-10 pb-12 sm:pt-16 sm:pb-16">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <a
          href="/#selected-projects"
          class="group text-ink-muted hover:text-brand-bright focus-visible:outline-brand-bright inline-flex items-center gap-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <span
            aria-hidden="true"
            class="transition-transform group-hover:-translate-x-1"
          >
            ←
          </span>
          Selected work
        </a>
        <GithubRepoButton url={project.repoUrl} />
      </div>

      <div class="mt-10 max-w-5xl sm:mt-12">
        <Typography variant="eyebrow" tone="brand">
          {project.category}
        </Typography>
        <h1 class="font-display text-ink mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance">
          {project.title}
        </h1>
        <p class="text-ink-soft mt-6 max-w-4xl text-lg leading-relaxed">
          {project.introduction}
        </p>
        <Slot name="actions" />
      </div>

      <CardRow metrics={project.metrics} />

      <OptionalMedia video={project.videos} />

      <ProjectImages
        images={project.images}
        sizes="(min-width: 1152px) 1072px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)"
      />
    </header>
  );
});
