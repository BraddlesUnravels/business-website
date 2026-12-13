import { expect, test } from "./support/test";

test("the shared background covers and scrolls with the document", async ({
  page,
}) => {
  await page.goto("/");

  const background = page.locator("#background");
  await expect(background).toHaveAttribute("aria-hidden", "true");
  const initial = await background.evaluate((element) => {
    const root = document.querySelector("#root-container")!;
    const style = getComputedStyle(element);
    return {
      position: style.position,
      image: style.backgroundImage,
      colour: style.backgroundColor,
      rootColour: getComputedStyle(root).backgroundColor,
      height: element.getBoundingClientRect().height,
      rootHeight: root.getBoundingClientRect().height,
      zIndex: style.zIndex,
      pointerEvents: style.pointerEvents,
    };
  });
  expect(initial.position).toBe("absolute");
  expect(initial.image).toContain(
    "radial-gradient(at 92% 0px, rgb(36, 45, 75) 0px, rgba(0, 0, 0, 0) 700px)",
  );
  expect(initial.colour).toBe("rgb(12, 16, 27)");
  expect(initial.rootColour).toBe("rgba(0, 0, 0, 0)");
  expect(initial.height).toBe(initial.rootHeight);
  expect(initial.zIndex).toBe("-10");
  expect(initial.pointerEvents).toBe("none");

  for (const fraction of [0, 0.5, 1]) {
    const observation = await page.evaluate((fraction) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      window.scrollTo({ top: max * fraction, behavior: "instant" });
      const background = document.querySelector("#background")!;
      const bounds = background.getBoundingClientRect();
      return {
        scroll: scrollY,
        top: bounds.top,
        bottom: bounds.bottom,
        height: innerHeight,
      };
    }, fraction);
    expect(Math.abs(observation.top + observation.scroll)).toBeLessThan(1);
    expect(observation.bottom).toBeGreaterThanOrEqual(observation.height - 1);
  }
});

test("project pages use the shared background without a second glow", async ({
  page,
}) => {
  await page.goto("/projects/autodash");
  await expect(page.locator("#background")).toHaveCount(1);
  await expect(page.locator("main > div[aria-hidden=true]")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /AutoDash/ })).toBeVisible();
});

test("keyboard focus remains visible on a shared project link", async ({
  page,
}) => {
  await page.goto("/");
  const card = page.locator(".project-card").first();
  await card.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(card).toBeFocused();
  await expect
    .poll(() =>
      card.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          colour: style.outlineColor,
          style: style.outlineStyle,
          width: style.outlineWidth,
        };
      }),
    )
    .toEqual({
      colour: "rgb(120, 207, 255)",
      style: "solid",
      width: "2px",
    });
});

test("theme tokens control the background, navigation and card colours", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const background = page.locator("#background");
  const button = page.locator("#mobile-navigation button");
  const menu = page.locator("#mobile-navigation-links");
  const heading = page.locator("#header-intro").getByText("Bradley Laskey", {
    exact: false,
  });
  const card = page.locator(".feature-card").first();

  await button.click();
  await page.mouse.move(0, 0);
  await expect(button).toHaveCSS("border-color", "rgb(81, 101, 122)");
  await expect(menu).toHaveCSS("background-color", "rgb(23, 29, 41)");
  await expect(heading).toHaveCSS("color", "rgb(255, 228, 138)");

  await page.evaluate(() => {
    const style = document.documentElement.style;
    style.setProperty("--color-canvas-glow", "rgb(1, 2, 3)");
    style.setProperty("--color-line", "rgb(4, 5, 6)");
    style.setProperty("--color-line-action", "rgb(4, 5, 6)");
    style.setProperty("--color-surface", "rgb(7, 8, 9)");
    style.setProperty("--color-brand", "rgb(10, 11, 12)");
    style.setProperty("--color-surface-feature-start", "rgb(13, 14, 15)");
  });

  await expect(background).toHaveCSS(
    "background-image",
    /radial-gradient\(at 92% 0px, rgb\(1, 2, 3\)/,
  );
  await expect(button).toHaveCSS("border-color", "rgb(4, 5, 6)");
  await expect(menu).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(heading).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(card).toHaveCSS("background-image", /rgb\(13, 14, 15\)/);
});
