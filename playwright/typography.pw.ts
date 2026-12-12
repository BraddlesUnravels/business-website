import { expect, test } from "./support/test";

test("should propagate theme tokens through real Typography and emitted utilities", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole("heading", { level: 1 });
  const proof = page.locator("#hero-proof-points > li > p:first-child");
  const legal = page.locator("#site-footer-legal");
  const originalWeight = await hero.evaluate(
    (element) => getComputedStyle(element).fontWeight,
  );

  await page.evaluate(() => {
    const style = document.documentElement.style;
    style.setProperty("--color-ink", "rgb(201, 202, 203)");
    style.setProperty("--color-brand", "rgb(204, 205, 206)");
    style.setProperty("--color-ink-muted", "rgb(207, 208, 209)");
    style.setProperty("--text-5xl", "43px");
    style.setProperty("--text-2xl", "27px");
    style.setProperty("--text-sm", "15px");
  });
  await expect(hero).toHaveCSS("color", "rgb(201, 202, 203)");
  await expect(hero).toHaveCSS("font-size", "43px");
  await expect(hero).toHaveCSS("font-weight", originalWeight);
  await expect(hero.locator(":scope > .text-accent")).not.toHaveCSS(
    "color",
    "rgb(201, 202, 203)",
  );
  expect(await proof.count()).toBeGreaterThan(0);
  for (const value of await proof.all()) {
    await expect(value).toHaveCSS("color", "rgb(204, 205, 206)");
    await expect(value).toHaveCSS("font-size", "27px");
  }
  await expect(legal).toHaveCSS("color", "rgb(207, 208, 209)");
  await expect(legal).toHaveCSS("font-size", "15px");

  // DOM probes complement the component's closed-map tests for unused roles.
  const tones = [
    ["text-ink", "--color-ink"],
    ["text-ink-soft", "--color-ink-soft"],
    ["text-ink-muted", "--color-ink-muted"],
    ["text-accent", "--color-accent"],
    ["text-brand", "--color-brand"],
    ["text-brand-muted", "--color-brand-muted"],
    ["text-brand-bright", "--color-brand-bright"],
    ["text-success", "--color-success"],
    ["text-ink-on-brand", "--color-ink-on-brand"],
  ] as const;
  for (const [index, [utility, token]] of tones.entries()) {
    const expected = `rgb(${80 + index}, ${100 + index}, ${120 + index})`;
    const actual = await page.evaluate(
      ({ utility, token, expected }) => {
        document.documentElement.style.setProperty(token, expected);
        const probe = document.createElement("span");
        probe.className = `text-caption ${utility}`;
        probe.textContent = "Stylesheet probe";
        document.body.append(probe);
        const style = getComputedStyle(probe);
        const result = { colour: style.color, size: style.fontSize };
        probe.remove();
        return result;
      },
      { utility, token, expected },
    );
    expect(actual.colour).toBe(expected);
    expect(parseFloat(actual.size)).toBeGreaterThan(0);
  }

  await page.goto("/projects/autodash");
  const video = page.locator("header video");
  const captionId = await video.getAttribute("aria-describedby");
  expect(captionId).toBeTruthy();
  const caption = page.locator(`figcaption[id="${captionId}"] > span`);
  await expect(caption).toHaveCount(1);
  await page.evaluate(() => {
    document.documentElement.style.setProperty(
      "--color-ink-muted",
      "rgb(91, 92, 93)",
    );
    document.documentElement.style.setProperty("--text-caption", "13px");
  });
  await expect(caption).toHaveCSS("color", "rgb(91, 92, 93)");
  await expect(caption).toHaveCSS("font-size", "13px");
});

