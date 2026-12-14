import { describe, expect, it } from "vitest";
import {
  createRequestContext,
  getRequestContext,
  runWithRequestContext,
} from "../../src/lib/server/request-context";

describe("request context", () => {
  it("should isolate concurrent request contexts", async () => {
    const first = createRequestContext();
    const second = createRequestContext();

    const firstRun = runWithRequestContext(first, async () => {
      await new Promise((resolve) => setTimeout(resolve, 15));
      return getRequestContext()?.requestId;
    });
    const secondRun = runWithRequestContext(second, async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      return getRequestContext()?.requestId;
    });

    await expect(firstRun).resolves.toBe(first.requestId);
    await expect(secondRun).resolves.toBe(second.requestId);
  });

  it("should be immutable", () => {
    const context = createRequestContext();
    expect(Object.isFrozen(context)).toBe(true);
  });
});
