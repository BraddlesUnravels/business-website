import { readFileSync } from "node:fs";
import { createDOM } from "@builder.io/qwik/testing";
import { describe, expect, it } from "vitest";
import PageHeader from "~/components/ui/home-page-header";
import { SectionHeading } from "~/components/ui/section-heading";
import {
  Consultation,
  Contact,
  Process,
  Services,
  TechnicalCredibility,
  WorkingTogether,
} from "~/components/ui/homepage/sections";
import { navLinks } from "~/lib/site-link-sets";

// Expectations come from the owner-approved editorial source, not runtime content.
const source = readFileSync(
  new URL(
    "../../../specs/001-business-homepage/references/business-homepage-content.md",
    import.meta.url,
  ),
  "utf8",
);
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();
const copySection = (number: number) =>
  source
    .split(new RegExp(`^## ${number}\\. .*\\n`, "m"))[1]!
    .split(/^## \d+\./m)[0]!
    .replace(
      /\*\*Earlier approved alternative introduction[^\n]*\n\n[^\n]*\n/,
      "",
    )
    .split("**Editorial note")[0]!;

const publicParagraphs = (number: number) =>
  copySection(number)
    .split("\n\n")
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) => paragraph.length > 0 && !/^(#|\*|\|)/.test(paragraph),
    );

describe("Business homepage", () => {
  it("should preserve shared heading semantics and muted description text", async () => {
    const { render, screen } = await createDOM();
    await render(
      <SectionHeading
        id="section-probe"
        title="Section probe"
        description="Description probe"
      />,
    );
    expect(screen.querySelector("h2")?.id).toBe("section-probe");
    const description = screen.querySelector("p")!;
    expect(description.textContent).toBe("Description probe");
    expect(description.classList.contains("text-ink-muted")).toBe(true);
  });

  it("should render complete approved copy, counts and semantic headings", async () => {
    const { render, screen } = await createDOM();
    await render(
      <main>
        <PageHeader />
        <Services />
        <Consultation />
        <Process />
        <WorkingTogether />
        <TechnicalCredibility />
        <Contact />
      </main>,
    );

    const sections = [
      [1, "#header-intro"],
      [2, "#services"],
      [3, "#consultation"],
      [4, "#process"],
      [6, "#why-work-with-me"],
      [8, "#contact"],
    ] as const;
    for (const [number, selector] of sections) {
      const text = normalize(screen.querySelector(selector)!.textContent!);
      for (const paragraph of publicParagraphs(number)) {
        expect(text, `${selector}: ${paragraph}`).toContain(
          normalize(paragraph),
        );
      }
    }

    expect(screen.querySelectorAll("h1").length).toBe(1);
    expect(normalize(screen.querySelector("h1")!.textContent!)).toBe(
      "I think in business problems. I build in code.",
    );
    expect(screen.querySelectorAll("#header-intro li").length).toBe(3);
    expect(
      Array.from(screen.querySelectorAll("#header-intro li")).map((item) =>
        Array.from(item.querySelectorAll("p")).map((paragraph) =>
          normalize(paragraph.textContent!),
        ),
      ),
    ).toEqual([
      ["5+ years", "Commercial development"],
      ["End-to-end", "Software delivery"],
      ["Melbourne", "Australian-based"],
    ]);

    for (const [number, selector, count] of [
      [2, "#services", 9],
      [6, "#why-work-with-me", 15],
    ] as const) {
      const titles = [...copySection(number).matchAll(/^### (.+)$/gm)].map(
        (match) => match[1],
      );
      const actual = Array.from(
        screen.querySelectorAll(`${selector} li h3`),
      ).map((heading) => heading.textContent);
      expect(actual).toHaveLength(count);
      expect(actual).toEqual(titles);
    }
    expect(screen.querySelectorAll("#services li p").length).toBe(10);
    expect(
      normalize(
        screen.querySelector("#technical-advice-consultation")!.textContent!,
      ),
    ).toContain(
      "Free initial phone consultation, with no obligation to proceed.",
    );
    const stages = [
      ...copySection(4).matchAll(/^\| (0\d)\s+\| (.+?)\s+\| (.+?)\s+\|$/gm),
    ];
    expect(stages).toHaveLength(6);
    expect(
      Array.from(screen.querySelectorAll("#process ol li")).map((stage) =>
        [
          normalize(stage.querySelector("span")!.textContent!),
          normalize(stage.querySelector("h3")!.textContent!),
          normalize(stage.querySelector("p")!.textContent!),
        ].join(" "),
      ),
    ).toEqual(stages.map((stage) => `${stage[1]} ${stage[2]} ${stage[3]}`));
    expect(screen.querySelectorAll("#technical-credibility h3").length).toBe(4);
    expect(
      screen.querySelectorAll('[aria-label="Technologies used"]').length,
    ).toBe(1);
    expect(screen.querySelector("#header-intro .carousel")).toBeFalsy();
    expect(screen.querySelector("#approach")).toBeTruthy();
    expect(screen.querySelector("form")).toBeFalsy();
    const text = screen.textContent!;
    expect(text).not.toContain("Editorial note");
    expect(text).not.toContain("Proposed copy");
    expect(text).not.toContain("Building software is only part of what I do.");
    expect(text).not.toContain("coming soon");
  });

  it("should render native enquiry and verified evidence links", async () => {
    const { render, screen } = await createDOM();
    await render(
      <main>
        <PageHeader />
        <Consultation />
        <Process />
        <TechnicalCredibility />
        <Contact />
      </main>,
    );
    const links = Array.from(screen.querySelectorAll("a"));
    const hrefs = links.map((link) => link.getAttribute("href"));
    expect(hrefs.filter((href) => href === "/#contact")).toHaveLength(3);
    expect(
      screen.querySelector('#technical-credibility a[href="/#contact"]'),
    ).toBeFalsy();
    expect(hrefs).toContain("/#selected-projects");
    expect(hrefs).toContain("tel:+61482778566");
    expect(hrefs).toContain("mailto:bradley.laskey1990@gmail.com");
    expect(screen.querySelector("#contact")!.textContent).toContain(
      "0482 778 566",
    );
    expect(hrefs).toContain("/projects/access-control-demo");
    expect(hrefs).toContain(
      "https://github.com/BraddlesUnravels/access-control-demo",
    );
    expect(hrefs).toContain("https://github.com/BraddlesUnravels/iac");
  });

  it("should expose cross-route navigation without employment-only actions", () => {
    expect(navLinks.map(({ label, href }) => ({ label, href }))).toEqual([
      { label: "Services", href: "/#services" },
      { label: "Selected Work", href: "/#selected-projects" },
      { label: "About", href: "/about/approach" },
      { label: "Contact", href: "/#contact" },
      { label: "GitHub", href: "https://github.com/BraddlesUnravels" },
    ]);
  });
});
