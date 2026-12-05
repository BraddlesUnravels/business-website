import { describe, expect, it } from "vitest";
import { absoluteUrl, contactLinks, siteConfig } from "~/config/site";

describe("config/site", () => {
  describe("siteConfig", () => {
    it("should expose the public site identity fields", () => {
      expect(siteConfig.name).toBe("Bradley Laskey");
      expect(siteConfig.title).toBe(
        "Bradley Laskey | Independent Software Engineer, Melbourne",
      );
      expect(siteConfig.email).toContain("@");
    });

    it("should expose owner-confirmed contact destinations and readable values", () => {
      expect(siteConfig.email).toBe("bradley.laskey1990@gmail.com");
      expect(siteConfig.phone.display).toBe("0482 778 566");
      expect(contactLinks.phone).toBe("tel:+61482778566");
      expect(contactLinks.email).toBe("mailto:bradley.laskey1990@gmail.com");
    });

    it("should not embed a placeholder production domain", () => {
      expect(siteConfig.url).toBeUndefined();
    });
  });

  describe("absoluteUrl", () => {
    it("should throw when no verified origin is configured", () => {
      expect(() => absoluteUrl("/work/access-control-demo")).toThrow(
        "Site origin is not configured",
      );
    });
  });
});
