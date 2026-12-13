import { component$ } from "@builder.io/qwik";
import { ContentContainer } from "../ui/container";
import { contactLinks, siteConfig } from "~/config/site";
import { LuGithub, LuLinkedin, LuMail } from "@qwikest/icons/lucide";
import { Typography } from "../ui/typography";
import { version } from "../../../package.json";

const socialLinks = [
  {
    icon: LuGithub,
    href: siteConfig.github,
    label: "GitHub",
  },
  {
    icon: LuLinkedin,
    href: siteConfig.linkedin,
    label: "LinkedIn",
  },
  {
    icon: LuMail,
    href: contactLinks.email,
    label: "Email",
  },
];

export default component$(() => {
  return (
    <footer class="border-line bg-canvas border-t">
      <ContentContainer>
        <div class="flex flex-col items-start gap-4 pt-5 pb-[calc(5rem+env(safe-area-inset-bottom,0px))] sm:py-5 lg:grid lg:grid-cols-2 lg:items-end lg:gap-8">
          <div id="site-footer-author" class="flex flex-col gap-1">
            <Typography variant="small" tone="default">
              {siteConfig.name}
            </Typography>
            <Typography variant="small" tone="default">
              {siteConfig.professionalTitle}
              {" · "}
              <span id="site-footer-abn" class="text-zinc-400">
                ABN {siteConfig.abn}
              </span>
            </Typography>
          </div>
          <div
            id="site-footer-social-links"
            class="flex w-full min-w-0 flex-col gap-1 lg:items-end"
          >
            <div class="flex min-w-0 flex-wrap gap-3 text-xs sm:gap-5 sm:text-sm lg:justify-end">
              {socialLinks.map((link) => (
                <div key={link.label} class="shrink-0">
                  <a
                    href={link.href}
                    target="_blank"
                    class="text-ink-muted hover:text-brand-bright active:text-brand focus-visible:outline-brand-bright flex min-h-11 flex-row items-center rounded-md px-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    <link.icon class="h-5 w-5" />
                    <span class="ml-2">{link.label}</span>
                  </a>
                </div>
              ))}
            </div>
            <Typography id="site-footer-legal" variant="small" tone="muted">
              &copy; {new Date().getFullYear()} {siteConfig.name} &mdash; v
              {version}
            </Typography>
          </div>
        </div>
      </ContentContainer>
    </footer>
  );
});
