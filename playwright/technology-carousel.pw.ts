import { expect, test } from "./support/test";

test.describe("TechnologyCarousel on the home page", () => {
  test("should expose the technologies landmark", async ({ page }) => {
    await page.goto("/");

    const carousel = page.locator('[aria-label="Technologies used"]');

    await expect(carousel).toBeAttached();
    await expect(
      carousel.locator(
        ".carousel-list:not(.carousel-list--duplicate) .technology-card",
      ),
    ).toHaveCount(25);
    await expect(carousel.locator(".carousel-list--duplicate")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  test("should position the pause control above and at the end of the carousel", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const carousel = page.getByRole("region", { name: "Technologies used" });
    const button = carousel.getByRole("button");
    const description = carousel.locator("p");
    const stage = carousel.locator(".carousel-stage");
    await expect(button).toBeVisible();
    await expect(description).toBeVisible();
    const buttonBox = await button.boundingBox();
    const descriptionBox = await description.boundingBox();
    const stageBox = await stage.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(descriptionBox).not.toBeNull();
    expect(stageBox).not.toBeNull();
    if (!buttonBox || !descriptionBox || !stageBox)
      throw new Error("Carousel layout unavailable");
    expect(descriptionBox.y + descriptionBox.height).toBeCloseTo(
      buttonBox.y + buttonBox.height,
      0,
    );
    expect(descriptionBox.x + descriptionBox.width).toBeLessThan(buttonBox.x);
    expect(buttonBox.y + buttonBox.height).toBeLessThan(stageBox.y);
    const endSpacing =
      stageBox.x + stageBox.width - (buttonBox.x + buttonBox.width);
    expect(endSpacing).toBeGreaterThanOrEqual(0);
    expect(endSpacing).toBeLessThanOrEqual(8);
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("should stack the description and control on narrow screens", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const carousel = page.getByRole("region", { name: "Technologies used" });
    const descriptionBox = await carousel.locator("p").boundingBox();
    const buttonBox = await carousel.getByRole("button").boundingBox();
    expect(descriptionBox).not.toBeNull();
    expect(buttonBox).not.toBeNull();
    if (!descriptionBox || !buttonBox)
      throw new Error("Carousel layout unavailable");
    expect(descriptionBox.y + descriptionBox.height).toBeLessThan(buttonBox.y);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(390);
  });

  test("should keep the description visible with reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const carousel = page.getByRole("region", { name: "Technologies used" });
    await expect(carousel.locator("p")).toBeVisible();
    await expect(
      carousel.getByRole("button", { includeHidden: true }),
    ).toBeHidden();
  });

  test("should retain the original labels at 320px with reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const carousel = page.locator('[aria-label="Technologies used"]');
    const original = carousel.locator(
      ".carousel-list:not(.carousel-list--duplicate)",
    );
    await expect(original.locator(".technology-card")).toHaveCount(25);
    await expect(original.getByText("JavaScript")).toBeAttached();
    await expect(original.getByText("Infrastructure as Code")).toBeAttached();
    await expect(carousel.locator(".carousel-list--duplicate")).toBeHidden();
    const clipped = await original
      .locator(".technology-card span")
      .evaluateAll((labels) => {
        const container = labels[0].closest('[aria-label="Technologies used"]');
        if (!container) return labels.length;
        const bounds = container.getBoundingClientRect();
        return labels.filter((label) => {
          const rect = label.getBoundingClientRect();
          return (
            rect.left < bounds.left ||
            rect.right > bounds.right ||
            rect.top < bounds.top ||
            rect.bottom > bounds.bottom
          );
        }).length;
      });
    expect(clipped).toBe(0);
  });

  for (const width of [320, 390]) {
    test(`should let a visitor scroll every reduced-motion label into view at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");

      const labels = page.locator(
        ".carousel-list:not(.carousel-list--duplicate) .technology-card span",
      );
      const names = (await labels.allTextContents()).map((name) => name.trim());
      const seen = new Set<string>();
      await labels.first().scrollIntoViewIfNeeded();
      await page.mouse.move(10, 400);
      for (let step = 0; step < 20 && seen.size < names.length; step++) {
        const visible = await labels.evaluateAll((elements) => {
          const overlays = [
            document.querySelector("#site-header"),
            document.querySelector("#view-projects-button"),
            document.querySelector('button[aria-label="Back to top"]'),
          ].filter((element): element is Element => {
            if (!element) return false;
            const style = getComputedStyle(element);
            return style.visibility === "visible" && Number(style.opacity) > 0;
          });
          return elements
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              if (
                rect.left < 0 ||
                rect.right > innerWidth ||
                rect.top < 0 ||
                rect.bottom > innerHeight
              )
                return false;
              if (
                overlays.some((overlay) => {
                  const box = overlay.getBoundingClientRect();
                  return (
                    rect.left < box.right &&
                    rect.right > box.left &&
                    rect.top < box.bottom &&
                    rect.bottom > box.top
                  );
                })
              )
                return false;
              const hit = document.elementFromPoint(
                (rect.left + rect.right) / 2,
                (rect.top + rect.bottom) / 2,
              );
              return hit === element || element.contains(hit);
            })
            .map((element) => element.textContent?.trim() ?? "");
        });
        for (const name of visible) seen.add(name);
        if (seen.size === names.length) break;
        const previous = await page.evaluate(() => window.scrollY);
        await page.mouse.wheel(0, 200);
        await expect
          .poll(() => page.evaluate(() => window.scrollY))
          .toBeGreaterThan(previous);
      }
      expect(names).toHaveLength(25);
      expect([...seen].sort()).toEqual([...names].sort());
    });
  }
});
