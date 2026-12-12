import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";

// The homepage exhibit, as a reader and assistive technology meet it.
const diagrams = [
  {
    tab: "Architecture",
    img: "Customer finance portal architecture",
    lead: "Customer portal modernisation.",
    href: "/projects/autodash",
  },
  {
    tab: "Migration",
    img: "Staged account migration",
    lead: "5,000+ accounts.",
    href: "/projects/autodash-migration",
  },
  {
    tab: "Security",
    img: "Server-enforced step-up authentication",
    lead: "Server-enforced approval.",
    href: "/projects/step-up-authentication",
  },
] as const;
type Diagram = (typeof diagrams)[number];

const exhibitOf = (page: Page) =>
  page.getByRole("region", { name: "Inside the work" });

/** The visible panel shows this diagram, its note lead-in and case-study link. */
const expectPanelShows = async (page: Page, diagram: Diagram) => {
  const panel = exhibitOf(page).getByRole("tabpanel", { name: diagram.tab });
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("img", { name: diagram.img })).toBeVisible();
  await expect(panel.getByText(diagram.lead)).toBeVisible();
  await expect(
    panel.getByRole("link", { name: "Explore the case study" }),
  ).toHaveAttribute("href", diagram.href);
};

/** Only the named diagram's panel is visible; hidden panels have no role match. */
const expectOnlyPanel = async (page: Page, diagram: Diagram) => {
  const exhibit = exhibitOf(page);
  await expect(
    exhibit.getByRole("tab", { selected: true }),
  ).toHaveAccessibleName(diagram.tab);
  await expect(exhibit.getByRole("tabpanel")).toHaveCount(1);
  await expectPanelShows(page, diagram);
};

const pageOverflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

