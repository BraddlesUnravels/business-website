import { component$ } from "@builder.io/qwik";
import { hero } from "~/content/homepage";
import { homepageActionClass } from "~/components/ui/homepage/sections";
import { Typography } from "~/components/ui/typography";

export default component$(() => (
  <header id="header-intro" class="scroll-mt-24 py-10 lg:py-20">
    <Typography variant="eyebrow" tone="brand">
      {hero.eyebrow}
    </Typography>
    <Typography
      variant="display"
      class="mt-5 text-5xl sm:text-6xl lg:mt-8 lg:text-7xl"
    >
      <span class="block">{hero.headline[0]}</span>{" "}
      <span class="text-accent mt-4 block lg:mt-7">{hero.headline[1]}</span>
    </Typography>
    <div class="mt-8 grid max-w-5xl gap-6 lg:mt-12">
      {hero.paragraphs.map((paragraph) => (
        <Typography key={paragraph} variant="body-large">
          {paragraph}
        </Typography>
      ))}
    </div>
    <div class="mt-8 flex flex-wrap gap-4">
      <a href="/#contact" class={homepageActionClass}>
        {hero.primaryAction}
      </a>
      <a href="/#selected-projects" class={homepageActionClass}>
        {hero.secondaryAction}
      </a>
    </div>
    <ul
      id="hero-proof-points"
      class="mt-10 grid gap-6 border-y border-white/8 py-6 sm:grid-cols-3"
    >
      {hero.proofPoints.map((point) => (
        <li key={point.value}>
          <Typography as="p" variant="heading-3" tone="brand">
            {point.value}
          </Typography>
          <Typography class="mt-1">{point.label}</Typography>
        </li>
      ))}
    </ul>
  </header>
));
