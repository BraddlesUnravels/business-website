import { component$ } from "@builder.io/qwik";
import { Typography } from "../typography";
import { LuArrowUpRight } from "@qwikest/icons/lucide";
import type { Project } from "~/content/types";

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
          <a
            key={link.href}
            href={link.href}
            class="border-line-action text-brand-bright hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-brand-bright flex flex-row items-center rounded-md border px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {link.label} <LuArrowUpRight class="ml-2" />
          </a>
        ))}
      </div>
    </div>
  </footer>
));
