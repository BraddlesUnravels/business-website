import { expect, test } from "./support/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  for (const width of [320, 390]) {
    for (const bottomInset of [0, 34]) {
      test.describe(`Footer at ${width}px with ${bottomInset}px safe area`, () => {
        test.use({ viewport: { width, height: 844 }, hasTouch: true });

        test("should keep Email touchable without changing the floating action", async ({
          page,
          context,
        }) => {
          const cdp = await context.newCDPSession(page);
          await cdp.send("Emulation.setSafeAreaInsetsOverride", {
            insets: { bottom: bottomInset },
          });
          await page.goto("/");
          await page.emulateMedia({ reducedMotion: "reduce" });
          await expect(page.locator("#view-projects-button")).toBeVisible();
          await page.evaluate(() =>
            window.scrollTo(0, document.documentElement.scrollHeight),
          );

          const top = page.getByRole("button", { name: "Back to top" });
          const email = page
            .locator("#site-footer-social-links")
            .getByRole("link", { name: "Email" });
          await expect(top).toBeVisible();
          const box = await email.boundingBox();
          const topBox = await top.boundingBox();
          expect(box).not.toBeNull();
          expect(topBox).not.toBeNull();
          if (!box || !topBox)
            throw new Error("Footer controls have no bounds");
          expect(topBox.y + topBox.height).toBeCloseTo(
            844 - 20 - bottomInset,
            0,
          );
          await expect(page.locator("footer > div > div")).toHaveCSS(
            "padding-bottom",
            `${80 + bottomInset}px`,
          );
          expect(box.y + box.height).toBeLessThanOrEqual(topBox.y);
          expect(
            await email.evaluate((element) => {
              const rect = element.getBoundingClientRect();
              return element.contains(
                document.elementFromPoint(
                  rect.x + rect.width / 2,
                  rect.y + rect.height / 2,
                ),
              );
            }),
          ).toBe(true);

          await email.evaluate((element) =>
            element.addEventListener("click", (event) => {
              event.preventDefault();
              element.dataset.testTouch = String(event.isTrusted);
            }),
          );
          await page.touchscreen.tap(
            box.x + box.width / 2,
            box.y + box.height / 2,
          );
          await expect(email).toHaveAttribute("data-test-touch", "true");
          await expect(top).toBeVisible();
          await top.tap();
          await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
        });
      });
    }
  }

  test("should retain desktop footer spacing", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("footer > div > div")).toHaveCSS(
      "padding-bottom",
      "20px",
    );
    await expect(
      page.getByRole("button", { name: "Back to top" }),
    ).toBeHidden();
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

  test("should show the technology carousel", async ({ page }) => {
    const carousel = page.locator('[aria-label="Technologies used"]');
    await expect(carousel).toBeAttached();
    await expect(carousel.getByText("TypeScript").first()).toBeAttached();
  });

  test("should render the gold and blue accents", async ({ page }) => {
    await expect(
      page
        .locator("#header-intro")
        .getByText("Bradley Laskey", { exact: false }),
    ).toHaveCSS("color", "rgb(255, 228, 138)");
    await expect(page.locator("#header-intro h1 > span").nth(1)).toHaveCSS(
      "color",
      "rgb(120, 207, 255)",
    );
  });

  test("should show the blue focus outline on the desktop GitHub link", async ({
    page,
  }) => {
    const github = page
      .locator("#desktop-navigation")
      .getByRole("link", { name: "GitHub" });
    for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
    await expect(github).toBeFocused();
    await expect(github).toHaveCSS("outline-color", "rgb(120, 207, 255)");
    await expect(github).toHaveAttribute(
      "href",
      "https://github.com/BraddlesUnravels",
    );
  });

  test("should show the approach section", async ({ page }) => {
    await expect(page.locator("#approach")).toBeAttached();
    await expect(page.locator("#approach")).toContainText(
      "Bring me your ideas.",
    );
  });

  test("should link from the hero to selected projects", async ({ page }) => {
    const link = page.locator('#header-intro a[href="/#selected-projects"]');
    await expect(link).toHaveAttribute("href", "/#selected-projects");

    await link.click();

    await expect(page.locator("#selected-projects")).toBeVisible();
  });

  test("should switch floating actions when the projects are reached", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const projects = page.locator("#view-projects-button");
    const top = page.getByRole("button", { name: "Back to top" });
    await expect(projects).toBeVisible();
    await projects.click();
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
    await expect(top).toBeVisible();
    await top.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(projects).toBeVisible();
  });

  test("should not lift or glow project cards on hover", async ({ page }) => {
    for (const selector of [".feature-card", ".project-card"]) {
      const card = page.locator(selector).first();
      await card.scrollIntoViewIfNeeded();
      const before = await card.evaluate((element) => {
        const style = getComputedStyle(element);
        return { transform: style.transform, shadow: style.boxShadow };
      });
      await card.hover();
      await expect(card).toHaveCSS("border-color", "rgb(187, 163, 127)");
      await expect
        .poll(() =>
          card.evaluate((element) => {
            const style = getComputedStyle(element);
            return { transform: style.transform, shadow: style.boxShadow };
          }),
        )
        .toEqual(before);
      expect(before).toEqual({ transform: "none", shadow: "none" });
    }
  });
});
