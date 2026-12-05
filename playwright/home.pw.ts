import { expect, test } from "./support/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should render the main landmark and intro", async ({ page }) => {
    await expect(page.getByRole("main")).toHaveAttribute(
      "id",
      "main-page-content",
    );
    const hero = page.locator("#header-intro");
    await expect(hero).toBeAttached();
    await expect(hero.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  });

  test("should show business and copyright details on mobile and desktop", async ({
    page,
  }) => {
    const legal = page.locator("#site-footer-legal");
    const abn = page.locator("#site-footer-abn");
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(legal).toBeVisible();
      await expect(abn).toBeVisible();
    }
  });

  test("should show the technology carousel once in the credibility section", async ({
    page,
  }) => {
    const carouselSelector = '[aria-label="Technologies used"]';
    await expect(page.locator("#technical-credibility")).toHaveCount(1);
    await expect(
      page.locator(`#technical-credibility ${carouselSelector}`),
    ).toHaveCount(1);
    await expect(page.locator(carouselSelector)).toHaveCount(1);
  });

  test("should render the homepage sections in order", async ({ page }) => {
    const sectionIds = [
      "services",
      "consultation",
      "process",
      "selected-projects",
      "why-work-with-me",
      "technical-credibility",
      "contact",
    ];
    await Promise.all(
      sectionIds.map((id) => expect(page.locator(`#${id}`)).toHaveCount(1)),
    );
    const actualOrder = await page.locator("#main-page-content").evaluate(
      (main, ids) =>
        Array.from(main.querySelectorAll("section[id]"))
          .map((section) => section.id)
          .filter((id) => ids.includes(id)),
      sectionIds,
    );

    await expect(page.locator("#header-intro")).toBeAttached();
    await expect(page.locator("#selected-projects")).toHaveCount(1);
    expect(actualOrder).toEqual(sectionIds);
  });

  test("should link from the hero to selected projects", async ({ page }) => {
    const link = page.locator('#header-intro a[href="/#selected-projects"]');
    await expect(link).toHaveAttribute("href", "/#selected-projects");

    await link.click();

    await expect(page.locator("#selected-projects")).toBeVisible();
  });

  test("should preserve the selected work card order", async ({ page }) => {
    const featuredPaths = await page
      .locator("#featured-projects .feature-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("href")));
    const supportingPaths = await page
      .locator("#projects .project-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("href")));

    expect(featuredPaths).toEqual([
      "/projects/autodash",
      "/projects/access-control-demo",
      "/projects/azure-iac",
      "/projects/site-rebuild",
    ]);
    expect(supportingPaths).toEqual([
      "/projects/azure-access-and-secrets",
      "/projects/lease-balance-calculation",
      "/projects/tqe-legacy-integration",
      "/projects/autodash-migration",
      "/projects/step-up-authentication",
      "/projects/ransomware-recovery",
    ]);
  });

  test("should expose confirmed direct contact destinations", async ({
    page,
  }) => {
    await expect(
      page.locator('#contact a[href="tel:+61482778566"]'),
    ).toHaveCount(1);
    await expect(
      page.locator('#contact a[href="mailto:bradley.laskey1990@gmail.com"]'),
    ).toHaveCount(1);
  });

  test("should expose business homepage metadata", async ({ page }) => {
    await expect(page).toHaveTitle(
      "Bradley Laskey | Independent Software Engineer, Melbourne",
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Independent software engineering in Melbourne. Custom applications, systems integration, AI and automation, cloud deployment and development support for businesses and agencies.",
    );
  });

  test("should keep shared section links available from project pages", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");

    const navigation = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    for (const section of ["services", "selected-projects", "contact"]) {
      await expect(navigation.locator(`a[href="/#${section}"]`)).toHaveCount(1);
    }
  });

  test("should avoid horizontal page overflow at supported widths", async ({
    page,
  }) => {
    for (const width of [375, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const dimensions = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
      }));

      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
    }
  });

  test("should support keyboard dismissal of the mobile menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuButton = page.locator(
      '#mobile-navigation button[aria-controls="mobile-navigation-links"]',
    );
    await menuButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Escape");

    await expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await expect(menuButton).toBeFocused();
  });

  test("should allow keyboard control of the technology animation", async ({
    page,
  }) => {
    const carousel = page.locator(
      '#technical-credibility [aria-label="Technologies used"]',
    );
    const pauseButton = carousel.getByRole("button");

    await expect(pauseButton).toHaveAttribute("aria-pressed", "false");
    await pauseButton.focus();
    await page.keyboard.press("Enter");
    await expect(pauseButton).toHaveAttribute("aria-pressed", "true");
  });

  test("should present the complete technology list without motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const carousel = page.locator(
      '#technical-credibility [aria-label="Technologies used"]',
    );
    const originalTrack = carousel.locator(
      ".carousel-list:not(.carousel-list--duplicate)",
    );

    await expect(originalTrack).toHaveCSS("animation-name", "none");
    await expect(carousel.locator(".carousel-list--duplicate")).toBeHidden();
    await expect(originalTrack.locator(".technology-card")).toHaveCount(25);
    await expect(originalTrack).toBeVisible();
  });
});
