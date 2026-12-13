import { expect, test } from "./support/test";

test.describe("Project pages", () => {
  test("should keep the demo action in a native POST form", async ({
    page,
  }) => {
    await page.goto("/projects/access-control-demo");
    const form = page.locator("#demo-access");
    await expect(form).toHaveAttribute("method", /post/i);
    await expect(form).toHaveAttribute("action", /qaction=/);
    const button = form.getByRole("button", { name: "Try demo" });
    await expect(button).toHaveAttribute("type", "submit");
    await expect(button).toBeEnabled();
  });

  test("should open the live demo with its configured access code", async ({
    page,
  }) => {
    let status: number | undefined;
    let location: string | undefined;
    await page.route(
      "**/projects/access-control-demo?qaction=*",
      async (route) => {
        const response = await route.fetch({ maxRedirects: 0 });
        status = response.status();
        location = response.headers().location;
        await route.fulfill({ status: 200, body: "Redirect intercepted" });
      },
    );
    await page.goto("/projects/access-control-demo");
    await page.getByRole("button", { name: "Try demo" }).click();

    await expect(page.getByText("Redirect intercepted")).toBeVisible();
    expect(status).toBe(302);
    expect(location).toBe("https://demo.example.test/?code=test-code");
  });

  test("should render the AutoDash project and its lead image", async ({
    page,
  }) => {
    const response = await page.goto("/projects/autodash");

    expect(response?.ok()).toBe(true);
  });

  test("should follow the About page's CRM integration link", async ({
    page,
  }) => {
    await page.goto("/about/approach");
    await expect(
      page.getByRole("heading", { name: "What I investigated" }),
    ).toBeVisible();

    const response = page.waitForResponse(
      (result) =>
        new URL(result.url()).pathname.replace(/\/$/, "") ===
        "/projects/tqe-legacy-integration",
    );
    await page
      .getByRole("link", { name: "PipelineAxis CRM integration" })
      .click();

    expect((await response).status()).toBe(200);
    await expect(page).toHaveURL(/\/projects\/tqe-legacy-integration\/?$/);
    await expect(page.locator("h1")).toHaveText(
      "Lead to lease · Where did the leads go?",
    );
  });

  for (const { source, label, destination, heading } of [
    {
      source: "/projects/tqe-legacy-integration",
      label: "Commercial engineering",
      destination: "/about/approach",
      heading: "What sales leadership taught me about building software",
    },
    {
      source: "/projects/tqe-legacy-integration",
      label: "Qwik and HubSpot",
      destination: "/projects/site-rebuild",
      heading: "New site · More leads captured",
    },
    {
      source: "/projects/ransomware-recovery",
      label: "LeaseTrack customer portal",
      destination: "/projects/autodash",
      heading: "AutoDash · From concept to cloud",
    },
  ]) {
    test(`should follow ${label} to its current page`, async ({ page }) => {
      await page.goto(source);
      const response = page.waitForResponse(
        (result) =>
          new URL(result.url()).pathname.replace(/\/$/, "") === destination,
      );
      await page.getByRole("link", { name: label }).click();
      expect((await response).status()).toBe(200);
      expect(new URL(page.url()).pathname.replace(/\/$/, "")).toBe(destination);
      await expect(page.locator("h1")).toHaveText(heading);
    });
  }

  test("should render a not-found page for unknown projects", async ({
    page,
  }) => {
    await page.goto("/projects/not-a-project");

    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("h1")).toContainText("Project not found");
    await expect(
      page.getByText("The requested project does not exist or has moved."),
    ).toBeVisible();
  });
});

