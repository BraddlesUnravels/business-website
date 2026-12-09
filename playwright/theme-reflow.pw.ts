import { expect, test } from "./support/test";
import type { Locator } from "@playwright/test";
import { waitForScrollToSettle } from "./support/scroll";

const contrastRatio = (first: string, second: string) => {
  const luminance = (colour: string) => {
    const components = colour
      .match(/\d+(?:\.\d+)?/g)
      ?.slice(0, 3)
      .map(Number);
    if (!components || components.length !== 3)
      throw new Error(`Unexpected computed colour: ${colour}`);
    const linear = components.map((value) => {
      const channel = value / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const modalButtonColours = (button: Locator) =>
  button.evaluate((element) => {
    const parent = element.closest("header");
    if (!parent) throw new Error("Viewer button has no header");
    const style = getComputedStyle(element);
    return {
      border: style.borderTopColor,
      fill: style.backgroundColor,
      background: getComputedStyle(parent).backgroundColor,
      outline: style.outlineColor,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      opacity: style.opacity,
    };
  });

test("should distinguish enabled viewer buttons in normal, hover and focus states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects/autodash");
  const opener = page.getByRole("button", { name: /Enlarge image:/ }).first();
  const href = await opener
    .locator("xpath=ancestor::figure")
    .locator('a[aria-haspopup="dialog"]')
    .getAttribute("href");
  if (!href) throw new Error("Viewer has no image URL");
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(new URL(href, page.url()).href, async (route) => {
    await held;
    await route.continue();
  });

  try {
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    const actual = dialog.getByRole("button", { name: "Actual size" });
    const close = dialog.getByRole("button", { name: "Close image preview" });
    await expect(actual).toBeDisabled();
    await expect(dialog.getByRole("status")).toHaveText("Loading image…");
    expect((await modalButtonColours(actual)).opacity).toBe("0.5");
    release();
    await expect(actual).toBeEnabled();

    await page.mouse.move(0, 0);
    const normal = await modalButtonColours(actual);
    expect(
      contrastRatio(normal.border, normal.background),
    ).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(normal.border, normal.fill)).toBeGreaterThanOrEqual(3);

    await actual.hover();
    const hover = await modalButtonColours(actual);
    expect(
      contrastRatio(hover.border, hover.background),
    ).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(hover.border, hover.fill)).toBeGreaterThanOrEqual(3);

    await page.mouse.move(0, 0);
    await close.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(actual).toBeFocused();
    const focus = await modalButtonColours(actual);
    expect(focus.outlineStyle).toBe("solid");
    expect(parseFloat(focus.outlineWidth)).toBeGreaterThanOrEqual(2);
    expect(
      contrastRatio(focus.outline, focus.background),
    ).toBeGreaterThanOrEqual(3);
    await close.press("Enter");
    await expect(opener).toBeFocused();
  } finally {
    release();
  }
});

for (const height of [200, 250, 450]) {
  test(`should show the long image caption and keep the image usable at 320 by ${height} CSS pixels`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height });
    await page.goto("/projects/lease-balance-calculation");

    const opener = page.getByRole("button", {
      name: /Enlarge image: React lease-detail requests/,
    });
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    const caption = dialog.getByText(
      "The diagram maps the application calls visible in the reviewed source.",
      { exact: false },
    );
    const actual = dialog.getByRole("button", { name: "Actual size" });
    await expect(actual).toBeEnabled();
    const area = dialog.getByRole("region", { name: /Image area/ });
    const bounds = await area.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) throw new Error("Image area has no bounds");
    expect(bounds.width).toBeGreaterThanOrEqual(24);
    expect(bounds.height).toBeGreaterThanOrEqual(24);
    const clipping = await caption.evaluate((element) => {
      const footer = element.closest("footer");
      if (!footer) throw new Error("Image caption has no footer");
      const captionBounds = element.getBoundingClientRect();
      const footerBounds = footer.getBoundingClientRect();
      return {
        bottom: captionBounds.bottom,
        visibleBottom: footerBounds.bottom,
        scrollHeight: footer.scrollHeight,
        clientHeight: footer.clientHeight,
      };
    });
    expect(clipping.bottom).toBeLessThanOrEqual(clipping.visibleBottom);
    expect(clipping.scrollHeight).toBe(clipping.clientHeight);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    const close = dialog.getByRole("button", { name: "Close image preview" });
    await expect(close).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(actual).toBeFocused();
    await page.keyboard.press("Enter");
    const fit = dialog.getByRole("button", { name: "Fit" });
    await expect(fit).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect
      .poll(() => area.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);
    await page.keyboard.press("ArrowDown");
    await expect
      .poll(() => area.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await page.keyboard.press("Tab");
    await expect(fit).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(actual).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(opener).toBeFocused();
  });
}

