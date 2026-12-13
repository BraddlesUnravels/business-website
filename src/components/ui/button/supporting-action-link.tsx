import { component$, type HTMLAttributes } from "@builder.io/qwik";
import { twMerge } from "~/lib/tw-merge";
import { renderButtonContent, type ButtonContent } from "./button-content";

export type SupportingActionLinkProps = Omit<
  HTMLAttributes<HTMLAnchorElement>,
  "class" | "children" | "aria-label"
> & {
  href: string;
  class?: string;
} & ButtonContent;

export const SupportingActionLink = component$<SupportingActionLinkProps>(
  ({
    href,
    class: className,
    text,
    "start-icons": startIcons,
    "end-icon": endIcon,
    "aria-label": ariaLabel,
    ...props
  }) => (
    <a
      {...props}
      href={href}
      aria-label={ariaLabel}
      class={twMerge([
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg",
        "border-line-action bg-surface-card border px-5 py-3",
        "text-brand-bright text-base font-semibold",
        "hover:border-brand-bright hover:bg-surface-chip transition-colors duration-200",
        "focus-visible:outline-brand-bright focus-visible:outline-2 focus-visible:outline-offset-4",
        "motion-reduce:transition-none",
        className,
      ])}
    >
      {renderButtonContent({
        text,
        "start-icons": startIcons,
        "end-icon": endIcon,
        "aria-label": ariaLabel,
      })}
    </a>
  ),
);
