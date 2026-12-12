import { createDOM } from "@builder.io/qwik/testing";
import { describe, expect, it } from "vitest";
import { keyTarget } from "~/components/ui/diagram-exhibit/diagram-tabs";
import DiagramExhibit from "~/components/ui/diagram-exhibit/exhibit";
import type { Exhibit } from "~/components/ui/diagram-exhibit/model";
import { noteSegments } from "~/components/ui/diagram-exhibit/note-segments";
import { validateExhibit } from "~/components/ui/diagram-exhibit/validate";
import {
  compactBelowPx,
  minimumTextPx,
  narrowestCanvasPx,
} from "~/components/ui/diagram-exhibit/validation/legibility";

/*
 * Minimal role and accessible-name queries for the server DOM, so tests
 * address the exhibit the way assistive technology does. Covers the roles
 * the exhibit exposes: explicit `role`, named sections, links and headings.
 */
const implicitRole = (element: Element) => {
  if (element.matches("section[aria-labelledby], section[aria-label]"))
    return "region";
  if (element.matches("a[href]")) return "link";
  if (element.matches("h1, h2, h3, h4, h5, h6")) return "heading";
  return null;
};

const accessibleName = (element: Element): string => {
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy)
    return labelledBy
      .split(" ")
      .map((id) => element.ownerDocument.getElementById(id)?.textContent)
      .join(" ")
      .trim();
  return (
    element.getAttribute("aria-label") ??
    element.textContent ??
    ""
  ).trim();
};

const getAllByRole = (root: Element, role: string, name?: string | RegExp) =>
  Array.from(root.querySelectorAll("*")).filter(
    (element) =>
      (element.getAttribute("role") ?? implicitRole(element)) === role &&
      (name === undefined ||
        (typeof name === "string"
          ? accessibleName(element) === name
          : name.test(accessibleName(element)))),
  );

const getByRole = (root: Element, role: string, name: string | RegExp) => {
  const found = getAllByRole(root, role, name);
  if (found.length !== 1)
    throw new Error(
      `Expected one ${role} named ${name}, found ${found.length}`,
    );
  return found[0];
};

const names = (elements: Element[]) => elements.map(accessibleName);

const selectedTab = (exhibit: Element) =>
  names(
    getAllByRole(exhibit, "tab").filter(
      (tab) => tab.getAttribute("aria-selected") === "true",
    ),
  ).join();

/** The server DOM has no layout, so "shown" is the panel without the hide class. */
const shownPanels = (exhibit: Element) =>
  names(
    getAllByRole(exhibit, "tabpanel").filter(
      (panel) => !panel.classList.contains("hidden"),
    ),
  );

const twoDiagramExhibit = (): Exhibit => ({
  heading: "Independent evidence",
  counter: "Evidence / 01–02",
  diagrams: [
    {
      id: "first",
      tabLabel: "First view",
      title: "First custom diagram",
      description:
        "A named fill leads to an explicit elbow and a named text label.",
      canvas: {
        x: 0,
        y: 0,
        width: 500,
        height: 336,
      },
      items: [
        {
          id: "transparent-box",
          kind: "rect",
          geometry: { x: 20, y: 30, width: 180, height: 70, radius: 8 },
          style: {
            fill: "#78cfff",
            fillOpacity: 0,
            stroke: "accent",
            strokeOpacity: 1,
            width: 2,
          },
        },
        {
          id: "visible-label",
          kind: "text",
          geometry: {
            x: 110,
            y: 70,
            text: "Visible text",
            family: "Arial,sans-serif",
            size: 20,
            weight: "bold",
            anchor: "middle",
          },
          style: { text: "#f1f3f9", textOpacity: 1 },
        },
        {
          id: "elbow",
          points: [
            [200, 65],
            [240, 65],
            [240, 120],
            [300, 120],
          ],
          style: { stroke: "brand", strokeOpacity: 1, width: 3, dash: [4, 4] },
          arrow: {
            viewBox: [0, 0, 10, 10],
            ref: [8, 5],
            dimensions: [6, 6],
            orient: "auto",
            units: "strokeWidth",
            points: [
              [0, 0],
              [10, 5],
              [0, 10],
            ],
            style: {
              fill: "#efd778",
              fillOpacity: 0,
              stroke: "brand",
              strokeOpacity: 1,
            },
          },
        },
      ],
      note: {
        text: "An independently authored first note.",
        emphasis: ["independently authored"],
      },
      footerLabel: "Custom boundary",
      link: { label: "Read custom work", href: "/projects/autodash" },
    },
    {
      id: "second",
      tabLabel: "Second view",
      title: "Second custom diagram",
      description:
        "A single circle remains visible with an omitted fill colour.",
      canvas: { x: 0, y: 0, width: 500, height: 336 },
      items: [
        {
          id: "circle",
          kind: "circle",
          geometry: { cx: 250, cy: 168, r: 40 },
          style: {
            fill: "#78cfff",
            fillOpacity: 0,
            stroke: "accent",
            strokeOpacity: 1,
          },
        },
      ],
      note: { text: "The second sequential note." },
      footerLabel: "Custom workflow",
    },
  ],
});