test.describe("Constrained image caption", () => {
  test.use({ viewport: { width: 320, height: 200 }, hasTouch: true });

  test("should keep the image and caption reachable by keyboard across resize and reopen", async ({
    page,
    context,
  }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { bottom: 34 },
    });
    await page.goto("/projects/lease-balance-calculation");
    await page.evaluate(() =>
      document.documentElement.style.setProperty(
        "scroll-behavior",
        "auto",
        "important",
      ),
    );
    const opener = page.getByRole("button", {
      name: /Enlarge image: React lease-detail requests/,
    });
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    const actual = dialog.getByRole("button", { name: "Actual size" });
    const close = dialog.getByRole("button", { name: "Close image preview" });
    const area = dialog.getByRole("region", { name: /Image area/ });
    const footer = dialog.locator("footer");
    await expect(actual).toBeEnabled();
    await expect(footer).toHaveAttribute("tabindex", "0");
    await expect(footer).toHaveAttribute("aria-label", "Image caption");
    expect((await area.boundingBox())?.height).toBeGreaterThanOrEqual(24);
    await expect(close).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(footer).toBeFocused();
    await expect(footer).toHaveCSS("outline-style", "solid");
    const focusColours = await footer.evaluate((element) => {
      const style = getComputedStyle(element);
      return { outline: style.outlineColor, background: style.backgroundColor };
    });
    expect(
      contrastRatio(focusColours.outline, focusColours.background),
    ).toBeGreaterThanOrEqual(3);
    const pageScroll = await page.evaluate(() => window.scrollY);
    await page.keyboard.press("ArrowDown");
    await expect
      .poll(() => footer.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await page.keyboard.press("End");
    await expect
      .poll(() =>
        footer.evaluate((element) => {
          const caption = element.querySelector("p");
          if (!caption) throw new Error("Image caption is missing");
          const safeBottom = parseFloat(
            getComputedStyle(element).paddingBottom,
          );
          return (
            caption.getBoundingClientRect().bottom <=
            element.getBoundingClientRect().bottom - safeBottom + 1
          );
        }),
      )
      .toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);

    await page.setViewportSize({ width: 320, height: 250 });
    await expect(footer).toHaveAttribute("tabindex", "-1");
    await expect(footer).toBeFocused();
    await expect(footer).toHaveAttribute("aria-label", "Image caption");
    await page.keyboard.press("Tab");
    await expect(actual).toBeFocused();
    await expect(footer).not.toHaveAttribute("aria-label", "Image caption");
    await page.keyboard.press("Shift+Tab");
    await expect(area).toBeFocused();
    await page.setViewportSize({ width: 320, height: 200 });
    await expect(footer).toHaveAttribute("tabindex", "0");
    await page.keyboard.press("Tab");
    await expect(footer).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(actual).toBeEnabled();
    await expect(footer).toHaveAttribute("tabindex", "0");
    await expect
      .poll(() => footer.evaluate((element) => element.scrollTop))
      .toBe(0);
    await expect(close).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(area).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(footer).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(actual).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dialog.getByRole("button", { name: "Fit" })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(close).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(opener).toBeFocused();
  });

  test("should scroll the constrained caption and image by touch", async ({
    page,
    context,
  }) => {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", {
      insets: { bottom: 34 },
    });
    await page.goto("/projects/lease-balance-calculation");
    await page.evaluate(() =>
      document.documentElement.style.setProperty(
        "scroll-behavior",
        "auto",
        "important",
      ),
    );
    const opener = page.getByRole("button", {
      name: /Enlarge image: React lease-detail requests/,
    });
    await opener.tap();
    const dialog = page.getByRole("dialog");
    const actual = dialog.getByRole("button", { name: "Actual size" });
    const footer = dialog.locator("footer");
    const area = dialog.getByRole("region", { name: /Image area/ });
    await expect(actual).toBeEnabled();
    await expect(footer).toHaveAttribute("tabindex", "0");
    const imageBox = await area.boundingBox();
    const footerBox = await footer.boundingBox();
    if (!imageBox || !footerBox)
      throw new Error("Viewer regions have no bounds");
    expect(imageBox.height).toBeGreaterThanOrEqual(24);
    expect(
      await area.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
          ),
        );
      }),
    ).toBe(true);
    const pageScroll = await page.evaluate(() => window.scrollY);
    const x = footerBox.x + footerBox.width / 2;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y: footerBox.y + 50 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: footerBox.y + 5 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => footer.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        footer.evaluate((element) => {
          const caption = element.querySelector("p");
          if (!caption) throw new Error("Image caption is missing");
          const safeBottom = parseFloat(
            getComputedStyle(element).paddingBottom,
          );
          return (
            caption.getBoundingClientRect().bottom <=
            element.getBoundingClientRect().bottom - safeBottom + 1
          );
        }),
      )
      .toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
    await waitForScrollToSettle(footer);
    await actual.tap();
    const fit = dialog.getByRole("button", { name: "Fit" });
    await expect(fit).toBeVisible();
    const y = imageBox.y + imageBox.height / 2;
    const startX = imageBox.x + imageBox.width * 0.8;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: startX, y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: startX - 100, y }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => area.evaluate((element) => element.scrollLeft))
      .toBeGreaterThan(0);
    await waitForScrollToSettle(area);
    const imageX = imageBox.x + imageBox.width / 2;
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: imageX, y: imageBox.y + imageBox.height - 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: imageX, y: imageBox.y + 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => area.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await waitForScrollToSettle(area);
    await fit.tap();
    await dialog.getByRole("button", { name: "Close image preview" }).tap();
    await expect(opener).toBeFocused();
  });
});

