import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";
import { waitForScrollToSettle } from "./support/scroll";

const leadVideo = "header video";

const scrollToBottom = (page: Page) =>
  page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight }),
  );

const waitForPageScrollToSettle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let previous = window.scrollY;
        let stableFrames = 0;
        const check = () => {
          stableFrames = window.scrollY === previous ? stableFrames + 1 : 0;
          previous = window.scrollY;
          if (stableFrames >= 6) resolve();
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      }),
  );

test.describe("Project media smoke checks", () => {
  test("should play the project video muted at 2x and pause it offscreen", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");
    const video = page.locator(leadVideo);
    await video.scrollIntoViewIfNeeded();

    await expect
      .poll(
        () =>
          video.evaluate((element: HTMLVideoElement) => ({
            paused: element.paused,
            hasProgressed: element.currentTime > 0,
            muted: element.muted,
            playbackRate: element.playbackRate,
            defaultPlaybackRate: element.defaultPlaybackRate,
          })),
        { timeout: 10_000 },
      )
      .toEqual({
        paused: false,
        hasProgressed: true,
        muted: true,
        playbackRate: 2,
        defaultPlaybackRate: 2,
      });

    await scrollToBottom(page);

    await expect
      .poll(() => video.evaluate((element: HTMLVideoElement) => element.paused))
      .toBe(true);
  });

  test("should keep the video, poster and caption usable on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/autodash");
    const video = page.locator(leadVideo);
    await video.scrollIntoViewIfNeeded();

    await expect(video).toHaveAttribute("poster", /.+/);
    await expect
      .poll(() =>
        video.evaluate((element) => {
          const bounds = element.getBoundingClientRect();
          return {
            hasWidth: bounds.width > 0,
            insideLeft: bounds.left >= 0,
            insideRight: bounds.right <= 390,
          };
        }),
      )
      .toEqual({ hasWidth: true, insideLeft: true, insideRight: true });

    const caption = video
      .locator("xpath=ancestor::figure")
      .locator("figcaption");
    await expect(caption).toBeVisible();
    await expect(caption).toContainText("Compare lease balances");
  });

  test("should show a direct link when the video cannot load", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");
    const video = page.locator(leadVideo);
    await video.scrollIntoViewIfNeeded();
    const status = video
      .locator("xpath=ancestor::figure")
      .locator('[role="status"]');

    await expect(status).toHaveCount(0);

    const source = await video.getAttribute("src");
    expect(source).toBeTruthy();

    await video.dispatchEvent("error", { bubbles: false, cancelable: false });

    await expect(status).toBeVisible();
    await expect(status).toContainText("This video could not be loaded");
    await expect(status.locator("a")).toHaveAttribute("href", source!);
  });
});

test.describe("Image viewer", () => {
  test.use({ viewport: { width: 320, height: 844 } });

  test("should operate and scroll an actual-size image by keyboard", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");
    const opener = page.getByRole("button", { name: /Enlarge image:/ }).first();
    await opener.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    const actual = dialog.getByRole("button", { name: "Actual size" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      "The customer portal AutoDash replaced, while the business continued using LeaseCore internally.",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    await expect(actual).toBeEnabled();
    await actual.focus();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("button", { name: "Fit" })).toBeVisible();

    const area = dialog.getByRole("region", { name: /Image area/ });
    const dimensions = await area.evaluate((element) => ({
      width: element.clientWidth,
      scrollWidth: element.scrollWidth,
    }));
    expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.width);
    await area.focus();
    await waitForPageScrollToSettle(page);
    const pageScroll = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => area.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
    await dialog.getByRole("button", { name: "Fit" }).press("Enter");
    await expect(actual).toHaveAttribute("aria-pressed", "false");
    await dialog
      .getByRole("button", { name: "Close image preview" })
      .press("Enter");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("should show loading and retry a failed image without enabling size controls", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");
    const opener = page.getByRole("button", { name: /Enlarge image:/ }).first();
    const figure = opener.locator("xpath=ancestor::figure");
    const href = await figure
      .locator('a[aria-haspopup="dialog"]')
      .getAttribute("href");
    expect(href).toBeTruthy();
    const fullImage = new URL(href!, page.url()).href;
    let release!: () => void;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    let requests = 0;
    await page.route(fullImage, async (route) => {
      requests += 1;
      if (requests === 1) {
        await held;
        await route.abort("failed");
      } else {
        await route.continue();
      }
    });

    try {
      await opener.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      const actual = dialog.getByRole("button", { name: "Actual size" });
      await expect(dialog.getByRole("status")).toHaveText("Loading image…");
      await expect(actual).toBeDisabled();
      release();
      await expect(dialog.getByRole("alert")).toHaveText(
        "This image could not be loaded.",
      );
      await expect(actual).toBeDisabled();
      await dialog.getByRole("button", { name: "Try again" }).press("Enter");
      await expect(actual).toBeEnabled();
      expect(requests).toBeGreaterThanOrEqual(2);
      await dialog
        .getByRole("button", { name: "Close image preview" })
        .press("Enter");
      await expect(opener).toBeFocused();
    } finally {
      release();
    }
  });
});

test.describe("Touch image viewer", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("should tap controls and scroll the enlarged image without scrolling the page", async ({
    page,
  }) => {
    await page.goto("/projects/autodash");
    const opener = page.getByRole("button", { name: /Enlarge image:/ }).first();
    await opener.tap();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(
      "The customer portal AutoDash replaced, while the business continued using LeaseCore internally.",
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    const actual = dialog.getByRole("button", { name: "Actual size" });
    await expect(actual).toBeEnabled();
    await actual.tap();
    const fit = dialog.getByRole("button", { name: "Fit" });
    await expect(fit).toBeVisible();
    const area = dialog.getByRole("region", { name: /Image area/ });
    const bounds = await area.boundingBox();
    expect(bounds).not.toBeNull();
    await waitForPageScrollToSettle(page);
    const pageScroll = await page.evaluate(() => window.scrollY);
    const session = await page.context().newCDPSession(page);
    const y = bounds!.y + bounds!.height / 2;
    const start = bounds!.x + bounds!.width * 0.8;
    const end = bounds!.x + bounds!.width * 0.2;
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: start, y }],
    });
    for (let step = 1; step <= 8; step++) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: start + ((end - start) * step) / 8, y }],
      });
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => area.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
    await waitForScrollToSettle(area);
    await fit.tap();
    await expect(actual).toHaveAttribute("aria-pressed", "false");
    await dialog.getByRole("button", { name: "Close image preview" }).tap();
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await session.detach();
  });
});
