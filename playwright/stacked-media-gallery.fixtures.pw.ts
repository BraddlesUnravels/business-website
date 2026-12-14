import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4179" });
const gallery = (page: Page) =>
  page.getByRole("figure", { name: "Gallery fixture (Mobile)", exact: true });
const select = async (figure: Locator, number: number) => {
  const indicator = figure.getByRole("button", {
    name: new RegExp(`^Show item ${number} of \\d+:`),
  });
  await indicator.click();
  await expect(indicator).toHaveAttribute("aria-current", "true");
};
const skipUnsupportedPlayback = () => {
  test.skip(
    process.platform === "linux" && test.info().project.name === "webkit",
    "Playwright WebKit on Linux cannot decode H.264",
  );
};

test.describe("Stacked gallery fixtures", () => {
  test("should navigate by Tab and Enter with hidden items excluded", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/images");
    const figure = gallery(page);
    await figure
      .getByRole("link", { name: "Enlarge image: Synthetic screen 1" })
      .focus();
    await page.keyboard.press("Tab");
    const preview = figure.getByRole("button", {
      name: "Show item 2 of 3, image: Screen 2",
      exact: true,
    });
    await expect(preview).toBeFocused();
    await preview.press("Enter");
    await expect(figure.getByRole("group")).toBeFocused();
    await expect(figure.getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 2, item 2 of 3",
    );
    await expect(
      figure.getByRole("button", {
        name: "Show item 1 of 3, image: Screen 1",
        exact: true,
      }),
    ).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await expect(
      figure.getByRole("button", {
        name: "Show item 1 of 3, image: Screen 1",
        exact: true,
      }),
    ).toBeFocused();
  });

  test("should support tapping a narrow preview and no-script sequential media", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      hasTouch: true,
      viewport: { width: 375, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4179/gallery-fixtures/images");
    const preview = gallery(page).getByRole("button", {
      name: "Show item 2 of 3, image: Screen 2",
      exact: true,
    });
    const box = (await preview.boundingBox())!;
    await preview.tap({ position: { x: box.width - 22, y: box.height / 2 } });
    await expect(
      gallery(page).getByText("2 / 3", { exact: true }),
    ).toBeVisible();
    await context.close();

    const noScript = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 375, height: 800 },
    });
    const sequential = await noScript.newPage();
    const requests: string[] = [];
    sequential.on("request", (request) => {
      if (request.url().includes(".mp4")) requests.push(request.url());
    });
    await sequential.goto("http://127.0.0.1:4179/gallery-fixtures/videos");
    await expect(
      gallery(sequential).getByRole("link", { name: "Open the MP4 directly" }),
    ).toHaveCount(2);
    await expect(
      gallery(sequential).getByRole("img", { name: "Synthetic screen 1" }),
    ).toBeVisible();
    await expect(
      gallery(sequential).getByRole("button", { name: "Next item" }),
    ).toBeHidden();
    expect(requests).toEqual([]);
    await sequential.goto("http://127.0.0.1:4179/gallery-fixtures/video-first");
    await expect(
      gallery(sequential)
        .getByRole("link", { name: "Open the MP4 directly" })
        .first(),
    ).toBeVisible();
    await expect(
      gallery(sequential).locator("[data-gallery-stage]"),
    ).toBeHidden();
    await expect(gallery(sequential).locator("video")).toHaveCount(1);
    await expect(gallery(sequential).locator("video")).toBeHidden();
    expect(
      await gallery(sequential).locator("video").getAttribute("preload"),
    ).toBe("none");
    await expect(gallery(sequential).locator("video")).not.toHaveAttribute(
      "src",
    );
    expect(requests).toEqual([]);
    await noScript.close();
  });

  test("should select previews, indicators and finite navigation with stable focus", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/images");
    const figure = gallery(page);
    const title = await figure.locator("h3").textContent();
    await expect(figure.locator('[aria-live="polite"]')).toBeEmpty();
    await figure.scrollIntoViewIfNeeded();
    const scroll = await page.evaluate(() => scrollY);
    await figure
      .getByRole("button", {
        name: "Show item 2 of 3, image: Screen 2",
        exact: true,
      })
      .click();
    await expect(figure.getByRole("group")).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(scroll);
    await expect(figure.getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 2, item 2 of 3",
    );
    await expect(figure.locator("figcaption")).toContainText(
      "Screen 2 caption.",
    );
    await expect(figure.locator('[aria-live="polite"]')).toHaveText(
      "Item 2 of 3, image: Screen 2",
    );
    expect(await figure.locator("h3").textContent()).toBe(title);
    await select(figure, 3);
    const next = figure.getByRole("button", { name: "Next item", exact: true });
    await expect(next).toHaveAttribute("aria-disabled", "true");
    await next.focus();
    await next.press("ArrowRight");
    await expect(next).toBeFocused();
    await expect(figure.getByText("3 / 3", { exact: true })).toBeVisible();
    await next.press("ArrowLeft");
    await expect(figure.getByText("2 / 3", { exact: true })).toBeVisible();
    await expect(next).toBeFocused();
    await select(figure, 1);
    await expect(
      figure.getByRole("button", { name: "Previous item", exact: true }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  test("should retain 44-pixel navigation and selector targets at gallery boundaries", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/images");
    const figure = gallery(page);
    const navigation = figure.getByRole("navigation", {
      name: "Gallery fixture items",
    });
    const controls = navigation.getByRole("button");
    await expect(controls).toHaveCount(5);
    for (const control of await controls.all()) {
      const bounds = await control.boundingBox();
      expect(bounds).not.toBeNull();
      if (!bounds) throw new Error("Gallery control has no bounds");
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
    await expect(
      navigation.getByRole("button", { name: "Previous item" }),
    ).toHaveAttribute("aria-disabled", "true");
    await select(figure, 3);
    await expect(
      navigation.getByRole("button", { name: "Next item" }),
    ).toHaveAttribute("aria-disabled", "true");
  });

  test("should centre three portraits with scaled overlapping neighbours", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto("/gallery-fixtures/images");
    const figure = gallery(page);
    await select(figure, 2);
    const stage = (await figure.locator("[data-gallery-stage]").boundingBox())!;
    const active = (await figure.getByRole("group").boundingBox())!;
    expect(active.height).toBeLessThanOrEqual(512);
    expect(active.height).toBeCloseTo(stage.height, 1);
    expect(active.x + active.width / 2).toBeCloseTo(
      stage.x + stage.width / 2,
      1,
    );
    const previews = figure.locator("button[data-preview]:visible");
    await expect(previews).toHaveCount(2);
    for (const preview of await previews.all()) {
      const box = (await preview.boundingBox())!;
      expect(box.height / active.height).toBeCloseTo(0.9, 2);
      expect(box.width / active.width).toBeCloseTo(0.9, 2);
      const overlap =
        Math.min(box.x + box.width, active.x + active.width) -
        Math.max(box.x, active.x);
      expect(overlap).toBeCloseTo(Math.min(box.width, active.width) * 0.35, 0);
      const side = await preview.getAttribute("data-side");
      expect(side === "left" ? box.x < active.x : box.x > active.x).toBe(true);
    }
  });

  for (const { height, fontSize, visible } of [
    { height: 500, fontSize: 16, visible: false },
    { height: 900, fontSize: 16, visible: true },
    { height: 900, fontSize: 12, visible: false },
  ]) {
    test(`should keep long-portrait peeks usable or consistently hidden at ${height}px height and ${fontSize}px root font`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1200, height });
      await page.goto("/gallery-fixtures/extreme");
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = `${size}px`;
      }, fontSize);
      const figure = gallery(page);
      for (const index of [1, 2]) {
        await select(figure, index);
        const previews = figure.locator("button[data-preview]:visible");
        await expect(previews).toHaveCount(visible ? 1 : 0);
        if (visible) {
          const active = (await figure.getByRole("group").boundingBox())!;
          const preview = previews.first();
          const box = (await preview.boundingBox())!;
          const side = await preview.getAttribute("data-side");
          const peek =
            side === "left"
              ? Math.min(box.x + box.width, active.x) - box.x
              : box.x + box.width - Math.max(box.x, active.x + active.width);
          expect(peek).toBeGreaterThanOrEqual(43.99);
        }
      }
    });
  }

  for (const width of [320, 375, 640, 900, 1200]) {
    test(`should fit mixed media and expose usable peeks at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/gallery-fixtures/five");
      const figure = gallery(page);
      const stage = figure.locator("[data-gallery-stage]");
      const height = (await stage.boundingBox())!.height;
      for (let index = 1; index <= 5; index++) {
        await select(figure, index);
        await expect(
          figure.getByText(`${index} / 5`, { exact: true }),
        ).toBeVisible();
        expect((await stage.boundingBox())!.height).toBeCloseTo(height, 1);
        const active = figure.getByRole("group");
        const activeBox = (await active.boundingBox())!;
        const stageBox = (await stage.boundingBox())!;
        expect(activeBox.x).toBeGreaterThanOrEqual(stageBox.x);
        expect(activeBox.x + activeBox.width).toBeLessThanOrEqual(
          stageBox.x + stageBox.width + 0.1,
        );
        expect(
          Math.abs(
            activeBox.x + activeBox.width / 2 - stageBox.x - stageBox.width / 2,
          ),
        ).toBeLessThan(1);
        const visiblePreviews = figure.locator("button[data-preview]:visible");
        expect(await visiblePreviews.count()).toBeLessThanOrEqual(2);
        for (const preview of await visiblePreviews.all()) {
          const box = (await preview.boundingBox())!;
          const side = await preview.getAttribute("data-side");
          const exposed =
            side === "left"
              ? Math.min(box.x + box.width, activeBox.x) - box.x
              : box.x +
                box.width -
                Math.max(box.x, activeBox.x + activeBox.width);
          expect(exposed).toBeGreaterThanOrEqual(43.8);
          const x = side === "left" ? box.x + 10 : box.x + box.width - 10;
          expect(
            await preview.evaluate(
              (element, point) =>
                element.contains(document.elementFromPoint(point.x, point.y)),
              { x, y: box.y + box.height / 2 },
            ),
          ).toBe(true);
        }
        for (const control of await figure.locator("nav button").all()) {
          const box = (await control.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        const media = active.locator("img:visible, video:visible");
        await expect(media).toHaveCSS("object-fit", "contain");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      }
    });
  }

  test("should keep gallery preview focus visible at each target width", async ({
    page,
  }) => {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/gallery-fixtures/images");
      const figure = gallery(page);
      await select(figure, 2);
      await page.keyboard.press("Tab");
      const previews = figure.locator("button[data-preview]:visible");
      await expect(previews).toHaveCount(2);
      for (const preview of await previews.all()) {
        await preview.focus();
        await expect(preview).toBeFocused();
        const bounds = await preview.boundingBox();
        if (!bounds) throw new Error("Missing gallery preview bounds");
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);

        const side = await preview.getAttribute("data-side");
        const x =
          side === "left"
            ? Math.floor(bounds.x)
            : Math.ceil(bounds.x + bounds.width) - 1;
        await preview.evaluate((element: HTMLElement) => element.blur());
        const unfocused = await page.screenshot({ animations: "disabled" });
        await preview.focus();
        await expect(preview).toHaveCSS("outline-width", "2px");
        const focused = await page.screenshot({ animations: "disabled" });
        const visiblePixels = await page.evaluate(
          async ({ before, after, x, top, bottom, side }) => {
            const decode = async (base64: string) => {
              const bytes = Uint8Array.from(atob(base64), (char) =>
                char.charCodeAt(0),
              );
              return createImageBitmap(
                new Blob([bytes], { type: "image/png" }),
              );
            };
            const [unfocusedImage, focusedImage] = await Promise.all([
              decode(before),
              decode(after),
            ]);
            const canvas = document.createElement("canvas");
            canvas.width = focusedImage.width;
            canvas.height = focusedImage.height;
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas unavailable");
            context.drawImage(unfocusedImage, 0, 0);
            const oldPixels = context.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(focusedImage, 0, 0);
            const newPixels = context.getImageData(
              0,
              0,
              canvas.width,
              canvas.height,
            ).data;
            const scale = canvas.width / innerWidth;
            let maxCount = 0;
            for (let offset = 0; offset < 3; offset++) {
              const column = Math.floor(
                (x + (side === "left" ? offset : -offset)) * scale,
              );
              let count = 0;
              for (
                let y = Math.max(0, Math.ceil(top * scale));
                y < Math.min(canvas.height, Math.floor(bottom * scale));
                y++
              ) {
                const index = (y * canvas.width + column) * 4;
                if (
                  Math.abs(newPixels[index]! - 181) < 10 &&
                  Math.abs(newPixels[index + 1]! - 231) < 10 &&
                  Math.abs(newPixels[index + 2]! - 255) < 10 &&
                  (Math.abs(newPixels[index]! - oldPixels[index]!) > 10 ||
                    Math.abs(newPixels[index + 1]! - oldPixels[index + 1]!) >
                      10 ||
                    Math.abs(newPixels[index + 2]! - oldPixels[index + 2]!) >
                      10)
                ) {
                  count++;
                }
              }
              maxCount = Math.max(maxCount, count);
            }
            unfocusedImage.close();
            focusedImage.close();
            return maxCount;
          },
          {
            before: unfocused.toString("base64"),
            after: focused.toString("base64"),
            x,
            side,
            top: bounds.y + 20,
            bottom: bounds.y + bounds.height - 20,
          },
        );
        expect(visiblePixels, `${width}px ${side} preview`).toBeGreaterThan(10);
      }
    }
  });

  test("should use existing presentations for empty and single galleries", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/empty");
    await expect(page.locator("figure")).toHaveCount(0);
    await page.goto("/gallery-fixtures/single-image");
    await expect(page.locator("figure")).toHaveCount(1);
    await expect(
      page.getByRole("img", { name: "Synthetic screen 1" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Next item" })).toHaveCount(
      0,
    );
    await page.goto("/gallery-fixtures/single-video");
    const video = page.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("controls", "");
    await expect(video).not.toHaveAttribute("autoplay");
    await expect(video).not.toHaveAttribute("loop");
    await page.goto("/gallery-fixtures/two");
    await expect(
      gallery(page).getByText("1 / 2", { exact: true }),
    ).toBeVisible();
    await page.goto("/gallery-fixtures/recordings");
    await expect(gallery(page).locator("video")).toHaveCount(1);
    await expect(
      gallery(page).locator("button[data-preview]:visible"),
    ).toHaveCount(1);
    await expect(gallery(page).locator("video")).not.toHaveAttribute(
      "autoplay",
    );
    await expect(gallery(page).locator("video")).not.toHaveAttribute("loop");
    await select(gallery(page), 2);
    await expect(gallery(page).locator("video")).toHaveCount(1);
    expect(
      await gallery(page)
        .locator("video")
        .evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
  });

  test("should keep a broken image in a neutral fitted frame", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/missing-image");
    const figure = gallery(page);
    const stage = figure.locator("[data-gallery-stage]");
    const height = (await stage.boundingBox())!.height;
    await expect(
      figure
        .getByRole("group")
        .getByRole("img", { name: "Synthetic screen 1" }),
    ).toHaveText("Screen 1");
    await select(figure, 2);
    await expect(figure.getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 2, item 2 of 2",
    );
    expect((await stage.boundingBox())!.height).toBeCloseTo(height, 1);
  });

  test("should retain paused positions and release the leaving player", async ({
    page,
  }) => {
    skipUnsupportedPlayback();
    await page.goto("/gallery-fixtures/videos");
    const figure = gallery(page);
    await select(figure, 2);
    const video = figure.locator("video");
    await expect(video).not.toHaveAttribute("autoplay");
    await expect(video).not.toHaveAttribute("loop");
    await expect(video).not.toHaveAttribute("muted");
    const old = (await video.elementHandle())!;
    await video.evaluate((element: HTMLVideoElement) => element.play());
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(2);
    const time = await video.evaluate(
      (element: HTMLVideoElement) => element.currentTime,
    );
    await select(figure, 1);
    await expect(figure.locator("video")).toHaveCount(0);
    expect(
      await old.evaluate(
        (element: HTMLVideoElement) =>
          element.paused &&
          !element.isConnected &&
          !element.hasAttribute("src"),
      ),
    ).toBe(true);
    await select(figure, 2);
    await expect
      .poll(() =>
        figure
          .locator("video")
          .evaluate(
            (element: HTMLVideoElement, saved) =>
              Math.abs(element.currentTime - saved),
            time,
          ),
      )
      .toBeLessThan(1);
    expect(
      await figure
        .locator("video")
        .evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
    await page.reload();
    await select(gallery(page), 2);
    expect(
      await gallery(page)
        .locator("video")
        .evaluate((element: HTMLVideoElement) => element.currentTime),
    ).toBe(0);
    expect(
      await page.evaluate(() => ({
        local: localStorage.length,
        session: sessionStorage.length,
      })),
    ).toEqual({ local: 0, session: 0 });
  });

  test("should not request untouched recordings or the initial recording", async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes(".mp4")) requests.push(request.url());
    });
    await page.goto("/gallery-fixtures/video-first");
    await expect(gallery(page).locator("video")).toHaveAttribute(
      "preload",
      "none",
    );
    await expect(gallery(page).locator("video")).not.toHaveAttribute("src");
    await select(gallery(page), 2);
    await expect(
      gallery(page).getByText("2 / 3", { exact: true }),
    ).toBeVisible();
    expect(requests).toEqual([]);
    await page.goto("/gallery-fixtures/videos");
    await select(gallery(page), 2);
    await expect(gallery(page).locator("video")).toHaveAttribute(
      "preload",
      "metadata",
    );
    expect(requests.some((url) => url.includes("recording=2"))).toBe(false);
    await page.goto("/gallery-fixtures/video-first");
    await gallery(page)
      .getByRole("button", { name: "Play Recording 1", exact: true })
      .click();
    await expect(gallery(page).locator("video")).toHaveAttribute(
      "src",
      /recording=1/,
    );
    await expect
      .poll(() => requests.some((url) => url.includes("recording=1")))
      .toBe(true);
  });

  test("should play the initial recording only after explicit activation", async ({
    page,
  }) => {
    skipUnsupportedPlayback();
    await page.goto("/gallery-fixtures/video-first");
    const figure = gallery(page);
    const video = figure.locator("video");
    await expect(video).not.toHaveAttribute("src");
    await expect(video).not.toHaveAttribute("controls");
    await figure
      .getByRole("button", { name: "Play Recording 1", exact: true })
      .press("Enter");
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(0);
    await expect(video).toHaveAttribute("controls", "");
    await expect(
      figure.getByRole("button", { name: "Play Recording 1", exact: true }),
    ).toHaveCount(0);
    await select(figure, 2);
    await select(figure, 1);
    expect(
      await figure
        .locator("video")
        .evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
  });

  test("should tolerate rapid recording switches without extra players or stale errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/gallery-fixtures/videos");
    for (let index = 0; index < 10; index++) {
      await select(gallery(page), (index % 3) + 1);
      expect(await gallery(page).locator("video").count()).toBeLessThanOrEqual(
        1,
      );
    }
    expect(errors).toEqual([]);
  });

  test("should show a stable retryable video error and keep navigation usable", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/missing-video");
    const figure = gallery(page);
    const height = (await figure.locator("[data-gallery-stage]").boundingBox())!
      .height;
    await select(figure, 2);
    await expect(figure.getByRole("status")).toHaveText(
      "This video could not be loaded.",
    );
    await expect(
      figure
        .getByRole("link", { name: "Open the MP4 directly", exact: true })
        .first(),
    ).toBeVisible();
    await figure.getByRole("button", { name: "Try again" }).click();
    await expect(figure.getByRole("status")).toBeVisible();
    expect(
      (await figure.locator("[data-gallery-stage]").boundingBox())!.height,
    ).toBeCloseTo(height, 1);
    await select(figure, 3);
    await expect(figure.getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 3, item 3 of 3",
    );
  });

  test("should keep video play and retry controls usable at each target width", async ({
    page,
  }) => {
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/gallery-fixtures/video-first");
      const play = gallery(page).getByRole("button", {
        name: "Play Recording 1",
        exact: true,
      });
      await play.focus();
      await expect(play).toHaveCSS("outline-style", "solid");
      await expect(play).toHaveCSS("outline-width", "2px");
      const playBounds = await play.boundingBox();
      if (!playBounds) throw new Error("Missing video play bounds");
      expect(playBounds.width).toBeGreaterThanOrEqual(24);
      expect(playBounds.height).toBeGreaterThanOrEqual(44);
      expect(playBounds.x).toBeGreaterThanOrEqual(0);
      expect(playBounds.x + playBounds.width).toBeLessThanOrEqual(width);

      await page.goto("/gallery-fixtures/missing-video");
      const figure = gallery(page);
      await select(figure, 2);
      const retry = figure.getByRole("button", { name: "Try again" });
      await expect(retry).toBeVisible();
      await page.keyboard.press("Tab");
      await retry.focus();
      await expect(retry).toHaveCSS("outline-style", "solid");
      await expect(retry).toHaveCSS("outline-width", "2px");
      const retryBounds = await retry.boundingBox();
      if (!retryBounds) throw new Error("Missing video retry bounds");
      expect(retryBounds.width).toBeGreaterThanOrEqual(24);
      expect(retryBounds.height).toBeGreaterThanOrEqual(44);
      expect(retryBounds.x).toBeGreaterThanOrEqual(0);
      expect(retryBounds.x + retryBounds.width).toBeLessThanOrEqual(width);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
  });

  test("should replace a broken poster without treating it as a video error", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/missing-poster");
    const figure = gallery(page);
    const preview = figure.getByRole("button", {
      name: "Show item 2 of 3, video: Recording 1",
      exact: true,
    });
    await expect(preview).toContainText("Recording 1");
    await expect(figure.getByRole("status")).toHaveCount(0);
    await preview.click();
    await expect(figure.locator("video")).toBeVisible();
    await expect(figure.getByRole("status")).toHaveCount(0);
  });

  test("should keep the same identity across data changes and release removed recordings", async ({
    page,
  }) => {
    skipUnsupportedPlayback();
    await page.goto("/gallery-fixtures/data");
    await select(gallery(page), 3);
    await page.getByRole("button", { name: "Reverse items" }).click();
    await expect(gallery(page).getByRole("group")).toHaveAttribute(
      "aria-label",
      "Recording 2, item 1 of 3",
    );
    await select(gallery(page), 2);
    const video = gallery(page).locator("video");
    const old = (await video.elementHandle())!;
    await video.evaluate((element: HTMLVideoElement) => element.play());
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(1);
    await page.getByRole("button", { name: "Remove recording 1" }).click();
    await expect(gallery(page).getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 1, item 2 of 2",
    );
    expect(
      await old.evaluate(
        (element: HTMLVideoElement) => element.paused && !element.isConnected,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Restore original items" }).click();
    await expect(gallery(page).getByRole("group")).toHaveAttribute(
      "aria-label",
      "Screen 1, item 1 of 3",
    );
    await select(gallery(page), 2);
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.readyState),
      )
      .toBeGreaterThanOrEqual(1);
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBe(0);
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Remove gallery", exact: true })
      .click();
    await expect(page.locator("figure")).toHaveCount(0);
  });

  test("should stop an explicitly playing recording on client navigation", async ({
    page,
  }) => {
    skipUnsupportedPlayback();
    await page.goto("/gallery-fixtures/video-first");
    const video = gallery(page).locator("video");
    const old = (await video.elementHandle())!;
    await gallery(page)
      .getByRole("button", { name: "Play Recording 1", exact: true })
      .click();
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(1);
    await page
      .getByRole("link", { name: "Leave gallery", exact: true })
      .click();
    await expect(page.locator("figure")).toHaveCount(0);
    expect(
      await old.evaluate(
        (element: HTMLVideoElement) =>
          element.paused && !element.hasAttribute("src"),
      ),
    ).toBe(true);
  });

  test("should transfer a retained recording between stacked and single presentations", async ({
    page,
  }) => {
    skipUnsupportedPlayback();
    await page.goto("/gallery-fixtures/count-change");
    await select(gallery(page), 2);
    const video = page.locator("video");
    const stacked = (await video.elementHandle())!;
    await video.evaluate((element: HTMLVideoElement) => element.play());
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(1);
    const stackedTime = await video.evaluate(
      (element: HTMLVideoElement) => element.currentTime,
    );
    await page.getByRole("button", { name: "Keep recording 1 only" }).click();
    await expect(page.locator("nav")).toHaveCount(0);
    await expect(video).toHaveCount(1);
    expect(
      await stacked.evaluate(
        (element: HTMLVideoElement) =>
          element.paused &&
          !element.isConnected &&
          !element.hasAttribute("src"),
      ),
    ).toBe(true);
    await expect
      .poll(() =>
        video.evaluate(
          (element: HTMLVideoElement, saved) =>
            Math.abs(element.currentTime - saved),
          stackedTime,
        ),
      )
      .toBeLessThan(1);
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
    const single = (await video.elementHandle())!;
    await video.evaluate((element: HTMLVideoElement) => element.play());
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.currentTime),
      )
      .toBeGreaterThan(stackedTime + 1);
    const singleTime = await video.evaluate(
      (element: HTMLVideoElement) => element.currentTime,
    );
    await page.getByRole("button", { name: "Restore original items" }).click();
    await expect(
      gallery(page).getByText("2 / 2", { exact: true }),
    ).toBeVisible();
    await expect(video).toHaveCount(1);
    expect(
      await single.evaluate(
        (element: HTMLVideoElement) =>
          element.paused &&
          !element.isConnected &&
          !element.hasAttribute("src"),
      ),
    ).toBe(true);
    await expect
      .poll(() =>
        video.evaluate(
          (element: HTMLVideoElement, saved) =>
            Math.abs(element.currentTime - saved),
          singleTime,
        ),
      )
      .toBeLessThan(1);
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.paused),
    ).toBe(true);
  });

  test("should open the existing image viewer and restore opener focus", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/images");
    const figure = gallery(page);
    const opener = figure.getByRole("link", {
      name: "Enlarge image: Synthetic screen 1",
    });
    const fullSrc = await opener.getAttribute("href");
    await opener.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("img", { name: "Synthetic screen 1" }),
    ).toHaveAttribute("src", fullSrc!);
    await page
      .getByRole("button", { name: "Close image preview" })
      .press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(figure.getByText("1 / 3", { exact: true })).toBeVisible();
  });

  test("should use the same player for fullscreen without intercepting its arrows", async ({
    page,
  }) => {
    test.skip(
      test.info().project.name === "webkit",
      "Native fullscreen controls require the recorded Safari manual pass.",
    );
    await page.goto("/gallery-fixtures/video-first");
    await select(gallery(page), 2);
    await select(gallery(page), 1);
    const video = gallery(page).locator("video");
    await expect
      .poll(() =>
        video.evaluate((element: HTMLVideoElement) => element.readyState),
      )
      .toBeGreaterThanOrEqual(1);
    await video.evaluate((element: HTMLVideoElement) => {
      element.currentTime = 2;
    });
    await video.focus();
    await video.press("ArrowRight");
    await expect(
      gallery(page).getByText("1 / 3", { exact: true }),
    ).toBeVisible();
    const time = await video.evaluate(
      (element: HTMLVideoElement) => element.currentTime,
    );
    await video.evaluate((element: HTMLVideoElement) =>
      element.requestFullscreen(),
    );
    expect(
      await video.evaluate((element) => document.fullscreenElement === element),
    ).toBe(true);
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.currentTime),
    ).toBeCloseTo(time, 1);
    await page.evaluate(() => document.exitFullscreen());
    await expect(gallery(page).locator("video")).toHaveCount(1);
    expect(
      await video.evaluate((element: HTMLVideoElement) => element.currentTime),
    ).toBeCloseTo(time, 1);
  });

  test("should operate independently across two galleries", async ({
    page,
  }) => {
    await page.goto("/gallery-fixtures/instances");
    const first = gallery(page);
    const second = page.getByRole("figure", {
      name: "Other gallery (Mobile)",
      exact: true,
    });
    await select(first, 2);
    await expect(first.getByText("2 / 3", { exact: true })).toBeVisible();
    await expect(second.getByText("1 / 3", { exact: true })).toBeVisible();
    await expect(second.locator('[aria-live="polite"]')).toBeEmpty();
  });

  test("should select immediately when reduced motion is preferred", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/gallery-fixtures/images");
    await select(gallery(page), 2);
    await expect(
      gallery(page).getByText("2 / 3", { exact: true }),
    ).toBeVisible();
    await expect(
      gallery(page).locator("button[data-preview]:visible").first(),
    ).toHaveCSS("transition-duration", "0s");
  });
});
