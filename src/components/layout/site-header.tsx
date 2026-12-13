import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { ContentContainer } from "../ui/container";
import DesktopNavMenu from "./desktop-nav-menu";
import MobileNavMenu from "./mobile-nav-menu";
import { twMerge } from "~/lib/tw-merge";

const linkClass = twMerge(
  "inline-flex size-11 items-center justify-center rounded-lg",
  "border border-line-action bg-surface-card font-mono text-sm",
  "font-semibold tracking-tight text-brand-bright transition",
  "duration-200 hover:border-brand-bright hover:bg-surface-chip",
  "active:border-brand active:bg-surface-raised focus-visible:outline-2",
  "focus-visible:outline-offset-2 focus-visible:outline-accent",
);

export default component$(() => {
  return (
    <header
      id="site-header"
      class="border-line-header bg-canvas/92 sticky top-0 z-50 w-full border-b backdrop-blur-[20px]"
    >
      <ContentContainer>
        <div class="flex min-h-20 items-center justify-between gap-6">
          <Link href="/" aria-label="BL" class={linkClass}>
            B/L
          </Link>

          <DesktopNavMenu />

          <MobileNavMenu />
        </div>
      </ContentContainer>
    </header>
  );
});
