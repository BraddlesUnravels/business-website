import { component$ } from "@builder.io/qwik";
import { Typography } from "../typography";

export const ProjectReflection = component$<{ lesson?: string }>(
  ({ lesson }) =>
    lesson && (
      <aside class="border-line-feature bg-surface-feature-end rounded-lg border p-7 sm:p-9">
        <Typography
          as="p"
          class="text-brand font-mono text-xs font-semibold tracking-[0.16em] uppercase"
        >
          Key reflection
        </Typography>
        <Typography
          as="p"
          class="font-display text-ink mt-4 text-2xl font-medium tracking-tight"
        >
          {lesson}
        </Typography>
      </aside>
    ),
);
