import {
  component$,
  Slot,
  useSignal,
  useStylesScoped$,
} from "@builder.io/qwik";
// Logos
import javascriptIcon from "~/media/logos/JS-logo.svg?url&no-inline";
import typescriptIcon from "~/media/logos/typescript-logo.svg?url&no-inline";
import qwikIcon from "~/media/logos/qwik-logo.svg?url&no-inline";
import reactIcon from "~/media/logos/react-logo.svg?url&no-inline";
import nextjsIcon from "~/media/logos/nextjs-logo.svg?url&no-inline";
import tailwindIcon from "~/media/logos/tailwind-logo.svg?url&no-inline";
import muiIcon from "~/media/logos/mui-logo.svg?url&no-inline";
import nodeIcon from "~/media/logos/node-logo.svg?url&no-inline";
import expressIcon from "~/media/logos/express-logo.svg?url&no-inline";
import elysiaIcon from "~/media/logos/elysiajs-logo.svg?url&no-inline";
import bunIcon from "~/media/logos/bun-logo.svg?url&no-inline";
import npmIcon from "~/media/logos/npm-logo.svg?url&no-inline";
import sqlServerIcon from "~/media/logos/microsoft-sql-logo.svg?url&no-inline";
import mysqlIcon from "~/media/logos/mysql-logo.svg?url&no-inline";
import postgresIcon from "~/media/logos/postgres-logo.svg?url&no-inline";
import prismaIcon from "~/media/logos/prisma-logo.svg?url&no-inline";
import typeormIcon from "~/media/logos/typeorm-logo.svg?url&no-inline";
import drizzleIcon from "~/media/logos/drizzle-logo.svg?url&no-inline";
import supabaseIcon from "~/media/logos/supabase-logo.svg?url&no-inline";
import cypressIcon from "~/media/logos/cypress-circle-logo.svg?url&no-inline";
import vitestIcon from "~/media/logos/vitest-logo.svg?url&no-inline";
import dockerIcon from "~/media/logos/docker-logo.svg?url&no-inline";
import githubActionsIcon from "~/media/logos/github-actions-logo.svg?url&no-inline";
import iacIcon from "~/media/logos/iac-logo.svg?url&no-inline";
import azureIcon from "~/media/logos/azure-logo.svg?url&no-inline";

const technologies = [
  { name: "JavaScript", icon: javascriptIcon },
  { name: "TypeScript", icon: typescriptIcon },
  { name: "Qwik", icon: qwikIcon },
  { name: "React", icon: reactIcon },
  { name: "Next.js", icon: nextjsIcon },
  { name: "Tailwind CSS", icon: tailwindIcon },
  { name: "MUI", icon: muiIcon },
  { name: "Node.js", icon: nodeIcon },
  { name: "Express.js", icon: expressIcon },
  { name: "Elysia.js", icon: elysiaIcon },
  { name: "Bun", icon: bunIcon },
  { name: "npm", icon: npmIcon },
  { name: "Microsoft SQL Server", icon: sqlServerIcon },
  { name: "MySQL", icon: mysqlIcon },
  { name: "PostgreSQL", icon: postgresIcon },
  { name: "Azure", icon: azureIcon },
  { name: "Docker", icon: dockerIcon },
  { name: "GitHub Actions", icon: githubActionsIcon },
  { name: "Prisma", icon: prismaIcon },
  { name: "TypeORM", icon: typeormIcon },
  { name: "Drizzle", icon: drizzleIcon },
  { name: "Supabase", icon: supabaseIcon },
  { name: "Cypress", icon: cypressIcon },
  { name: "Vitest", icon: vitestIcon },
  { name: "Infrastructure as Code", icon: iacIcon },
] as const;

const carouselCopies = [
  {
    id: "original",
    isDuplicate: false,
  },
  {
    id: "duplicate",
    isDuplicate: true,
  },
] as const;

export const TechnologyCarousel = component$(() => {
  const paused = useSignal(false);

  useStylesScoped$(`
    .carousel-stage {
      position: relative;
      height: 5rem;
    }

    .carousel-list {
      position: absolute;
      top: 0;
      left: 0;
      display: flex;
      width: max-content;
      gap: 2.5rem;
      padding-right: 2.5rem;
      will-change: transform;
      animation: carousel-scroll 45s linear infinite;
    }

    .carousel-list--duplicate {
      animation-delay: -22.5s;
    }

    .carousel[data-paused="true"] .carousel-list {
      animation-play-state: paused;
    }

    .technology-card {
      display: flex;
      flex: 0 0 6rem;
      width: 6rem;
      min-width: 6rem;
      max-width: 6rem;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
    }

    @media (hover: hover) {
      .carousel:hover .carousel-list {
        animation-play-state: paused;
      }
    }

    @keyframes carousel-scroll {
      from {
        transform: translate3d(100%, 0, 0);
      }

      to {
        transform: translate3d(-100%, 0, 0);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .carousel-stage {
        height: auto;
      }

      .carousel-list {
        position: static;
        width: auto;
        flex-wrap: wrap;
        justify-content: center;
        gap: 1.5rem 1rem;
        padding-right: 0;
        animation: none;
        transform: none;
        will-change: auto;
      }

      .technology-card {
        width: 100%;
        min-width: 0;
        max-width: none;
      }

      .carousel-list--duplicate {
        display: none;
      }

      .technology-card span {
        white-space: normal;
        overflow-wrap: anywhere;
      }

      #carousel-left-fade,
      #carousel-right-fade {
        display: none;
      }
    }
  `);

  return (
    <div
      class="carousel relative w-full overflow-hidden py-5"
      role="region"
      aria-label="Technologies used"
      data-paused={paused.value ? "true" : "false"}
    >
      <div class="flex flex-col items-end justify-between gap-4 pr-2 pb-4 sm:flex-row">
        <Slot />
        <button
          type="button"
          aria-pressed={paused.value}
          onClick$={() => {
            paused.value = !paused.value;
          }}
          class="border-line-action bg-surface-card text-brand-bright hover:border-brand-bright hover:bg-surface-chip focus-visible:outline-brand-bright min-h-11 shrink-0 rounded-lg border px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:hidden"
        >
          Pause animation
        </button>
      </div>
      <div class="carousel-stage">
        <div
          id="carousel-left-fade"
          aria-hidden="true"
          class="from-canvas-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-30 bg-linear-to-r to-transparent"
        />
        <div
          id="carousel-right-fade"
          aria-hidden="true"
          class="from-canvas-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-30 bg-linear-to-l to-transparent"
        />
        {carouselCopies.map(({ id, isDuplicate }) => (
          <div
            key={id}
            class={
              isDuplicate
                ? "carousel-list carousel-list--duplicate"
                : "carousel-list"
            }
            aria-hidden={isDuplicate ? "true" : undefined}
          >
            {technologies.map((technology) => (
              <div
                key={`${id}-${technology.name}`}
                class="technology-card group"
              >
                <img
                  src={technology.icon}
                  width={48}
                  height={48}
                  loading="eager"
                  draggable={false}
                  alt=""
                  class="block h-12 w-12 object-contain opacity-60 grayscale transition-[filter,opacity] duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                />

                <span class="text-ink-muted group-hover:text-accent w-full text-center text-xs whitespace-nowrap transition-colors">
                  {technology.name}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});
