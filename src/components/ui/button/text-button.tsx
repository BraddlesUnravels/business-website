import { component$, type HTMLAttributes } from "@builder.io/qwik";
import { twMerge } from "~/lib/tw-merge";
import { renderButtonContent, type ButtonContent } from "./button-content";

export type TextButtonProps = Omit<
  HTMLAttributes<HTMLAnchorElement>,
  "class" | "children" | "aria-label"
> & {
  href: string;
  class?: string;
} & ButtonContent;

export const TextButton = component$<TextButtonProps>(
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
        "group inline-flex min-h-11 items-center gap-2 rounded-md",
        "text-brand-bright text-sm font-semibold",
        "hover:text-accent active:text-brand",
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
