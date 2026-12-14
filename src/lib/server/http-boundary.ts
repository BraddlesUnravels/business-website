export const getSafeRouteCategory = (request: Request): string => {
  const pathname = new URL(request.url).pathname;
  if (pathname === "/health") return "health";
  if (pathname.startsWith("/assets/") || pathname === "/favicon.ico") {
    return "static_asset";
  }
  if (pathname.startsWith("/media/")) return "media";
  if (pathname.startsWith("/projects/")) return "project";
  if (pathname === "/006-delay-fast") return "fixture_fast";
  if (pathname === "/006-delay-slow") return "fixture_slow";
  return "page";
};

export const getSafeMethod = (method: string): string =>
  /^[A-Z]{1,16}$/.test(method) ? method : "UNKNOWN";

export const getResponseLevel = (
  status: number,
): "info" | "error" => (status >= 500 ? "error" : "info");
