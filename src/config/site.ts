export const siteConfig = {
  name: "Bradley Laskey",
  professionalTitle: "Independent Software Engineer",
  title: "Bradley Laskey | Independent Software Engineer, Melbourne",
  description:
    "Independent software engineering in Melbourne. Custom applications, systems integration, AI and automation, cloud deployment and development support for businesses and agencies.",
  /**
   * Canonical origin is intentionally unset until a verified production domain
   * is configured and passed as PUBLIC_SITE_URL at Docker build time.
   * Do not invent an Azure FQDN or placeholder hostname here.
   */
  url: undefined as string | undefined,
  email: "bradley.laskey1990@gmail.com",
  abn: "22 020 345 471",
  phone: {
    display: "0482 778 566",
    international: "+61482778566",
  },
  seek: "https://au.seek.com/profiles/bradley-laskey-V72ygB3RGV",
  linkedin: "https://www.linkedin.com/in/braddlesunravels",
  github: "https://github.com/BraddlesUnravels",
  socialImagePath: "/social/portfolio-og.jpg",
} as const;

export const contactLinks = {
  phone: `tel:${siteConfig.phone.international}`,
  email: `mailto:${siteConfig.email}`,
} as const;

/**
 * Builds an absolute URL only when a verified canonical origin is configured.
 * Throws rather than emitting placeholder hostnames into public markup.
 */
export const absoluteUrl = (path: string): string => {
  if (!siteConfig.url) {
    throw new Error(
      "Site origin is not configured. Set a verified PUBLIC_SITE_URL before building absolute URLs.",
    );
  }

  return new URL(path, siteConfig.url).toString();
};