test.describe("Reusable diagram exhibit", () => {
  test.use({ hasTouch: true });
  test("should render all three diagrams sequentially when JavaScript is disabled", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/");
    const exhibit = exhibitOf(page);
    await expect(exhibit).toBeVisible();
    await expect(exhibit.getByRole("tablist")).toHaveCount(0);
    await expect(exhibit.getByRole("tab")).toHaveCount(0);
    await expect(exhibit.getByRole("tabpanel")).toHaveCount(3);
    await expect(exhibit.getByRole("img")).toHaveCount(3);
    for (const diagram of diagrams) {
      await expectPanelShows(page, diagram);
      await expect(
        exhibit
          .getByRole("tabpanel", { name: diagram.tab })
          .getByRole("heading", { level: 3, name: diagram.tab, exact: true }),
      ).toBeVisible();
    }
    await context.close();
  });

  test("should select every diagram by clicking its tab", async ({ page }) => {
    await page.goto("/");
    const exhibit = exhibitOf(page);
    await expect(
      exhibit.getByRole("tablist", { name: "Inside the work diagrams" }),
    ).toBeVisible();
    await expect(exhibit.getByRole("tab")).toHaveText(
      diagrams.map((diagram) => diagram.tab),
    );
    await expectOnlyPanel(page, diagrams[0]);
    await expect(exhibit.getByRole("heading", { level: 3 })).toHaveCount(0);
    for (const diagram of [...diagrams.slice(1), diagrams[0]]) {
      await exhibit.getByRole("tab", { name: diagram.tab }).click();
      await expectOnlyPanel(page, diagram);
    }
  });

  test("should select every diagram by tapping its tab", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const exhibit = exhibitOf(page);
    for (const diagram of [...diagrams.slice(1), diagrams[0]]) {
      await exhibit.getByRole("tab", { name: diagram.tab }).tap();
      await expectOnlyPanel(page, diagram);
    }
  });

  test("should move focus and selection between tabs by keyboard", async ({
    page,
  }) => {
    // Instant focus scrolling, so the scroll check below measures only the keys.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const exhibit = exhibitOf(page);
    const tab = (diagram: Diagram) =>
      exhibit.getByRole("tab", { name: diagram.tab });
    const [architecture, migration, security] = diagrams;
    await tab(architecture).focus();
    const scrollBeforeKeys = await page.evaluate(() => window.scrollY);
    for (const [key, target] of [
      ["ArrowRight", migration],
      ["ArrowRight", security],
      ["ArrowRight", architecture],
      ["ArrowLeft", security],
      ["ArrowLeft", migration],
      ["Home", architecture],
      ["End", security],
      ["Home", architecture],
    ] as const) {
      await page.keyboard.press(key);
      await expect(tab(target), `${key} focuses ${target.tab}`).toBeFocused();
      await expectOnlyPanel(page, target);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBeforeKeys);
    // Modified keys belong to the browser or assistive technology.
    await page.keyboard.press("Control+ArrowRight");
    await expect(tab(architecture)).toBeFocused();
    await expectOnlyPanel(page, architecture);
  });

  test("should scale and centre each diagram to the exhibit width without overflow", async ({
    page,
  }) => {
    await page.goto("/");
    const exhibit = exhibitOf(page);
    for (const width of [320, 375, 390, 768, 1024, 1280, 1536]) {
      await page.setViewportSize({ width, height: 844 });
      for (const diagram of diagrams) {
        await exhibit.getByRole("tab", { name: diagram.tab }).click();
        const panel = exhibit.getByRole("tabpanel", { name: diagram.tab });
        const art = panel.getByRole("img", { name: diagram.img });
        const [box, panelBox, artBox] = await Promise.all(
          [exhibit, panel, art].map((locator) => locator.boundingBox()),
        );
        const at = `${diagram.tab} at ${width}`;
        expect(
          await pageOverflow(page),
          `page overflow, ${at}`,
        ).toBeLessThanOrEqual(0);
        expect(artBox!.x, `artwork inside, ${at}`).toBeGreaterThanOrEqual(
          box!.x,
        );
        expect(artBox!.x + artBox!.width).toBeLessThanOrEqual(
          box!.x + box!.width,
        );
        expect(
          await panel.evaluate(
            (element) => element.scrollWidth > element.clientWidth,
          ),
          `local scroll, ${at}`,
        ).toBe(false);
        expect(
          Math.abs(
            artBox!.x + artBox!.width / 2 - (panelBox!.x + panelBox!.width / 2),
          ),
          `centred, ${at}`,
        ).toBeLessThanOrEqual(1);
        // Phones get the portrait compact layout; wider regions the reference one.
        const aspect = artBox!.width / artBox!.height;
        if (width < 768) expect(aspect, `compact, ${at}`).toBeLessThan(1);
        else expect(aspect, `wide, ${at}`).toBeCloseTo(500 / 336, 1);
      }
    }
  });

  test("should render every diagram label at 10px or larger", async ({
    page,
  }) => {
    await page.goto("/");
    const exhibit = exhibitOf(page);
    for (const width of [320, 375, 390, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const diagram of diagrams) {
        await exhibit.getByRole("tab", { name: diagram.tab }).click();
        const sizes = await exhibit
          .getByRole("tabpanel", { name: diagram.tab })
          .getByRole("img", { name: diagram.img })
          .evaluate((svg) => {
            const scale = (svg as SVGSVGElement).getScreenCTM()!.a;
            const rendered = [...svg.querySelectorAll("text")].map(
              (text) => parseFloat(getComputedStyle(text).fontSize) * scale,
            );
            return { smallest: Math.min(...rendered), count: rendered.length };
          });
        expect(sizes.count).toBeGreaterThan(0);
        expect(
          sizes.smallest,
          `smallest ${diagram.tab} label at ${width}`,
        ).toBeGreaterThanOrEqual(10);
      }
    }
  });

  test("should place the exhibit beside the hero copy at 1280 with and without JavaScript", async ({
    browser,
  }) => {
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({
        javaScriptEnabled,
        viewport: { width: 1280, height: 900 },
      });
      const page = await context.newPage();
      await page.goto("/");
      const exhibit = exhibitOf(page);
      await expect(exhibit).toBeVisible();
      // The copy column runs from the headline to the hero actions.
      const [headline, action, art, proof] = await Promise.all(
        [
          page.getByRole("heading", { level: 1 }),
          page.getByRole("link", { name: "View my work", exact: true }),
          exhibit,
          page.getByRole("list").filter({ hasText: "Commercial development" }),
        ].map((locator) => locator.boundingBox()),
      );
      const copyRight = Math.max(
        headline!.x + headline!.width,
        action!.x + action!.width,
      );
      const copyBottom = action!.y + action!.height;
      const state = javaScriptEnabled ? "with JS" : "without JS";
      expect(art!.x, `exhibit right of copy ${state}`).toBeGreaterThanOrEqual(
        copyRight,
      );
      expect(art!.y, `exhibit overlaps copy ${state}`).toBeLessThan(copyBottom);
      expect(art!.y + art!.height).toBeGreaterThan(headline!.y);
      expect(proof!.y, `proof points below ${state}`).toBeGreaterThanOrEqual(
        Math.max(copyBottom, art!.y + art!.height),
      );
      if (javaScriptEnabled) {
        await expectOnlyPanel(page, diagrams[0]);
      } else {
        await expect(exhibit.getByRole("tablist")).toHaveCount(0);
        await expect(exhibit.getByRole("tabpanel")).toHaveCount(3);
        for (const diagram of diagrams) {
          await expectPanelShows(page, diagram);
          await expect(
            exhibit
              .getByRole("tabpanel", { name: diagram.tab })
              .getByRole("heading", { level: 3, name: diagram.tab }),
          ).toBeVisible();
        }
      }
      expect(await pageOverflow(page)).toBeLessThanOrEqual(0);
      await context.close();
    }
  });

  test("should style selected and inactive tabs with theme tokens", async ({
    page,
  }) => {
    await page.goto("/");
    const exhibit = exhibitOf(page);
    const tabStyle = (element: Element) => {
      const style = getComputedStyle(element);
      const underline = getComputedStyle(element, "::after");
      return {
        background: style.backgroundColor,
        gradient: style.backgroundImage,
        color: style.color,
        underline: underline.backgroundColor,
        underlineHeight: underline.height,
      };
    };
    const selected = await exhibit
      .getByRole("tab", { name: "Architecture" })
      .evaluate(tabStyle);
    const inactive = await exhibit
      .getByRole("tab", { name: "Migration" })
      .evaluate(tabStyle);
    // surface-chip under a brand tint, brand label and 2px brand underline.
    expect(selected.background).toBe("rgb(32, 43, 57)");
    expect(selected.gradient).toMatch(/^linear-gradient\(in srgb/);
    expect(selected.color).toBe("rgb(255, 228, 138)");
    expect(selected.underline).toBe("rgb(255, 228, 138)");
    expect(selected.underlineHeight).toBe("2px");
    // surface with ink-soft and no gradient or underline.
    expect(inactive.background).toBe("rgb(23, 29, 41)");
    expect(inactive.gradient).toBe("none");
    expect(inactive.color).toBe("rgb(190, 198, 213)");
    expect(inactive.underline).toBe("rgba(0, 0, 0, 0)");
  });
});
