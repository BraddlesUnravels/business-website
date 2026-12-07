import { createDOM } from "@builder.io/qwik/testing";
import { describe, expect, it } from "vitest";
import SiteFooter from "~/components/layout/site-footer";
import { siteConfig } from "~/config/site";
import { version } from "../../../package.json";

describe("SiteFooter", () => {
  it("should display the configured ABN and current copyright", async () => {
    const { render, screen } = await createDOM();
    await render(<SiteFooter />);

    const legal = screen.querySelector("#site-footer-legal");
    expect(siteConfig.abn).toBe("22 020 345 471");
    expect(screen.querySelector("#site-footer-abn")?.textContent).toContain(
      `ABN ${siteConfig.abn}`,
    );
    expect(legal?.textContent).toContain(
      `© ${new Date().getFullYear()} ${siteConfig.name} — v${version}`,
    );
  });
});
