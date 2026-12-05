/*
 * WHAT IS THIS FILE?
 *
 * It's the entry point for the Bun HTTP server when building for production.
 *
 * Learn more about the Bun integration here:
 * - https://qwik.dev/docs/deployments/bun/
 * - https://bun.sh/docs/api/http
 *
 */
import { getRequestEvent } from "@builder.io/qwik-city";
import { createQwikCity } from "@builder.io/qwik-city/middleware/bun";
import qwikCityPlan from "@qwik-city-plan";
import render from "./entry.ssr";
import { mediaAssetName } from "./lib/media-asset";
import { createMediaResponse } from "./lib/media-response";
import { normalizeServerRequest } from "./lib/server-origin";
import { addAnalyticsContentSecurityPolicy } from "./lib/analytics";
import {
  compressPublicHtml,
  isPrecompressedAssetPath,
  servePrecompressedAsset,
} from "./lib/response-compression";
import { PARTYTOWN_LIBRARY_PATH } from "./config/partytown";

// Create the Qwik City Bun middleware
const { router, notFound, staticFile } = createQwikCity({
  render,
  qwikCityPlan,
  checkOrigin: true,
  static: {
    cacheControl: "public, max-age=31536000, immutable",
  },
});

// Allow for dynamic port and bind address
const port = Number(Bun.env.PORT ?? 3000);
const hostname = Bun.env.HOST ?? "0.0.0.0";

// eslint-disable-next-line no-console
console.log(`Server started: http://${hostname}:${port}/`);

// Optional request-aware diagnostics for crashes that escape request boundaries.
// This does not prevent Bun from crashing, but it does provide better diagnostics.
// See Bun and Node process event docs for runtime-specific behavior.
process.on("uncaughtException", (error) => {
  const requestEv = getRequestEvent();
  if (requestEv) {
    console.error("Unhandled exception during request", {
      method: requestEv.method,
      url: requestEv.url.href,
      headersSent: requestEv.headersSent,
      error,
    });
    return;
  }

  console.error("Unhandled exception outside request", { error });
});

process.on("unhandledRejection", (reason) => {
  const requestEv = getRequestEvent();
  if (requestEv) {
    console.error("Unhandled rejection during request", {
      method: requestEv.method,
      url: requestEv.url.href,
      headersSent: requestEv.headersSent,
      reason,
    });
    return;
  }

  console.error("Unhandled rejection outside request", { reason });
});

Bun.serve({
  hostname,
  port,
  async fetch(request: Request) {
    const assetName = mediaAssetName(request);
    if (assetName) {
      const file = Bun.file(
        new URL(`../dist/assets/${assetName}`, import.meta.url),
      );
      if (await file.exists()) {
        return createMediaResponse(request, file);
      }
    }

    const pathname = new URL(request.url).pathname;
    const canServePrecompressed =
      (request.method === "GET" || request.method === "HEAD") &&
      isPrecompressedAssetPath(pathname);
    // Qwik City's Bun static handler only accepts GET.
    const staticRequest =
      canServePrecompressed && request.method === "HEAD"
        ? new Request(request, { method: "GET" })
        : request;
    const staticResponse = await staticFile(staticRequest);
    if (staticResponse) {
      // A registered service worker outlives page loads, so keep this one
      // revalidating. The other Partytown assets are keyed by the versioned
      // path and keep the immutable default. None are precompressed because
      // the gzip step only covers /assets and /build.
      if (pathname === `${PARTYTOWN_LIBRARY_PATH}partytown-sw.js`) {
        const headers = new Headers(staticResponse.headers);
        headers.set("Cache-Control", "public, max-age=0, must-revalidate");
        return new Response(staticResponse.body, {
          status: staticResponse.status,
          statusText: staticResponse.statusText,
          headers,
        });
      }

      if (!canServePrecompressed) return staticResponse;

      if (staticResponse.status === 200) {
        const identityFile = Bun.file(
          new URL(`../dist${pathname}`, import.meta.url),
        );
        // Bun infers this for GET file streams, but not after HEAD drops the body.
        staticResponse.headers.set("Content-Length", String(identityFile.size));
      }

      const gzipFile = Bun.file(
        new URL(`./gzip${pathname}.gz`, import.meta.url),
      );
      return servePrecompressedAsset(request, staticResponse, gzipFile);
    }

    // Server-side render this request with Qwik City
    const qwikCityResponse = await router(normalizeServerRequest(request));
    if (qwikCityResponse) {
      return compressPublicHtml(
        request,
        addAnalyticsContentSecurityPolicy(qwikCityResponse),
      );
    }

    // Path not found
    return notFound(request);
  },
});
