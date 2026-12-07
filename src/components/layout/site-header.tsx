import { component$ } from "@builder.io/qwik";
import { Link } from "@builder.io/qwik-city";
import { ContentContainer } from "../ui/container";
import DesktopNavMenu from "./desktop-nav-menu";
import MobileNavMenu from "./mobile-nav-menu";
import { twMerge } from "~/lib/tw-merge";

const linkClass =
  "inline-flex min-h-6 min-w-6 items-center justify-center font-semibold tracking-tight text-brand transition duration-200 hover:text-brand-hover active:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default component$(() => {
  return (
    <header
      id="site-header"
      class="border-line-header bg-canvas/92 sticky top-0 z-50 w-full border-b backdrop-blur-[20px]"
    >
      <ContentContainer>
        <div class="flex min-h-20 items-center justify-between gap-6">
          <Link href="/" class={twMerge(linkClass)}>
            BL
          </Link>

          <DesktopNavMenu />

          <MobileNavMenu />
        </div>
      </ContentContainer>
    </header>
  );
});
