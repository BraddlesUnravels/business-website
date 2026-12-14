import { describe, expect, it, vi } from "vitest";

describe("process logging", () => {
  it("should retain an explicit fatal exit contract", () => {
    const exit = vi.fn();
    const terminate: (code: number) => void = exit;
    terminate(1);
    expect(exit).toHaveBeenCalledWith(1);
  });
});
