import { Slot, component$ } from "@builder.io/qwik";
import type { Project } from "~/content/types";
import { ProjectHeader } from "./header";
import { ProjectReflection } from "./reflection";
import { ProjectRelatedLinks } from "./related-links";
import { ProjectSection } from "./section";
import { ProjectTechnologies } from "./technologies";

export const ProjectPage = component$<{ project: Project }>(({ project }) => (
  <main class="relative isolate">
    <article class="m-0">
      <ProjectHeader project={project}>
        <div q:slot="actions" class="contents">
          <Slot name="actions" />
        </div>
      </ProjectHeader>

      <div class="mx-auto grid w-full gap-12 pb-24 lg:grid-cols-[minmax(0,1fr)_16rem] lg:pb-32">
        <div class="w-full">
          {project.sections.map((section, index) => (
            <ProjectSection
              key={section.title}
              section={section}
              index={index}
              slug={project.slug}
            />
          ))}
          <ProjectReflection lesson={project.lesson} />
        </div>
        <ProjectTechnologies technologies={project.technologies} />
      </div>

      <ProjectRelatedLinks links={project.related} />
    </article>
  </main>
));
