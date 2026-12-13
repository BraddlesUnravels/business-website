import { expect, test } from "./support/test";

const contrastRatio = (first: string, second: string) => {
  const luminance = (colour: string) => {
    const channels = colour.match(/\d+/g);
    if (!channels || channels.length < 3)
      throw new Error(`Unsupported colour: ${colour}`);
    const linear = channels.slice(0, 3).map((value) => {
      const channel = Number(value) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0]! + 0.05) / (values[1]! + 0.05);
};

test.describe("005 button presentation and behavior", () => {
  test("should hide the view-projects floating action on desktop", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1023, height: 900 });
    await page.goto("/");
    const floatingAction = page.locator("#view-projects-button");
    await expect(floatingAction).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(floatingAction).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(floatingAction).toBeHidden();
  });

  test("should render the bordered header mark and preserve home navigation", async ({
    page,
  }) => {
    await page.goto("/");
    const home = page
      .locator("#site-header")
      .getByRole("link", { name: "BL", exact: true });
    await expect(home).toHaveAttribute("href", "/");
    await expect(home).toContainText("B/L");
    await home.focus();
    await expect(home).toBeFocused();
    await expect(home).toHaveCSS("outline-style", "solid");
  });

  test("should server-render the project back link with its decorative start icon", async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    try {
      await page.goto("/projects/autodash");
      const back = page.getByRole("link", {
        name: "Selected work",
        exact: true,
      });
      await expect(back).toHaveAttribute("href", "/#selected-projects");
      await expect(back.locator('[aria-hidden="true"]')).toHaveText("←");
    } finally {
      await context.close();
    }
  });

  test("should keep primary and supporting actions visually distinct", async ({
    page,
  }) => {
    await page.goto("/");
    const primary = page.locator('#header-intro a[href="/#contact"]');
    const supporting = page.locator(
      '#header-intro a[href="/#selected-projects"]',
    );

    await expect(primary).toBeVisible();
    await expect(supporting).toBeVisible();
    await expect(primary).toHaveCSS("background-color", "rgb(255, 228, 138)");
    await expect(primary).toHaveCSS("color", "rgb(33, 29, 19)");
    await expect(supporting).toHaveCSS("background-color", "rgb(24, 31, 44)");
    await expect(supporting).toHaveCSS("color", "rgb(181, 231, 255)");
    for (const action of [primary, supporting]) {
      const colours = await action.evaluate((element) => {
        const style = getComputedStyle(element);
        return { text: style.color, background: style.backgroundColor };
      });
      expect(
        contrastRatio(colours.text, colours.background),
      ).toBeGreaterThanOrEqual(4.5);
    }
    const primaryBox = await primary.boundingBox();
    const supportingBox = await supporting.boundingBox();
    expect(primaryBox).not.toBeNull();
    expect(supportingBox).not.toBeNull();
    if (!primaryBox || !supportingBox) return;
    expect(primaryBox.width).toBe(supportingBox.width);
    expect(primaryBox.height).toBe(supportingBox.height);
  });

  test("should keep navigation, utility and project actions legible", async ({
    page,
  }) => {
    for (const { route, selector } of [
      { route: "/", selector: '#site-header a[aria-label="BL"]' },
      { route: "/", selector: '[aria-label="Technologies used"] button' },
      { route: "/", selector: "#site-footer-social-links a" },
      {
        route: "/projects/autodash",
        selector: 'main a[href="/#selected-projects"]',
      },
      {
        route: "/projects/access-control-demo",
        selector: "#demo-access button",
      },
      {
        route: "/projects/not-a-project",
        selector: 'main a[href="/#selected-projects"]',
      },
      {
        route: "/projects/lease-balance-calculation",
        selector:
          'nav[aria-label="Choose leases and inspect balances items"] button[aria-label="Next item"]',
      },
    ]) {
      await page.goto(route);
      const colours = await page
        .locator(selector)
        .first()
        .evaluate((element) => {
          const style = getComputedStyle(element);
          let background = style.backgroundColor;
          let parent = element.parentElement;
          while (background === "rgba(0, 0, 0, 0)" && parent) {
            background = getComputedStyle(parent).backgroundColor;
            parent = parent.parentElement;
          }
          return { text: style.color, background };
        });
      expect(
        contrastRatio(colours.text, colours.background),
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("should respect reduced motion for actions and the carousel", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator('#header-intro a[href="/#contact"]')).toHaveCSS(
      "transition-property",
      "none",
    );
    await expect(
      page.getByRole("button", { name: "Pause animation" }),
    ).toBeHidden();
    await expect(page.locator(".carousel-list").first()).toHaveCSS(
      "animation-name",
      "none",
    );
  });

  test("should wrap longer action labels without clipping or page overflow", async ({
    page,
  }) => {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const { route, selector } of [
        { route: "/", selector: '#header-intro a[href="/#contact"]' },
        { route: "/", selector: '#header-intro a[href="/#selected-projects"]' },
        {
          route: "/projects/autodash",
          selector: 'main a[href="/#selected-projects"]',
        },
        {
          route: "/projects/not-a-project",
          selector: 'main a[href="/#selected-projects"]',
        },
      ]) {
        await page.goto(route);
        const action = page.locator(selector).first();
        await action.evaluate((element) => {
          const text = Array.from(element.childNodes).find(
            (node) =>
              node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
          );
          if (!text) throw new Error("Action has no text node");
          text.textContent =
            "Discuss a significantly longer software engineering project";
        });
        const size = await action.evaluate((element) => ({
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
        }));
        expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth);
        expect(size.scrollHeight).toBeLessThanOrEqual(size.clientHeight);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  });

  test("should avoid unintended overflow at representative widths", async ({
    page,
  }) => {
    await page.goto("/");
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          ),
        )
        .toBeLessThanOrEqual(0);
      await expect(page.locator("#site-header")).toBeVisible();
    }
  });

  test("should keep representative actions visible, focused and unclipped across routes", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const { route, selector } of [
        { route: "/", selector: '#header-intro a[href="/#contact"]' },
        {
          route: "/projects/autodash",
          selector: 'main a[href="/#selected-projects"]',
        },
        {
          route: "/about/approach",
          selector: 'main a[href="/#selected-projects"]',
        },
        {
          route: "/projects/not-a-project",
          selector: 'main a[href="/#selected-projects"]',
        },
      ]) {
        await page.goto(route);
        const action = page.locator(selector).first();
        await expect(action).toBeVisible();
        await action.focus();
        await expect(action).toBeFocused();
        await expect(action).toHaveCSS("outline-style", "solid");
        await expect(action).toHaveCSS("outline-width", "2px");
        const bounds = await action.boundingBox();
        expect(bounds).not.toBeNull();
        if (!bounds) throw new Error("Action has no bounds");
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  });

  test("should keep navigation, media and gallery controls usable at each width", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const { route, selectors } of [
        {
          route: "/",
          selectors: [
            '#site-header a[aria-label="BL"]',
            '#header-intro a[href="/#contact"]',
            '#header-intro a[href="/#selected-projects"]',
            '[aria-label="Technologies used"] button',
            "#site-footer-social-links a",
          ],
        },
        {
          route: "/projects/access-control-demo",
          selectors: [
            'main a[href="/#selected-projects"]',
            'main a[href="https://github.com/BraddlesUnravels/access-control-demo"]',
            '#demo-access button[type="submit"]',
          ],
        },
        {
          route: "/projects/autodash",
          selectors: [
            'main a[href="/#selected-projects"]',
            'main button[aria-haspopup="dialog"]',
          ],
        },
        {
          route: "/projects/lease-balance-calculation",
          selectors: [
            'nav[aria-label="Choose leases and inspect balances items"] button',
          ],
        },
      ]) {
        await page.goto(route);
        for (const selector of selectors) {
          const controls = page.locator(selector);
          expect(
            await controls.count(),
            `${route} ${selector}`,
          ).toBeGreaterThan(0);
          for (const control of await controls.all()) {
            await control.focus();
            await expect(control).toBeFocused();
            await expect(control).toHaveCSS("outline-style", "solid");
            await expect(control).toHaveCSS("outline-width", "2px");
            const bounds = await control.boundingBox();
            if (!bounds)
              throw new Error(`Missing bounds: ${route} ${selector}`);
            expect(bounds.width).toBeGreaterThanOrEqual(24);
            expect(bounds.height).toBeGreaterThanOrEqual(44);
            expect(bounds.x).toBeGreaterThanOrEqual(0);
            expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
          }
        }
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
      }
    }
  });

  test("should keep responsive menu and floating controls focusable and within bounds", async ({
    page,
  }) => {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const controls = [];
      if (width < 961) {
        const toggle = page.locator("#mobile-navigation button");
        await toggle.focus();
        await page.keyboard.press("Enter");
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        controls.push(toggle);
        controls.push(
          ...(await page.locator("#mobile-navigation-links a").all()),
        );
        for (const [index, control] of controls.entries()) {
          if (index > 0) await page.keyboard.press("Tab");
          await expect(control).toBeFocused();
          await expect(control).toHaveCSS("outline-style", "solid");
          await expect(control).toHaveCSS("outline-width", "2px");
          const box = await control.boundingBox();
          if (!box) throw new Error("Missing mobile navigation bounds");
          expect(box.width).toBeGreaterThanOrEqual(24);
          expect(box.height).toBeGreaterThanOrEqual(44);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(width);
        }
        await page.keyboard.press("Escape");
      } else {
        const github = page.locator("#desktop-navigation").getByRole("link", {
          name: "GitHub",
        });
        await github.focus();
        await expect(github).toHaveCSS("outline-style", "solid");
        await expect(github).toHaveCSS("outline-width", "2px");
        const box = await github.boundingBox();
        if (!box) throw new Error("Missing GitHub navigation bounds");
        expect(box.width).toBeGreaterThanOrEqual(24);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }

      if (width < 1024) {
        await page.evaluate(() => window.scrollTo(0, 0));
        const projects = page.locator("#view-projects-button");
        await expect(projects).toBeVisible();
        await projects.focus();
        await expect(projects).toHaveCSS("outline-style", "solid");
        await expect(projects).toHaveCSS("outline-width", "2px");
        const projectBox = await projects.boundingBox();
        if (!projectBox) throw new Error("Missing floating action bounds");
        expect(projectBox.width).toBeGreaterThanOrEqual(24);
        expect(projectBox.height).toBeGreaterThanOrEqual(44);
        expect(projectBox.x).toBeGreaterThanOrEqual(0);
        expect(projectBox.x + projectBox.width).toBeLessThanOrEqual(width);
        await page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight),
        );
        const top = page.getByRole("button", { name: "Back to top" });
        await expect(top).toBeVisible();
        await top.focus();
        await expect(top).toHaveCSS("outline-style", "solid");
        await expect(top).toHaveCSS("outline-width", "2px");
        const topBox = await top.boundingBox();
        if (!topBox) throw new Error("Missing back-to-top bounds");
        expect(topBox.width).toBeGreaterThanOrEqual(44);
        expect(topBox.height).toBeGreaterThanOrEqual(44);
        expect(topBox.x).toBeGreaterThanOrEqual(0);
        expect(topBox.x + topBox.width).toBeLessThanOrEqual(width);
      }
    }
  });

  test("should preserve visible keyboard focus and native link activation", async ({
    page,
  }) => {
    await page.goto("/");
    const selectedWork = page.locator(
      '#header-intro a[href="/#selected-projects"]',
    );
    await selectedWork.focus();
    await expect(selectedWork).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#selected-projects")).toBeVisible();
  });

  test("should operate the mobile menu and restore focus by keyboard", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Open menu" });
    await menu.focus();
    await page.keyboard.press("Enter");
    const close = page.getByRole("button", { name: "Close menu" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeFocused();
    await expect(menu).toHaveCSS("outline-style", "solid");
  });
});
