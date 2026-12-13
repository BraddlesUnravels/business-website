import { component$, type HTMLAttributes } from "@builder.io/qwik";
import { twMerge } from "~/lib/tw-merge";
import { renderButtonContent, type ButtonContent } from "./button-content";

export type PrimaryActionLinkProps = Omit<
  HTMLAttributes<HTMLAnchorElement>,
  "class" | "children" | "aria-label"
> & {
  href: string;
  class?: string;
} & ButtonContent;

export const PrimaryActionLink = component$<PrimaryActionLinkProps>(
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
        "border-brand bg-brand border px-5 py-3",
        "text-ink-on-brand text-base font-semibold",
        "hover:border-brand-hover hover:bg-brand-hover transition-colors duration-200",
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