describe("Diagram exhibit contract", () => {
  it("should preserve explicit zero and omitted opacity independently", () => {
    const exhibit = validateExhibit(twoDiagramExhibit());
    expect(exhibit.diagrams[0].items[0]).toMatchObject({
      style: { fillOpacity: 0, strokeOpacity: 1 },
    });
    expect(exhibit.diagrams[1].items[0]).toMatchObject({
      style: { fillOpacity: 0, strokeOpacity: 1 },
    });
  });

  it("should reject duplicate identifiers and missing connection references", () => {
    const duplicate = twoDiagramExhibit();
    duplicate.diagrams[1].id = "first";
    expect(() => validateExhibit(duplicate)).toThrow(
      /Duplicate diagram|duplicate/i,
    );

    const missing = twoDiagramExhibit();
    missing.diagrams[0].items.push({
      id: "missing-reference",
      points: [
        [0, 0],
        [10, 10],
      ],
      from: "not-defined",
    });
    expect(() => validateExhibit(missing)).toThrow(
      /missing connection reference/i,
    );
  });

  it("should reject invalid opacity, styles and links", () => {
    const invalidOpacity = twoDiagramExhibit();
    invalidOpacity.diagrams[0].items[0].style!.fillOpacity = 2;
    expect(() => validateExhibit(invalidOpacity)).toThrow(/opacity/i);

    const invalidLink = twoDiagramExhibit();
    invalidLink.diagrams[0].link!.href = "javascript:alert(1)";
    expect(() => validateExhibit(invalidLink)).toThrow(/site-relative|HTTPS/i);
  });

  it("should server-render named tabs, the first panel and no-script fallback hooks", async () => {
    const { render, screen } = await createDOM();
    await render(<DiagramExhibit exhibit={twoDiagramExhibit()} />);
    const exhibit = getByRole(screen, "region", "Independent evidence");
    const tablist = getByRole(
      exhibit,
      "tablist",
      "Independent evidence diagrams",
    );
    expect(names(getAllByRole(tablist, "tab"))).toEqual([
      "First view",
      "Second view",
    ]);
    expect(selectedTab(exhibit)).toBe("First view");
    expect(shownPanels(exhibit)).toEqual(["First view"]);

    // Every panel is server-rendered, so `scripting: none` can show them all.
    const panels = getAllByRole(exhibit, "tabpanel");
    expect(names(panels)).toEqual(["First view", "Second view"]);
    expect(tablist.classList.contains("noscript:hidden")).toBe(true);
    for (const panel of panels) {
      const name = accessibleName(panel);
      expect(panel.classList.contains("noscript:block")).toBe(true);
      const heading = getByRole(panel, "heading", name);
      expect(heading.getAttribute("aria-level") ?? heading.tagName).toBe("H3");
      expect(heading.classList.contains("noscript:block")).toBe(true);
    }
    expect(names(getAllByRole(panels[0], "img"))).toEqual([
      "First custom diagram A named fill leads to an explicit elbow and a named text label.",
    ]);
    expect(panels[0].textContent).toContain(
      "An independently authored first note.",
    );
    expect(
      getByRole(panels[0], "link", /^Read custom work/).getAttribute("href"),
    ).toBe("/projects/autodash");
    expect(names(getAllByRole(panels[1], "img"))).toEqual([
      "Second custom diagram A single circle remains visible with an omitted fill colour.",
    ]);
    expect(panels[1].textContent).toContain("The second sequential note.");
    expect(getAllByRole(panels[1], "link")).toHaveLength(0);
  });

  it("should select every tab by click and traverse tabs by keyboard", async () => {
    const { render, screen, userEvent } = await createDOM();
    await render(<DiagramExhibit exhibit={twoDiagramExhibit()} />);
    const exhibit = getByRole(screen, "region", "Independent evidence");
    const tab = (name: string) => getByRole(exhibit, "tab", name);

    for (const name of ["Second view", "First view"]) {
      await userEvent(tab(name), "click");
      expect(selectedTab(exhibit)).toBe(name);
      expect(shownPanels(exhibit)).toEqual([name]);
    }

    const keySequence = [
      ["First view", "End", "Second view"],
      ["Second view", "ArrowRight", "First view"],
      ["First view", "ArrowLeft", "Second view"],
      ["Second view", "Home", "First view"],
    ] as const;
    for (const [from, key, to] of keySequence) {
      await userEvent(tab(from), "keydown", { key });
      expect(selectedTab(exhibit), `${key} from ${from}`).toBe(to);
      expect(shownPanels(exhibit)).toEqual([to]);
      // Focus is asserted in the browser; the server DOM does not track it.
      expect(tab(to).getAttribute("tabindex")).toBe("0");
      expect(tab(from).getAttribute("tabindex")).toBe("-1");
    }

    await userEvent(tab("First view"), "keydown", {
      key: "ArrowRight",
      ctrlKey: true,
    });
    expect(selectedTab(exhibit)).toBe("First view");
  });

  it("should operate two instances independently", async () => {
    const second = twoDiagramExhibit();
    second.heading = "More evidence";
    const { render, screen, userEvent } = await createDOM();
    await render(
      <main>
        <DiagramExhibit exhibit={twoDiagramExhibit()} />
        <DiagramExhibit exhibit={second} />
      </main>,
    );
    const first = getByRole(screen, "region", "Independent evidence");
    const other = getByRole(screen, "region", "More evidence");

    await userEvent(getByRole(other, "tab", "Second view"), "click");
    expect(selectedTab(other)).toBe("Second view");
    expect(shownPanels(other)).toEqual(["Second view"]);
    expect(selectedTab(first)).toBe("First view");
    expect(shownPanels(first)).toEqual(["First view"]);

    await userEvent(getByRole(first, "tab", "First view"), "keydown", {
      key: "End",
    });
    expect(selectedTab(first)).toBe("Second view");
    await userEvent(getByRole(other, "tab", "Second view"), "keydown", {
      key: "Home",
    });
    expect(selectedTab(other)).toBe("First view");
    expect(selectedTab(first)).toBe("Second view");

    // Identical content still yields document-unique ids for every association.
    const ids = Array.from(screen.querySelectorAll("[id]"), (el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should scale each diagram to its region and emphasise the note lead-in", async () => {
    const { render, screen } = await createDOM();
    await render(<DiagramExhibit exhibit={twoDiagramExhibit()} />);
    const panel = getByRole(screen, "tabpanel", "First view");
    const [svg] = getAllByRole(panel, "img");
    expect(svg.getAttribute("style")).toMatch(/aspect-ratio: ?500 \/ 336/);
    expect(svg.getAttribute("style")).not.toContain("min-width");
    expect(svg.classList.contains("w-full")).toBe(true);
    expect(svg.parentElement?.classList.contains("diagram-backdrop")).toBe(
      true,
    );
    expect(svg.parentElement?.hasAttribute("tabindex")).toBe(false);
    const strong = panel.querySelector("strong");
    expect(strong?.textContent).toBe("independently authored");
    expect(strong?.parentElement?.textContent).toBe(
      "An independently authored first note.",
    );
  });
});

describe("Diagram exhibit reuse boundaries", () => {
  it("should render no exhibit for an empty set", async () => {
    const { render, screen } = await createDOM();
    await render(
      <DiagramExhibit exhibit={{ heading: "Empty", diagrams: [] }} />,
    );
    expect(getAllByRole(screen, "region")).toHaveLength(0);
    expect(getAllByRole(screen, "img")).toHaveLength(0);
  });

  it("should render a single diagram without tabs", async () => {
    const single = twoDiagramExhibit();
    single.diagrams = [single.diagrams[0]];
    single.counter = undefined;
    const { render, screen } = await createDOM();
    await render(<DiagramExhibit exhibit={single} />);
    const exhibit = getByRole(screen, "region", "Independent evidence");
    expect(getAllByRole(exhibit, "tablist")).toHaveLength(0);
    expect(getAllByRole(exhibit, "tab")).toHaveLength(0);
    expect(getAllByRole(exhibit, "tabpanel")).toHaveLength(0);
    expect(names(getAllByRole(exhibit, "img"))).toEqual([
      "First custom diagram A named fill leads to an explicit elbow and a named text label.",
    ]);
    expect(getByRole(exhibit, "link", /^Read custom work/)).toBeTruthy();
  });
});

/** The first fixture diagram with a narrow arrangement of the same words. */
const withCompact = (): Exhibit => {
  const exhibit = twoDiagramExhibit();
  exhibit.diagrams[0].compact = {
    canvas: { x: 0, y: 0, width: 260, height: 300 },
    items: [
      {
        id: "visible-label",
        kind: "text",
        geometry: { x: 20, y: 40, text: "Visible", family: "Arial", size: 14 },
      },
      {
        id: "visible-label-2",
        kind: "text",
        geometry: { x: 20, y: 60, text: "text", family: "Arial", size: 14 },
      },
    ],
  };
  return exhibit;
};

describe("Diagram exhibit legibility", () => {
  it("should reject text that renders below the minimum at the narrowest canvas", () => {
    expect([narrowestCanvasPx, compactBelowPx, minimumTextPx]).toEqual([
      256, 400, 10,
    ]);
    const small = twoDiagramExhibit();
    const label = small.diagrams[0].items[1];
    if (!("kind" in label) || label.kind !== "text") throw new Error("fixture");
    label.geometry.size = 19;
    expect(() => validateExhibit(small)).toThrow(
      'Invalid diagram "first" at items[1].geometry.size: text renders at 9.7px at a 256px canvas, below the 10px minimum; enlarge it or add a compact layout',
    );
  });

  it("should accept smaller main text when a compact layout serves narrow canvases", () => {
    const exhibit = withCompact();
    const label = exhibit.diagrams[0].items[1];
    if (!("kind" in label) || label.kind !== "text") throw new Error("fixture");
    // 12.5 units on a 500-wide canvas render at 10px from the 400px breakpoint.
    label.geometry.size = 12.5;
    expect(validateExhibit(exhibit).diagrams[0].compact?.canvas.width).toBe(
      260,
    );
    label.geometry.size = 12;
    expect(() => validateExhibit(exhibit)).toThrow(
      'Invalid diagram "first" at items[1].geometry.size: text renders at 9.6px at a 400px canvas',
    );
  });

  it("should require a compact layout to keep the same words and legible text", () => {
    const changed = withCompact();
    const compactLabel = changed.diagrams[0].compact!.items[1];
    if (!("kind" in compactLabel) || compactLabel.kind !== "text")
      throw new Error("fixture");
    compactLabel.geometry.text = "label";
    expect(() => validateExhibit(changed)).toThrow(
      'Invalid diagram "first" at compact.items: a compact layout must show the same words as the main layout',
    );

    const tiny = withCompact();
    const tinyLabel = tiny.diagrams[0].compact!.items[0];
    if (!("kind" in tinyLabel) || tinyLabel.kind !== "text")
      throw new Error("fixture");
    tinyLabel.geometry.size = 9;
    expect(() => validateExhibit(tiny)).toThrow(
      'Invalid diagram "first" at compact.items[0].geometry.size: text renders at 8.9px at a 256px canvas',
    );

    const broken = withCompact();
    broken.diagrams[0].compact!.canvas.width = 0;
    expect(() => validateExhibit(broken)).toThrow(
      'Invalid diagram "first" at compact.canvas: origin and positive dimensions are required',
    );
  });

  it("should server-render both layouts with unique names and a script-free switch", async () => {
    const { render, screen } = await createDOM();
    await render(<DiagramExhibit exhibit={withCompact()} />);
    const panel = getByRole(screen, "tabpanel", "First view");
    const images = getAllByRole(panel, "img");
    const name =
      "First custom diagram A named fill leads to an explicit elbow and a named text label.";
    expect(names(images)).toEqual([name, name]);
    const [compact, wide] = images;
    expect(compact.getAttribute("viewBox")).toBe("0 0 260 300");
    expect(wide.getAttribute("viewBox")).toBe("0 0 500 336");
    // A container query (25rem = compactBelowPx) shows exactly one of them.
    expect(compactBelowPx).toBe(25 * 16);
    expect(compact.classList.contains("@min-[25rem]:hidden")).toBe(true);
    expect(wide.classList.contains("hidden")).toBe(true);
    expect(wide.classList.contains("@min-[25rem]:block")).toBe(true);
    expect(compact.parentElement?.classList.contains("@container")).toBe(true);
    const ids = Array.from(screen.querySelectorAll("[id]"), (el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Diagram exhibit helpers", () => {
  it("should reject a colour name that is not a theme token", () => {
    const unknown = twoDiagramExhibit();
    unknown.diagrams[0].items[0].style!.stroke = "not-a-token";
    expect(() => validateExhibit(unknown)).toThrow(
      'Invalid diagram "first" at items[0].style.stroke: unsupported or invalid colour',
    );
  });

  it("should split a note into plain and emphasised runs in order", () => {
    expect(
      noteSegments("Lead in. Then detail and more.", ["Lead in.", "more"]),
    ).toEqual([
      { text: "Lead in.", emphasised: true },
      { text: " Then detail and ", emphasised: false },
      { text: "more", emphasised: true },
      { text: ".", emphasised: false },
    ]);
    expect(noteSegments("Plain note.")).toEqual([
      { text: "Plain note.", emphasised: false },
    ]);
    expect(noteSegments("Plain note.", ["absent"])).toEqual([
      { text: "Plain note.", emphasised: false },
    ]);
  });

  it("should move between tabs with wraparound and ignore modified keys", () => {
    const key = (name: string, modifiers = {}) => ({
      key: name,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      ...modifiers,
    });
    expect(keyTarget(key("ArrowRight"), 2, 3)).toBe(0);
    expect(keyTarget(key("ArrowLeft"), 0, 3)).toBe(2);
    expect(keyTarget(key("Home"), 2, 3)).toBe(0);
    expect(keyTarget(key("End"), 0, 3)).toBe(2);
    expect(keyTarget(key("ArrowDown"), 0, 3)).toBeUndefined();
    expect(keyTarget(key("ArrowLeft", { altKey: true }), 1, 3)).toBeUndefined();
    expect(keyTarget(key("Home", { metaKey: true }), 1, 3)).toBeUndefined();
    expect(keyTarget(key("End", { ctrlKey: true }), 1, 3)).toBeUndefined();
  });
});
