import { component$ } from "@builder.io/qwik";
import { Typography } from "../typography";

export const ProjectReflection = component$<{ lesson?: string }>(
  ({ lesson }) =>
    lesson && (
      <aside class="border-line-feature bg-surface-feature-end rounded-lg border p-7 sm:p-9">
        <Typography
          as="p"
          variant="x-small"
          tone="brand"
          class="font-mono font-semibold tracking-[0.16em] uppercase"
        >
          Key reflection
        </Typography>
        <Typography
          as="p"
          variant="heading-3"
          class="font-display mt-4 leading-(--text-2xl--line-height) font-medium tracking-tight"
        >
          {lesson}
        </Typography>
      </aside>
    ),
);
