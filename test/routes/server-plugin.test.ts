import {
  AbortMessage,
  ServerError,
} from "@builder.io/qwik-city/middleware/request-handler";
import { describe, expect, it, vi } from "vitest";
import { onRequest } from "../../src/routes/plugin";

describe("server request plugin", () => {
  it("should preserve AbortMessage and ServerError control flow", async () => {
    const abort = new AbortMessage();
    const serverError = new ServerError(503, { secret: true });
    for (const thrown of [abort, serverError]) {
      const event = {
        next: vi.fn().mockRejectedValue(thrown),
        headersSent: false,
        sharedMap: new Map(),
        error: vi.fn(),
      };
      await expect(onRequest(event as never)).rejects.toBe(thrown);
    }
  });

  it("should emit no route-level action marker for an unrelated request", async () => {
    const event = {
      next: vi.fn().mockResolvedValue(undefined),
      headersSent: false,
      sharedMap: new Map(),
      error: vi.fn(),
    };
    await expect(onRequest(event as never)).resolves.toBeUndefined();
  });
});
