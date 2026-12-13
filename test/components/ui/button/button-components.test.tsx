import { createDOM } from "@builder.io/qwik/testing";
import { describe, expect, it } from "vitest";
import { DemoSubmitButton } from "~/components/ui/button/demo-submit-button";
import { PrimaryActionLink } from "~/components/ui/button/primary-action-link";
import { SupportingActionLink } from "~/components/ui/button/supporting-action-link";
import { TextButton } from "~/components/ui/button/text-button";
import { renderButtonContent } from "~/components/ui/button/button-content";
import {
  GitHubNavButton,
  GithubRepoButton,
} from "~/components/ui/github-repo-button";

describe("fixed-root button components", () => {
  it("should preserve primary and supporting anchor semantics and attributes", async () => {
    const { render, screen } = await createDOM();
    await render(
      <div>
        <PrimaryActionLink
          href="/consult"
          id="primary"
          aria-label="Book consultation"
          text="Consult"
        />
        <SupportingActionLink
          href="/projects"
          id="supporting"
          text="View projects"
        />
        <TextButton
          href="/#selected-projects"
          id="back"
          start-icons={<span>←</span>}
          text="Selected work"
        />
      </div>,
    );

    const primary = screen.querySelector("#primary");
    const supporting = screen.querySelector("#supporting");

    expect(primary?.tagName).toBe("A");
    expect(primary?.getAttribute("href")).toBe("/consult");
    expect(primary?.getAttribute("aria-label")).toBe("Book consultation");
    expect(primary?.textContent).toContain("Consult");
    expect(supporting?.tagName).toBe("A");
    expect(supporting?.getAttribute("href")).toBe("/projects");
    expect(supporting?.textContent).toContain("View projects");
    const back = screen.querySelector("#back");
    expect(back?.tagName).toBe("A");
    expect(back?.getAttribute("href")).toBe("/#selected-projects");
    expect(back?.textContent).toContain("←");
    expect(back?.textContent).toContain("Selected work");
    expect(back?.className).not.toContain("border");
  });

  it("should retain a native submit button and pending state", async () => {
    const { render, screen } = await createDOM();
    await render(
      <DemoSubmitButton
        running
        aria-label="Try demo"
        disabled
        text="Opening demo…"
      />,
    );

    const button = screen.querySelector("button");
    expect(button?.getAttribute("type")).toBe("submit");
    expect(button?.getAttribute("aria-label")).toBe("Try demo");
    expect(button?.getAttribute("aria-busy")).toBe("true");
    expect(button?.hasAttribute("disabled")).toBe(true);
    expect(button?.querySelector("a, button")).toBeFalsy();
  });

  it("should render start and end icons around text and support named icon-only links", async () => {
    const { render, screen } = await createDOM();
    await render(
      <div>
        <PrimaryActionLink
          href="/"
          id="both"
          text="Continue"
          start-icons={<span>start</span>}
          end-icon={<span>end</span>}
        />
        <SupportingActionLink
          href="/next"
          id="icon-only"
          aria-label="Next"
          end-icon={<span>→</span>}
        />
        <DemoSubmitButton
          running={false}
          id="submit-icon"
          aria-label="Send"
          start-icons={<span>↑</span>}
        />
        <TextButton href="/back" id="text-only" text="Back" />
      </div>,
    );
    const both = screen.querySelector("#both");
    expect(both?.textContent).toBe("startContinueend");
    expect(both?.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
    expect(screen.querySelector("#icon-only")?.getAttribute("aria-label")).toBe(
      "Next",
    );
    expect(screen.querySelector("#icon-only")?.textContent).toBe("→");
    expect(
      screen.querySelector("#submit-icon")?.getAttribute("aria-label"),
    ).toBe("Send");
    expect(screen.querySelector("#text-only")?.textContent).toBe("Back");
  });

  it("should reject empty content and unnamed icon-only content", () => {
    expect(() => renderButtonContent({})).toThrow();
    expect(() => renderButtonContent({ text: "  " })).toThrow();
    expect(() => renderButtonContent({ "start-icons": "←" })).toThrow();
    expect(() =>
      renderButtonContent({ "aria-label": "Back", "start-icons": [] }),
    ).toThrow();
    expect(() =>
      renderButtonContent({ "aria-label": "Back", "start-icons": <></> }),
    ).toThrow();
    expect(() =>
      renderButtonContent({ "aria-label": "Back", "start-icons": <span /> }),
    ).toThrow();
    expect(() =>
      renderButtonContent({
        "aria-label": "Back",
        "start-icons": (
          <svg>
            <path />
          </svg>
        ),
      }),
    ).toThrow();
    expect(() =>
      renderButtonContent({
        "aria-label": "Back",
        "start-icons": (
          <svg>
            <path d="M0 0 L1 1" />
          </svg>
        ),
      }),
    ).not.toThrow();
    expect(() =>
      renderButtonContent({ text: "Back", "aria-label": " " }),
    ).toThrow();
  });

  it("should reject SVG metadata and zero-sized shapes as icon-only content", () => {
    for (const icon of [
      <svg key="title">
        <title>Invisible title</title>
      </svg>,
      <svg key="definitions">
        <defs>
          <path d="M0 0 L1 1" />
        </defs>
      </svg>,
      <svg key="zero-string-radius">
        <circle r="0" />
      </svg>,
      <svg key="zero-number-radius">
        <circle r={0} />
      </svg>,
      <svg key="zero-width">
        <rect width="0px" height="10" />
      </svg>,
      <svg key="zero-viewport" width="0">
        <path d="M0 0 L1 1" />
      </svg>,
      <svg key="zero-viewbox-width" viewBox="0 0 0 10">
        <path d="M0 0 L1 1" />
      </svg>,
      <svg key="zero-viewbox-height" viewBox="0, 0, 10, 0">
        <path d="M0 0 L1 1" />
      </svg>,
      <svg key="negative-viewbox-width" viewBox="0 0 -1 10">
        <path d="M0 0 L1 1" />
      </svg>,
    ]) {
      expect(() =>
        renderButtonContent({ "aria-label": "Back", "start-icons": icon }),
      ).toThrow();
    }

    for (const icon of [
      <svg key="grouped-path">
        <g>
          <path d="M0 0 L1 1" />
        </g>
      </svg>,
      <svg key="viewbox" viewBox="-1,-1,2,2">
        <path d="M0 0 L1 1" />
      </svg>,
      <svg key="circle">
        <circle r="1" />
      </svg>,
      <svg key="rectangle">
        <rect width="10" height="10" />
      </svg>,
    ]) {
      expect(() =>
        renderButtonContent({ "aria-label": "Back", "start-icons": icon }),
      ).not.toThrow();
    }
  });

  it("should retain GitHub defaults and support labelled icon-only and text-only links", async () => {
    const { render, screen } = await createDOM();
    await render(
      <div>
        <GithubRepoButton url="https://example.test/repo" />
        <GitHubNavButton url="https://example.test/profile" />
        <GithubRepoButton url="https://example.test/custom" text="Repository" />
        <GitHubNavButton
          url="https://example.test/icon"
          aria-label="Profile"
          end-icon={<span>→</span>}
        />
      </div>,
    );
    const links = screen.querySelectorAll("a");
    expect(links[0]?.textContent).toContain("GitHub Repo");
    expect(links[1]?.textContent).toContain("GitHub");
    expect(links[2]?.textContent).toBe("Repository");
    expect(links[3]?.getAttribute("aria-label")).toBe("Profile");
    expect(links[3]?.textContent).toBe("→");
    expect(links[3]?.getAttribute("href")).toBe("https://example.test/icon");
  });
});
