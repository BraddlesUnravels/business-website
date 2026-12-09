import type { Locator } from "@playwright/test";

export const waitForScrollToSettle = (area: Locator) =>
  area.evaluate(
    (element) =>
      new Promise<void>((resolve) => {
        let left = element.scrollLeft;
        let top = element.scrollTop;
        let stableFrames = 0;
        const check = () => {
          stableFrames =
            element.scrollLeft === left && element.scrollTop === top
              ? stableFrames + 1
              : 0;
          left = element.scrollLeft;
          top = element.scrollTop;
          if (stableFrames >= 6) resolve();
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      }),
  );
