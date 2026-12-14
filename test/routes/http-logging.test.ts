import { describe, expect, it } from "vitest";
import {
  getResponseLevel,
  getSafeMethod,
  getSafeRouteCategory,
} from "../../src/lib/server/http-boundary";

describe("HTTP logging boundary helpers", () => {
  it("should use safe coarse route categories", () => {
    expect(
      getSafeRouteCategory(new Request("https://example.test/health")),
    ).toBe("health");
    expect(
      getSafeRouteCategory(new Request("https://example.test/projects/demo")),
    ).toBe("project");
    expect(
      getSafeRouteCategory(new Request("https://example.test/assets/app.js")),
    ).toBe("static_asset");
  });

  it("should sanitize methods and classify 5xx severity", () => {
    expect(getSafeMethod("GET")).toBe("GET");
    expect(getSafeMethod("secret\nGET")).toBe("UNKNOWN");
    expect(getResponseLevel(503)).toBe("error");
    expect(getResponseLevel(404)).toBe("info");
  });
});
