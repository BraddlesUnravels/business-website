import { component$ } from "@builder.io/qwik";
import { Typography } from "../typography";
import { LuArrowUpRight } from "@qwikest/icons/lucide";
import type { Project } from "~/content/types";
import { SupportingActionLink } from "../button/supporting-action-link";

const fallback = [{ label: "View all projects", href: "/#selected-projects" }];

export const ProjectRelatedLinks = component$<{
  links: Project["related"];
}>(({ links }) => (
  <footer class="border-line border-t">
    <div class="mx-auto w-full px-5 py-16 sm:px-8 lg:px-10">
      <Typography
        as="p"
        variant="x-small"
        tone="brand"
        class="font-mono font-semibold tracking-[0.16em] uppercase"
      >
        Continue exploring
      </Typography>

      <div class="mt-6 flex flex-wrap gap-3">
        {(links.length ? links : fallback).map((link) => (
          <SupportingActionLink
            key={link.href}
            href={link.href}
            text={link.label}
            end-icon={<LuArrowUpRight class="ml-2" />}
          />
        ))}
      </div>
    </div>
  </footer>
));