for (const width of [320, 390]) {
  for (const [height, bottomInset] of [
    [200, 0],
    [250, 0],
    [250, 34],
  ]) {
    test.describe(`Short touch viewer at ${width} by ${height}px with ${bottomInset}px safe area`, () => {
      test.use({ viewport: { width, height }, hasTouch: true });

      test("should expose the caption and keep the image and controls touchable", async ({
        page,
        context,
      }) => {
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setSafeAreaInsetsOverride", {
          insets: { bottom: bottomInset },
        });
        await page.goto("/projects/lease-balance-calculation");
        const opener = page.getByRole("button", {
          name: /Enlarge image: React lease-detail requests/,
        });
        await opener.tap();
        const dialog = page.getByRole("dialog");
        const actual = dialog.getByRole("button", { name: "Actual size" });
        await expect(actual).toBeEnabled();
        const caption = dialog.getByText(
          "The diagram maps the application calls visible in the reviewed source.",
          { exact: false },
        );
        const footer = dialog.locator("footer");
        const captionBox = await caption.boundingBox();
        const footerBox = await footer.boundingBox();
        if (!captionBox || !footerBox)
          throw new Error("Caption or footer has no bounds");
        expect(captionBox.y + captionBox.height).toBeLessThanOrEqual(
          footerBox.y + footerBox.height,
        );
        expect(await footer.evaluate((element) => element.scrollHeight)).toBe(
          await footer.evaluate((element) => element.clientHeight),
        );

        const area = dialog.getByRole("region", { name: /Image area/ });
        const box = await area.boundingBox();
        if (!box) throw new Error("Image area has no bounds");
        expect(box.height).toBeGreaterThanOrEqual(24);
        expect(
          await area.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            return element.contains(
              document.elementFromPoint(
                rect.x + rect.width / 2,
                rect.y + rect.height / 2,
              ),
            );
          }),
        ).toBe(true);

        await actual.tap();
        const fit = dialog.getByRole("button", { name: "Fit" });
        await expect(fit).toBeVisible();
        const y = box.y + box.height / 2;
        const startX = box.x + box.width * 0.8;
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: startX, y }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: startX - 100, y }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await expect
          .poll(() => area.evaluate((element) => element.scrollLeft))
          .toBeGreaterThan(0);
        await waitForScrollToSettle(area);
        const x = box.x + box.width / 2;
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x, y: box.y + box.height - 2 }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x, y: box.y + 2 }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await expect
          .poll(() => area.evaluate((element) => element.scrollTop))
          .toBeGreaterThan(0);
        await waitForScrollToSettle(area);
        await fit.tap();
        await expect(actual).toHaveAttribute("aria-pressed", "false");
        await dialog.getByRole("button", { name: "Close image preview" }).tap();
        await expect(opener).toBeFocused();
      });
    });
  }
}
