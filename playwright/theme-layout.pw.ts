import { expect, test } from "./support/test";

const widths = [
  320, 390, 768, 850, 959, 960, 961, 1023, 1024, 1100, 1280, 1440,
];

for (const { path, name } of [
  { path: "/", name: "home" },
  { path: "/projects/autodash", name: "project" },
  { path: "/about/approach", name: "approach" },
]) {
  test(`should preserve responsive layout on the ${name} page`, async ({
    page,
  }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      const desktop = page.locator("#desktop-navigation");
      const mobile = page.locator(
        'button[aria-controls="mobile-navigation-links"]',
      );
      if (width < 961) {
        await expect(mobile).toBeVisible();
        await expect(desktop).toBeHidden();
      } else {
        await expect(desktop).toBeVisible();
        await expect(mobile).toBeHidden();
      }
      if (name === "project") {
        const metric = page.getByText("5,000+ migrated");
        if (width < 1024) await expect(metric).toBeHidden();
        else await expect(metric).toBeVisible();
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });
}

test("should keep header navigation targets at least 24 CSS pixels", async ({
  page,
}) => {
  for (const width of [390, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const targets = page.locator(
      "#site-header a:visible, #site-header button:visible",
    );
    for (const target of await targets.all()) {
      const bounds = await target.boundingBox();
      expect(bounds).not.toBeNull();
      if (!bounds) throw new Error("Header target has no bounds");
      expect(bounds.width).toBeGreaterThanOrEqual(24);
      expect(bounds.height).toBeGreaterThanOrEqual(24);
    }
  }
});

test("should operate the floating actions and a project card by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");

  const projects = page.locator("#view-projects-button");
  await expect(projects).toBeVisible();
  await page.keyboard.press("Tab");
  await projects.focus();
  await expect(projects).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(projects).toHaveAttribute("inert", "");
  await expect
    .poll(() =>
      page.locator("#selected-projects").evaluate((element) => {
        const header = document.querySelector("#site-header");
        return (
          element.getBoundingClientRect().top -
          (header?.getBoundingClientRect().height ?? 0)
        );
      }),
    )
    .toBeLessThanOrEqual(2);

  const top = page.getByRole("button", { name: "Back to top" });
  await expect(top).toBeVisible();
  await top.focus();
  await expect(top).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

  const card = page.locator('a.feature-card[href="/projects/autodash"]');
  await card.focus();
  await expect(card).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/autodash\/?$/);
  await expect(page.locator("h1")).toBeVisible();
});

test("should follow a related project link by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about/approach");
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", {
    name: "PipelineAxis CRM integration",
  });
  await link.focus();
  await expect(link).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/tqe-legacy-integration\/?$/);
  await expect(page.locator("h1")).toBeVisible();
});
