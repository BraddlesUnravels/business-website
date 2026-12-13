import { component$ } from "@builder.io/qwik";
import { hero } from "~/content/homepage";
import { Typography } from "~/components/ui/typography";
import DiagramExhibit from "~/components/ui/diagram-exhibit/exhibit";
import { diagramExhibit } from "~/content/diagram-exhibits";
import { PrimaryActionLink } from "./button/primary-action-link";
import { SupportingActionLink } from "./button/supporting-action-link";

export default component$(() => (
  <header id="header-intro" class="scroll-mt-24 py-10 lg:py-20">
    <Typography variant="eyebrow" tone="brand">
      {hero.eyebrow}
    </Typography>
    <div class="mt-5 grid gap-10 lg:mt-8 lg:grid-cols-[minmax(0,0.93fr)_minmax(0,1.07fr)] lg:items-start xl:gap-14">
      <div class="min-w-0">
        <Typography
          variant="display"
          class="text-5xl sm:text-6xl lg:text-5xl 2xl:text-6xl"
        >
          <span class="block">{hero.headline[0]}</span>{" "}
          <span class="text-accent mt-4 block lg:mt-5">{hero.headline[1]}</span>
        </Typography>
        <div class="mt-8 grid max-w-5xl gap-6 lg:mt-10">
          {hero.paragraphs.map((paragraph) => (
            <Typography key={paragraph} variant="body-large">
              {paragraph}
            </Typography>
          ))}
        </div>
        <div class="mt-8 flex flex-wrap gap-4">
          <PrimaryActionLink
            href="/#contact"
            class="w-64 text-center"
            text={hero.primaryAction}
          />
          <SupportingActionLink
            href="/#selected-projects"
            class="w-64 text-center"
            text={hero.secondaryAction}
          />
        </div>
      </div>
      <DiagramExhibit exhibit={diagramExhibit} />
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
