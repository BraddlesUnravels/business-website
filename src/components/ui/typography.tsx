import { component$, Slot, type JSX } from "@builder.io/qwik";
import { twMerge } from "~/lib/tw-merge";

type TypographyElement =
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div";

type TypographyVariant =
  | "display"
  | "heading-1"
  | "heading-2"
  | "heading-3"
  | "body-large"
  | "body"
  | "small"
  | "eyebrow"
  | "x-small"
  | "caption"
  | "foot-note";

type TypographyTone =
  | "default"
  | "soft"
  | "muted"
  | "accent"
  | "brand"
  | "brand-muted"
  | "brand-bright"
  | "success"
  | "on-brand";

interface TypographyProps extends Pick<
  JSX.IntrinsicElements["span"],
  | "id"
  | "role"
  | "title"
  | "aria-hidden"
  | "aria-label"
  | "aria-labelledby"
  | "aria-describedby"
> {
  as?: TypographyElement;
  variant?: TypographyVariant;
  tone?: TypographyTone;
  align?: "left" | "center" | "right";
  class?: string;
}

const variants: Record<TypographyVariant, string> = {
  display: "text-7xl font-semibold leading-[0.96] tracking-[-0.055em]",
  "heading-1": "text-5xl font-semibold leading-tight tracking-[-0.04em]",
  "heading-2": "text-4xl font-semibold leading-tight tracking-[-0.035em]",
  "heading-3": "text-2xl font-semibold leading-tight tracking-[-0.025em]",
  "body-large": "text-xl leading-8",
  body: "text-base leading-7",
  small: "text-sm",
  eyebrow: "text-sm font-semibold uppercase font-mono [word-spacing:-0.16em]",
  "x-small": "text-xs",
  caption: "text-caption",
  "foot-note": "text-foot-note leading-4",
};

const tones: Record<TypographyTone, string> = {
  default: "text-ink",
  soft: "text-ink-soft",
  muted: "text-ink-muted",
  accent: "text-accent",
  brand: "text-brand",
  "brand-muted": "text-brand-muted",
  "brand-bright": "text-brand-bright",
  success: "text-success",
  "on-brand": "text-ink-on-brand",
};

const defaultElements: Record<TypographyVariant, TypographyElement> = {
  display: "h1",
  "heading-1": "h1",
  "heading-2": "h2",
  "heading-3": "h3",
  "body-large": "p",
  body: "p",
  small: "p",
  eyebrow: "span",
  "x-small": "span",
  caption: "span",
  "foot-note": "span",
};

export const Typography = component$<TypographyProps>((props) => {
  const {
    as,
    variant = "body",
    tone = "default",
    align,
    class: customClass,
    ...attributes
  } = props;
  const Component = as ?? defaultElements[variant];
  let alignment: string | undefined;
  if (align === "left") {
    alignment = "text-left";
  } else if (align === "center") {
    alignment = "text-center";
  } else if (align === "right") {
    alignment = "text-right";
  }

  const className = twMerge(
    variants[variant],
    tones[tone],
    alignment,
    customClass,
  );

  return (
    <Component {...attributes} class={className}>
      <Slot />
    </Component>
  );
});