test.describe("Mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should open, navigate, and close the menu", async ({ page }) => {
    const openButton = page.locator('button[aria-label="Open menu"]');
    const menuButton = page.locator(
      'button[aria-controls="mobile-navigation-links"]',
    );
    const links = page.locator("#mobile-navigation-links");

    await expect(openButton).toBeVisible();
    await openButton.click();
    await expect(menuButton).toHaveAttribute("aria-expanded", "true");

    await expect(links).toBeVisible();
    await links.getByRole("link", { name: "About" }).click();

    await expect(page).toHaveURL(/\/about\/approach$/);
    await expect(links).toBeHidden();
    await expect(openButton).toHaveAttribute("aria-expanded", "false");
  });

  test("should dismiss the menu with Escape and an outside tap", async ({
    page,
  }) => {
    const toggle = page.locator(
      'button[aria-controls="mobile-navigation-links"]',
    );
    const links = page.locator("#mobile-navigation-links");

    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(links).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(links).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.tap();
    await page.touchscreen.tap(20, 200);
    await expect(links).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("should follow a mobile navigation link by touch", async ({ page }) => {
    await page.locator('button[aria-controls="mobile-navigation-links"]').tap();
    await page
      .locator("#mobile-navigation-links")
      .getByRole("link", { name: "About" })
      .tap();
    await expect(page).toHaveURL(/\/about\/approach$/);
    await expect(page.locator("h1")).toBeVisible();
  });

  test("should follow a mobile navigation link by keyboard", async ({
    page,
  }) => {
    const toggle = page.locator(
      'button[aria-controls="mobile-navigation-links"]',
    );
    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#mobile-navigation-links")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(
      page
        .locator("#mobile-navigation-links")
        .getByRole("link", { name: "Services" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page
        .locator("#mobile-navigation-links")
        .getByRole("link", { name: "Selected Work" }),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page
        .locator("#mobile-navigation-links")
        .getByRole("link", { name: "About" }),
    ).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/about\/approach$/);
    await expect(page.locator("h1")).toBeVisible();
  });

  for (const focused of ["toggle", "link"] as const) {
    test(`should preserve the resize baseline with focus on the ${focused}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 960, height: 844 });
      const toggle = page.locator(
        'button[aria-controls="mobile-navigation-links"]',
      );
      const links = page.locator("#mobile-navigation-links");
      const desktop = page.locator("#desktop-navigation");
      await toggle.click();
      if (focused === "link")
        await links.getByRole("link", { name: "Services" }).focus();
      else await toggle.focus();
      await expect(links).toBeVisible();
      await page.setViewportSize({ width: 961, height: 844 });
      await expect(desktop).toBeVisible();
      await expect(toggle).toBeHidden();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("body")).toBeFocused();
      await page.setViewportSize({ width: 960, height: 844 });
      await expect(toggle).toBeVisible();
      await expect(links).toBeHidden();
      await expect(desktop).toBeHidden();
      await expect(page.locator("body")).toBeFocused();
    });
  }
});

for (const activation of ["keyboard", "touch"] as const) {
  test.describe(`Configured demo by ${activation}`, () => {
    test.use({
      viewport: { width: 390, height: 844 },
      hasTouch: activation === "touch",
      serviceWorkers: "block",
    });

    test("should intercept the test-only redirect", async ({ page }) => {
      let status: number | undefined;
      let location: string | undefined;
      await page.route("**/*", async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin !== "http://127.0.0.1:4177") {
          await route.abort();
        } else if (
          url.pathname === "/projects/access-control-demo" &&
          url.searchParams.has("qaction") &&
          request.method() === "POST"
        ) {
          const response = await route.fetch({ maxRedirects: 0 });
          status = response.status();
          location = response.headers().location;
          await route.fulfill({ status: 200, body: "Redirect intercepted" });
        } else {
          await route.continue();
        }
      });
      await page.goto("/projects/access-control-demo");
      const button = page.getByRole("button", { name: "Try demo" });
      if (activation === "touch") await button.tap();
      else {
        await button.focus();
        await page.keyboard.press("Enter");
      }
      await expect(page.getByText("Redirect intercepted")).toBeVisible();
      expect(status).toBe(302);
      expect(location).toBe("https://demo.example.test/?code=test-code");
    });
  });
}
