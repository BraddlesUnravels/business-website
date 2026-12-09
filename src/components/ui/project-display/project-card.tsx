import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { Typography } from "~/components/ui/typography";
import { LuArrowUpRight } from "@qwikest/icons/lucide";
import type { CardProps } from "./feature-card";
import { twMerge } from "~/lib/tw-merge";

const twProjectCard = twMerge([
  "project-card group h-full",
  "flex min-w-0 flex-col rounded-xl p-5",
  "transition duration-200 ease-out",
  "hover:border-line-card-hover hover:bg-surface-card-hover",
  "focus-visible:outline-accent",
  "focus-visible:outline-2 focus-visible:outline-offset-4",
  "motion-reduce:transition-none",
]);

export default component$<CardProps>(({ project, index }) => (
  <Link id="project-card" href={project.path} class={twProjectCard}>
    <div class="mb-2 flex items-start justify-between gap-4">
      <Typography
        variant="x-small"
        tone="brand"
        class="font-mono font-semibold tracking-wider uppercase [word-spacing:-0.12em]"
      >
        {project.category}
      </Typography>

      <Typography
        variant="x-small"
        tone="brand-muted"
        class="font-mono font-semibold tracking-wider uppercase [word-spacing:-0.12em]"
      >
        {String(index + 1).padStart(2, "0")}
      </Typography>
    </div>

    <Typography
      as="h3"
      variant="body-large"
      class="font-display mt-3 leading-snug font-semibold tracking-[-0.035em] text-balance"
    >
      {project.title}
    </Typography>

    <Typography variant="small" tone="soft" class="mt-3 leading-relaxed">
      {project.description}
    </Typography>

    <div class="mt-auto pt-5">
      <ul class="text-ink-muted m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-xs">
        {project.evidence.map((item, i) => (
          <li key={item} class="flex items-center gap-3">
            {i !== 0 && (
              <span
                aria-hidden="true"
                class="text-ink self-center text-lg leading-none font-bold"
              >
                ·
              </span>
            )}
            <Typography as="span" variant="small" class="self-center">
              {item}
            </Typography>
          </li>
        ))}
      </ul>

      <div class="text-accent mt-5 flex items-center justify-between gap-4">
        <Typography variant="body" tone="accent" class="font-medium">
          View project
        </Typography>

        <Typography
          aria-hidden="true"
          variant="body"
          tone="accent"
          class="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
        >
          <LuArrowUpRight class="h-[1em] w-[1em]" />
        </Typography>
      </div>
    </div>
  </Link>
));
