import { expect, test } from "@playwright/test";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const path = "/projects/lease-balance-calculation";
const galleryName = /Choose leases and inspect balances/;

declare global {
  interface Window {
    galleryShifts: number[];
  }
}

test.describe("Lease stacked media gallery", () => {
  test("should preserve accessible gallery navigation and media lifecycle", async ({
    page,
  }) => {
    await page.goto(path);
    const gallery = page.getByRole("figure", { name: galleryName });
    const previous = gallery.getByRole("button", {
      name: "Previous item",
      exact: true,
    });
    const next = gallery.getByRole("button", {
      name: "Next item",
      exact: true,
    });
    const indicators = gallery.getByRole("button", {
      name: /^Show item \d of 2:/,
    });
    await expect(indicators).toHaveCount(2);
    for (const control of [previous, next, ...(await indicators.all())]) {
      const bounds = await control.boundingBox();
      expect(bounds).not.toBeNull();
      if (!bounds) throw new Error("Gallery control has no bounds");
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await expect(indicators.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(gallery.locator('[aria-live="polite"]')).toContainText(
      "Item 2 of 2",
    );
    await expect(gallery.locator("video")).toHaveCount(1);
    await previous.click();
    await expect(indicators.nth(0)).toHaveAttribute("aria-current", "true");
    await expect(gallery.locator("video")).toHaveCount(0);
  });

  test("should have no gallery-attributable layout shift during load or selection", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "Layout-shift PerformanceObserver is only exposed by Chromium; WebKit stage stability is checked separately.",
    );
    await page.addInitScript(() => {
      window.galleryShifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & {
            value: number;
            sources: Array<{ node?: Node }>;
          };
          if (
            shift.sources.some(
              ({ node }) =>
                node instanceof Element &&
                (node.closest("[data-gallery-stage]") ||
                  node.querySelector("[data-gallery-stage]")),
            )
          ) {
            window.galleryShifts.push(shift.value);
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path);
    const figure = page.getByRole("figure", { name: galleryName });
    await figure.scrollIntoViewIfNeeded();
    await figure
      .getByRole("button", { name: "Next item", exact: true })
      .click();
    await expect(figure.locator("video")).toBeVisible();
    await figure
      .getByRole("button", { name: "Previous item", exact: true })
      .click();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    expect(await page.evaluate(() => window.galleryShifts)).toEqual([]);
  });

  test("should render the approved opt-in with no initial video requests", async ({
    page,
    request,
  }) => {
    const videoRequests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes(".mp4")) videoRequests.push(request.url());
    });
    const response = await request.get(path);
    const html = await response.text();
    expect(html).toContain("Choose leases and inspect balances");
    expect(html).toContain("gallery-stage");
    await page.goto(path);
    const gallery = page.getByRole("figure", { name: galleryName });
    await expect(gallery).toBeVisible();
    await expect(gallery.getByText("1 / 2", { exact: true })).toBeVisible();
    await expect(
      gallery.getByRole("img", {
        name: "Mobile AutoDash lease-details page showing the balance breakdown and budget indicators.",
      }),
    ).toBeVisible();
    await expect(gallery.locator("figcaption")).toContainText(
      "The mobile lease view presents the balance breakdown and budget indicators in a single column.",
    );
    expect(videoRequests).toEqual([]);
    await expect(gallery.locator("video")).toHaveCount(0);
    await gallery
      .getByRole("button", { name: "Next item", exact: true })
      .click();
    const video = gallery.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).toHaveAttribute("preload", "metadata");
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
    await expect(video).not.toHaveAttribute("autoplay");
    await expect(video).not.toHaveAttribute("loop");
    await expect(gallery.getByText("2 / 2", { exact: true })).toBeVisible();
    await expect(gallery.locator("figcaption")).toContainText(
      "Inspect the lease balance and budget breakdown on mobile. Synthetic demo data.",
    );
  });

  for (const width of [320, 375, 640, 900, 1200]) {
    test(`should reserve a stable fitted stage at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: width === 1200 ? 900 : 800 });
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(path);
      const gallery = page.getByRole("figure", { name: galleryName });
      const stage = gallery.locator("[data-gallery-stage]");
      const before = await stage.boundingBox();
      expect(before).not.toBeNull();
      expect(before!.height).toBeLessThanOrEqual(512.984);
      expect(before!.width).toBeLessThanOrEqual(width);
      await gallery
        .getByRole("button", { name: "Next item", exact: true })
        .click();
      await expect(gallery.locator("video")).toBeVisible();
      const after = await stage.boundingBox();
      expect(after!.height).toBeCloseTo(before!.height, 1);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(errors).toEqual([]);
    });
  }

  test("should show both media sequentially without scripting", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 800 },
    });
    const page = await context.newPage();
    const requested: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes(".mp4")) requested.push(request.url());
    });
    await page.goto(`http://127.0.0.1:4177${path}`);
    const gallery = page.getByRole("figure", { name: galleryName });
    await expect(
      gallery.getByRole("img", { name: /Mobile AutoDash/ }),
    ).toBeVisible();
    await expect(
      gallery.getByRole("link", { name: "Open the MP4 directly" }),
    ).toBeVisible();
    await expect(
      gallery.getByRole("button", { name: "Next item" }),
    ).toBeHidden();
    await expect(gallery.locator("video")).toHaveCount(0);
    expect(requested).toEqual([]);
    await context.close();
  });

  test("should exclude fixture routes and markers from production", async ({
    request,
  }) => {
    expect((await request.get("/gallery-fixtures/images")).status()).toBe(404);
    const inspect = async (directory: string): Promise<void> => {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        const file = join(directory, entry.name);
        if (entry.isDirectory()) await inspect(file);
        else if (/\.(js|json|html|css)$/.test(file)) {
          expect(await readFile(file, "utf8"), file).not.toContain(
            "gallery-fixture-marker",
          );
        }
      }
    };
    await inspect("dist");
    await inspect("server");
  });
});
