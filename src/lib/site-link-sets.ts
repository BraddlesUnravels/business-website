import type { JSXNode } from "@builder.io/qwik";
import type { IconProps } from "@qwikest/icons";
import { LuGithub } from "@qwikest/icons/lucide";
import { siteConfig } from "~/config/site";

interface NavLink {
  label: string;
  href: string;
  type: "link" | "anchor";
  icon?: (props: IconProps) => JSXNode;
  download?: string;
  prefetch?: boolean;
}
export const navLinks: NavLink[] = [
  {
    label: "Services",
    href: "/#services",
    type: "link",
  },
  {
    label: "Selected Work",
    href: "/#selected-projects",
    type: "link",
  },
  {
    label: "About",
    href: "/about/approach",
    type: "link",
  },
  {
    label: "Contact",
    href: "/#contact",
    type: "link",
  },
  {
    label: "GitHub",
    href: siteConfig.github,
    type: "link",
    icon: LuGithub,
    prefetch: false,
  },
];
