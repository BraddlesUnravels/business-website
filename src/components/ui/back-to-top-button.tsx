import { component$ } from "@builder.io/qwik";
import { twMerge } from "~/lib/tw-merge";

export const MobileBackToTop = component$<{ visible: boolean }>(
  ({ visible }) => {
    return (
      <button
        type="button"
        aria-label="Back to top"
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        onClick$={() => {
          const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;

          window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "instant" : "smooth",
          });
        }}
        class={twMerge([
          "fixed right-5 z-40 inline-flex size-11",
          "items-center justify-center rounded-full",
          "bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]",
          "border-line-action bg-surface-card border",
          "text-brand-bright hover:border-brand-bright hover:bg-surface-chip active:bg-surface-raised text-xl shadow-lg",
          "focus-visible:outline-brand-bright focus-visible:outline-2 focus-visible:outline-offset-4",
          "transition-[opacity,visibility] duration-200",
          "motion-reduce:transition-none lg:hidden",
          visible
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0",
        ])}
      >
        <span aria-hidden="true">↑</span>
      </button>
    );
  },
);
