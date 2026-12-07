import { component$ } from "@builder.io/qwik";
import { contactLinks, siteConfig } from "~/config/site";
import { content } from "~/content/catalog";
import {
  consultation,
  contact,
  process,
  services,
  technicalCredibility,
  workingTogether,
} from "~/content/homepage";
import { TechnologyCarousel } from "~/components/ui/technology-carousel";
import { Typography } from "~/components/ui/typography";

export const homepageActionClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-400/40 px-5 py-3 text-base font-medium text-emerald-300 transition-colors hover:bg-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 motion-reduce:transition-none";

const sectionClass = "scroll-mt-24 py-10 lg:py-20";
const cardClass = "rounded-xl border border-white/10 p-6";

const SectionIntro = component$<{
  eyebrow?: string;
  heading: string;
  paragraphs: readonly string[];
}>(({ eyebrow, heading, paragraphs }) => (
  <div class="max-w-5xl">
    {eyebrow && (
      <Typography variant="eyebrow" tone="emerald">
        {eyebrow}
      </Typography>
    )}
    <Typography as="h2" variant="heading-2" class="mt-5">
      {heading}
    </Typography>
    <div class="mt-6 grid gap-5">
      {paragraphs.map((paragraph) => (
        <Typography key={paragraph} as="p" variant="body-large">
          {paragraph}
        </Typography>
      ))}
    </div>
  </div>
));

export const Services = component$(() => (
  <section id="services" class={sectionClass}>
    <SectionIntro
      eyebrow={services.eyebrow}
      heading={services.heading}
      paragraphs={[services.intro]}
    />
    <ul class="mt-8 grid gap-5 md:grid-cols-2">
      {services.items.map((service) => (
        <li
          key={service.id}
          id={service.id}
          class={[
            cardClass,
            service.kind === "initial-consultation" &&
              "border-emerald-400/40 md:col-span-2",
          ]}
        >
          <Typography as="h3" variant="heading-3">
            {service.title}
          </Typography>
          <Typography as="p" class="mt-4">
            {service.description}
          </Typography>
          {service.kind === "initial-consultation" && (
            <Typography as="p" class="mt-4 font-semibold text-emerald-300">
              {service.note}
            </Typography>
          )}
        </li>
      ))}
    </ul>
  </section>
));

export const Consultation = component$(() => (
  <section id="consultation" class={sectionClass}>
    <div class="rounded-xl border border-emerald-400/30 bg-emerald-950/20 p-6 sm:p-8">
      <SectionIntro
        eyebrow={consultation.eyebrow}
        heading={consultation.heading}
        paragraphs={consultation.paragraphs}
      />
      <a href="/#contact" class={[homepageActionClass, "mt-8"]}>
        {consultation.action}
      </a>
    </div>
  </section>
));

export const Process = component$(() => (
  <section id="process" class={sectionClass}>
    <div id="approach" class="scroll-mt-24">
      <SectionIntro
        eyebrow={process.eyebrow}
        heading={process.heading}
        paragraphs={process.paragraphs}
      />
    </div>
    <ol class="mt-8 grid gap-5 md:grid-cols-3">
      {process.stages.map((stage) => (
        <li key={stage.id} class={cardClass}>
          <Typography
            as="span"
            variant="eyebrow"
            tone="emerald"
            aria-hidden="true"
          >
            {stage.number}
          </Typography>
          <Typography as="h3" variant="heading-3" class="mt-3">
            {stage.title}
          </Typography>
          <Typography as="p" class="mt-4">
            {stage.description}
          </Typography>
        </li>
      ))}
    </ol>
    <div class="mt-8 max-w-5xl">
      <Typography as="h3" variant="heading-3">
        {process.closingHeading}
      </Typography>
      <Typography as="p" class="mt-4">
        {process.closing}
      </Typography>
      <a href="/#contact" class={[homepageActionClass, "mt-6"]}>
        {process.action}
      </a>
    </div>
  </section>
));

export const WorkingTogether = component$(() => (
  <section id="why-work-with-me" class={sectionClass}>
    <SectionIntro
      eyebrow={workingTogether.eyebrow}
      heading={workingTogether.heading}
      paragraphs={workingTogether.paragraphs}
    />
    <ul class="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {workingTogether.reasons.map((reason) => (
        <li key={reason.id} id={reason.id} class={cardClass}>
          <Typography as="h3" variant="heading-3">
            {reason.title}
          </Typography>
          <Typography as="p" class="mt-4">
            {reason.description}
          </Typography>
        </li>
      ))}
    </ul>
  </section>
));

export const TechnicalCredibility = component$(() => (
  <section id="technical-credibility" class={sectionClass}>
    <SectionIntro
      heading={technicalCredibility.heading}
      paragraphs={[technicalCredibility.intro]}
    />
    <div class="mt-8 min-w-0 border-y border-white/10 py-6">
      <Typography as="h3" variant="heading-3">
        {technicalCredibility.technologies.title}
      </Typography>
      <TechnologyCarousel>
        <Typography as="p" class="max-w-prose min-w-0 flex-1">
          {technicalCredibility.technologies.description}
        </Typography>
      </TechnologyCarousel>
    </div>
    <div class="mt-6 grid gap-5 lg:grid-cols-3">
      <div class={cardClass}>
        <Typography as="h3" variant="heading-3">
          {technicalCredibility.standards.title}
        </Typography>
        <Typography as="p" class="mt-4">
          {technicalCredibility.standards.description}
        </Typography>
      </div>
      <div class={cardClass}>
        <Typography as="h3" variant="heading-3">
          {technicalCredibility.demonstrations.title}
        </Typography>
        <Typography as="p" class="mt-4">
          {technicalCredibility.demonstrations.description}
        </Typography>
        <Typography as="p" variant="small" class="mt-4">
          {technicalCredibility.demonstrations.evidenceLabel}
        </Typography>
        <a href={content.aca.path} class={[homepageActionClass, "mt-6"]}>
          {technicalCredibility.demonstrations.action}
        </a>
      </div>
      <div class={cardClass}>
        <Typography as="h3" variant="heading-3">
          {technicalCredibility.repositories.title}
        </Typography>
        <Typography as="p" class="mt-4">
          {technicalCredibility.repositories.description}
        </Typography>
        <Typography as="p" variant="small" class="mt-4">
          {technicalCredibility.repositories.evidenceLabel}
        </Typography>
        <ul class="mt-6 grid gap-4">
          {technicalCredibility.repositories.actions.map((action) => (
            <li key={action.href}>
              <a href={action.href} class={homepageActionClass}>
                {action.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
));

export const Contact = component$(() => (
  <section id="contact" class={sectionClass}>
    <SectionIntro
      eyebrow={contact.eyebrow}
      heading={contact.heading}
      paragraphs={contact.paragraphs}
    />
    <div class="mt-8 flex flex-wrap gap-6">
      <div>
        <a href={contactLinks.phone} class={homepageActionClass}>
          {contact.phoneAction}
        </a>
        <Typography as="p" class="mt-3">
          {siteConfig.phone.display}
        </Typography>
      </div>
      <div class="min-w-0">
        <a href={contactLinks.email} class={homepageActionClass}>
          {contact.emailAction}
        </a>
        <Typography as="p" class="mt-3 break-all">
          {siteConfig.email}
        </Typography>
      </div>
    </div>
    <Typography as="p" class="mt-8">
      {contact.location}
    </Typography>
  </section>
));
