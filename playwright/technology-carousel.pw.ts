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
});
