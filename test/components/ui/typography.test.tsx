import { createDOM } from "@builder.io/qwik/testing";
import { describe, expect, it } from "vitest";
import { Typography } from "~/components/ui/typography";

describe("Typography", () => {
  it.each([
    ["display", "h1", "text-7xl"],
    ["heading-1", "h1", "text-5xl"],
    ["heading-2", "h2", "text-4xl"],
    ["heading-3", "h3", "text-2xl"],
    ["body-large", "p", "text-xl"],
    ["body", "p", "text-base"],
    ["small", "p", "text-sm"],
    ["eyebrow", "span", "text-sm"],
    ["x-small", "span", "text-xs"],
    ["caption", "span", "text-caption"],
    ["foot-note", "span", "text-foot-note"],
    [undefined, "p", "text-base"],
  ] as const)(
    "should render variant %s with its default element and theme size",
    async (variant, tag, size) => {
      const { render, screen } = await createDOM();
      await render(<Typography variant={variant}>Projected text</Typography>);
      const element = screen.querySelector(tag);
      expect(element?.textContent).toBe("Projected text");
      expect(element?.classList.contains(size)).toBe(true);
    },
  );
  it.each(["h1", "h2", "h3", "h4", "h5", "h6", "p", "span", "div"] as const)(
    "should override semantics with %s without changing presentation or forwarding",
    async (as) => {
      const { render, screen } = await createDOM();
      await render(
        <Typography
          as={as}
          variant="heading-3"
          tone="brand"
          id="semantic-probe"
          role="presentation"
          title="Decoration"
          aria-hidden="true"
          aria-label="Probe"
          aria-labelledby="label"
          aria-describedby="description"
        >
          Before <em>middle</em> after
        </Typography>,
      );
      const element = screen.querySelector("#semantic-probe")!;
      expect(element.tagName.toLowerCase()).toBe(as);
      expect(screen.children).toHaveLength(1);
      expect(element.parentElement).toBe(screen);
      expect(element.textContent).toBe("Before middle after");
      expect(element.querySelector("em")?.textContent).toBe("middle");
      expect(element.classList.contains("text-2xl")).toBe(true);
      expect(element.classList.contains("text-brand")).toBe(true);
      for (const [attribute, value] of Object.entries({
        id: "semantic-probe",
        role: "presentation",
        title: "Decoration",
        "aria-hidden": "true",
        "aria-label": "Probe",
        "aria-labelledby": "label",
        "aria-describedby": "description",
      })) {
        expect(element.getAttribute(attribute)).toBe(value);
      }
    },
  );

  it.each([
    ["default", "text-ink"],
    ["soft", "text-ink-soft"],
    ["muted", "text-ink-muted"],
    ["accent", "text-accent"],
    ["brand", "text-brand"],
    ["brand-muted", "text-brand-muted"],
    ["brand-bright", "text-brand-bright"],
    ["success", "text-success"],
    ["on-brand", "text-ink-on-brand"],
    [undefined, "text-ink"],
  ] as const)(
    "should resolve tone %s independently of size",
    async (tone, colour) => {
      const { render, screen } = await createDOM();
      await render(<Typography tone={tone}>Tone probe</Typography>);
      const element = screen.querySelector("p")!;
      expect(element.classList.contains(colour)).toBe(true);
      expect(element.classList.contains("text-base")).toBe(true);
    },
  );

  it.each([
    {
      name: "caption with a custom colour",
      props: { variant: "caption", class: "text-accent" },
      present: ["text-caption", "text-accent"],
      absent: ["text-ink"],
    },
    {
      name: "footnote with a semantic colour",
      props: { variant: "foot-note", tone: "muted" },
      present: ["text-foot-note", "text-ink-muted", "leading-4"],
      absent: [],
    },
    {
      name: "custom caption size retaining tone",
      props: { tone: "brand", class: "text-caption" },
      present: ["text-caption", "text-brand"],
      absent: ["text-base"],
    },
    {
      name: "custom footnote size and colour",
      props: { class: "text-foot-note text-accent" },
      present: ["text-foot-note", "text-accent"],
      absent: ["text-base", "text-ink"],
    },
    {
      name: "base size and colour replacement",
      props: { variant: "caption", class: "text-lg text-accent" },
      present: ["text-lg", "text-accent"],
      absent: ["text-caption", "text-ink"],
    },
    {
      name: "responsive overrides retaining base scope",
      props: { class: "sm:text-caption sm:text-accent" },
      present: ["text-base", "text-ink", "sm:text-caption", "sm:text-accent"],
      absent: [],
    },
    {
      name: "state overrides retaining resting scope",
      props: { tone: "soft", class: "hover:text-brand-bright" },
      present: ["text-base", "text-ink-soft", "hover:text-brand-bright"],
      absent: [],
    },
    {
      name: "explicit left alignment",
      props: { align: "left" },
      present: ["text-left", "text-base", "text-ink"],
      absent: [],
    },
    {
      name: "explicit centre alignment",
      props: { align: "center" },
      present: ["text-center"],
      absent: [],
    },
    {
      name: "explicit right alignment",
      props: { align: "right" },
      present: ["text-right"],
      absent: [],
    },
    {
      name: "omitted alignment",
      props: {},
      present: ["text-base", "text-ink"],
      absent: ["text-left", "text-center", "text-right"],
    },
    {
      name: "caller alignment precedence",
      props: { align: "right", class: "text-left md:text-right" },
      present: ["text-left", "md:text-right"],
      absent: ["text-right"],
    },
    {
      name: "unique rhythm and wrapping with a semantic override",
      props: {
        as: "p",
        variant: "heading-3",
        tone: "brand",
        class: "text-xl sm:text-2xl leading-snug tracking-tight wrap-anywhere",
      },
      present: [
        "text-xl",
        "sm:text-2xl",
        "text-brand",
        "font-semibold",
        "leading-snug",
        "tracking-tight",
        "wrap-anywhere",
      ],
      absent: ["text-2xl", "leading-tight", "tracking-[-0.025em]"],
    },
  ] satisfies {
    name: string;
    props: Parameters<typeof Typography>[0];
    present: string[];
    absent: string[];
  }[])(
    "should preserve property isolation for $name",
    async ({ props, present, absent }) => {
      const { render, screen } = await createDOM();
      await render(
        <Typography {...props} id="styled">
          Styled text
        </Typography>,
      );
      const element = screen.querySelector("#styled")!;
      for (const token of present)
        expect(element.classList.contains(token)).toBe(true);
      for (const token of absent)
        expect(element.classList.contains(token)).toBe(false);
    },
  );
});