test("should retain scoped customisation, semantic proof values and responsive reflow", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.getByRole("heading", { level: 1 });
  for (const [width, size] of [
    // On lg+ the headline shares the hero with the diagram exhibit.
    [320, "--text-5xl"],
    [768, "--text-6xl"],
    [1024, "--text-5xl"],
    [1280, "--text-5xl"],
    [1536, "--text-6xl"],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    const expected = await page.evaluate((token) => {
      const reference = document.createElement("span");
      reference.style.fontSize = `var(${token})`;
      document.body.append(reference);
      const size = getComputedStyle(reference).fontSize;
      reference.remove();
      return size;
    }, size);
    await expect(hero).toHaveCSS("font-size", expected);
    expect(
      await page.locator("#hero-proof-points :is(h1,h2,h3,h4,h5,h6)").count(),
    ).toBe(0);
    expect(
      await page.locator("#hero-proof-points > li > p:first-child").count(),
    ).toBeGreaterThan(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    // Beside the exhibit (lg+), the headline must not run underneath it.
    const exhibit = (await page
      .getByRole("region", { name: "Inside the work" })
      .boundingBox())!;
    const clipped = await hero.evaluate((element, exhibit) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const heading = element.getBoundingClientRect();
      const beside = exhibit.y < heading.bottom && exhibit.x > heading.left;
      const right = beside ? Math.min(innerWidth, exhibit.x) : innerWidth;
      return [...range.getClientRects()].some(
        (rect) => rect.left < -1 || rect.right > right + 1,
      );
    }, exhibit);
    expect(clipped, `headline clipped at ${width}`).toBe(false);
  }

  await page.evaluate(() => {
    const container = document.createElement("div");
    container.id = "typography-stylesheet-probes";
    container.style.cssText = "text-align:right;padding:8px;position:relative";
    for (const [id, classes] of [
      ["caption", "text-caption text-accent"],
      ["footnote", "text-foot-note text-brand"],
      [
        "scoped",
        "text-caption text-ink-soft sm:text-6xl hover:text-brand-bright leading-snug tracking-tight wrap-anywhere",
      ],
      ["left", "text-base text-ink text-left"],
      ["omitted", "text-base text-ink"],
      ["replacement", "text-lg text-accent"],
    ]) {
      const element = document.createElement("p");
      element.id = `probe-${id}`;
      element.className = classes;
      element.textContent = "Stylesheet probe";
      container.append(element);
    }
    document.body.append(container);
    const root = document.documentElement.style;
    root.setProperty("--text-caption", "13px");
    root.setProperty("--text-foot-note", "11px");
    root.setProperty("--text-6xl", "31px");
    root.setProperty("--text-lg", "19px");
    root.setProperty("--color-accent", "rgb(111, 121, 131)");
    root.setProperty("--color-brand", "rgb(141, 151, 161)");
    root.setProperty("--color-ink-soft", "rgb(171, 181, 191)");
    root.setProperty("--color-brand-bright", "rgb(201, 211, 221)");
  });
  await expect(page.locator("#probe-caption")).toHaveCSS("font-size", "13px");
  await expect(page.locator("#probe-caption")).toHaveCSS(
    "color",
    "rgb(111, 121, 131)",
  );
  await expect(page.locator("#probe-footnote")).toHaveCSS("font-size", "11px");
  await expect(page.locator("#probe-footnote")).toHaveCSS(
    "color",
    "rgb(141, 151, 161)",
  );
  await expect(page.locator("#probe-replacement")).toHaveCSS(
    "font-size",
    "19px",
  );
  await expect(page.locator("#probe-replacement")).toHaveCSS(
    "color",
    "rgb(111, 121, 131)",
  );
  await expect(page.locator("#probe-left")).toHaveCSS("text-align", "left");
  await expect(page.locator("#probe-omitted")).toHaveCSS("text-align", "right");

  const scoped = page.locator("#probe-scoped");
  for (const [width, size] of [
    [320, "13px"],
    [768, "31px"],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.mouse.move(0, 0);
    await expect(scoped).toHaveCSS("font-size", size);
    await expect(scoped).toHaveCSS("color", "rgb(171, 181, 191)");
    await expect(scoped).toHaveCSS("overflow-wrap", "anywhere");
    const rhythm = await scoped.evaluate((element) => ({
      leading: getComputedStyle(element).lineHeight,
      tracking: getComputedStyle(element).letterSpacing,
    }));
    expect(parseFloat(rhythm.leading)).toBeCloseTo(parseFloat(size) * 1.375, 2);
    expect(parseFloat(rhythm.tracking)).toBeLessThan(0);
    await scoped.hover();
    await expect(scoped).toHaveCSS("color", "rgb(201, 211, 221)");
    await expect(scoped).toHaveCSS("font-size", size);
    await expect(scoped).toHaveCSS("line-height", rhythm.leading);
    await expect(scoped).toHaveCSS("letter-spacing", rhythm.tracking);
    await page.mouse.move(0, 0);
    await expect(scoped).toHaveCSS("color", "rgb(171, 181, 191)");
  }
});
