import { component$ } from "@builder.io/qwik";
import { LuGithub } from "@qwikest/icons/lucide";
import { twMerge } from "~/lib/tw-merge";
import {
  renderButtonContent,
  type ButtonContent,
} from "./button/button-content";

type GithubButtonProps = {
  url?: string;
} & (
  | ButtonContent
  | {
      text?: never;
      "start-icons"?: never;
      "end-icon"?: never;
      "aria-label"?: never;
    }
);

const twAnchor = twMerge([
  "inline-flex min-h-11 items-center gap-2 rounded-lg",
  "border border-line-action bg-surface-card px-4 py-2",
  "text-sm font-semibold text-brand-bright shadow-sm",
  "transition-colors hover:border-brand-bright hover:bg-surface-chip",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright",
]);

export const GithubRepoButton = component$<GithubButtonProps>(
  ({
    url,
    text,
    "start-icons": startIcons,
    "end-icon": endIcon,
    "aria-label": ariaLabel,
  }) =>
    url && (
      <a class={twAnchor} href={url} target="_blank" aria-label={ariaLabel}>
        {renderButtonContent(
          text === undefined &&
            startIcons === undefined &&
            endIcon === undefined &&
            ariaLabel === undefined
            ? {
                text: "GitHub Repo",
                "start-icons": <LuGithub class="h-4 w-4" />,
              }
            : {
                text,
                "start-icons": startIcons,
                "end-icon": endIcon,
                "aria-label": ariaLabel,
              },
        )}
      </a>
    ),
);

export const GitHubNavButton = component$<GithubButtonProps>(
  ({
    url,
    text,
    "start-icons": startIcons,
    "end-icon": endIcon,
    "aria-label": ariaLabel,
  }) =>
    url && (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        class={twMerge([
          "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full",
          "border border-zinc-700 px-4 text-sm font-medium text-zinc-300",
          "transition-colors hover:border-zinc-500 hover:bg-zinc-800/60 hover:text-zinc-100",
          "focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2",
          "transition duration-200",
        ])}
      >
        {renderButtonContent(
          text === undefined &&
            startIcons === undefined &&
            endIcon === undefined &&
            ariaLabel === undefined
            ? { text: "GitHub", "end-icon": <LuGithub class="size-4" /> }
            : {
                text,
                "start-icons": startIcons,
                "end-icon": endIcon,
                "aria-label": ariaLabel,
              },
        )}
      </a>
    ),
);
