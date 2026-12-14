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
import { createQwikCity } from "@builder.io/qwik-city/middleware/bun";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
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
import { serverLogger } from "./lib/server/logger";
import {
  handleUnexpectedError,
  isAbortMessage,
  isServerError,
} from "./lib/server/error-handler";
import {
  createRequestContext,
  runWithRequestContext,
  type RequestContext,
} from "./lib/server/request-context";
import { installProcessLogging } from "./lib/server/process-logging";
import {
  getResponseLevel,
  getSafeMethod,
  getSafeRouteCategory,
} from "./lib/server/http-boundary";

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

installProcessLogging();

const safeHttpResponse = (
  request: Request,
  context: RequestContext,
  response: Response,
  route: string,
): Response => {
  serverLogger.httpRequest(getResponseLevel(response.status), {
    request_id: context.requestId,
    method: getSafeMethod(request.method),
    route,
    outcome: "response_returned",
    status_code: response.status,
    duration_ms: Math.max(0, performance.now() - context.startedAt),
  });
  return response;
};

// Bun otherwise changes a file-backed 200 to 206 or 416 after fetch returns.
// Select that status here, before logging, while retaining a streaming body.
const selectStaticRange = (
  request: Request,
  response: Response,
  pathname: string,
): Response => {
  const header = request.headers.get("range");
  if (
    request.method !== "GET" ||
    response.status !== 200 ||
    !response.body ||
    !header ||
    request.headers.has("if-range")
  ) {
    return response;
  }
  const match = /^bytes\s*=\s*(\d*)\s*-\s*(\d*)\s*$/i.exec(header);
  if (!match || (!match[1] && !match[2])) return response;
  const max = 18446744073709551615n;
  const first = match[1] ? BigInt(match[1]) : undefined;
  const last = match[2] ? BigInt(match[2]) : undefined;
  if (
    (first !== undefined && first > max) ||
    (last !== undefined && last > max) ||
    (first !== undefined && last !== undefined && first > last)
  ) {
    return response;
  }

  const gzip = response.headers.get("content-encoding") === "gzip";
  const root = fileURLToPath(
    new URL(gzip ? "./gzip/" : "../dist/", import.meta.url),
  );
  const filePath = pathname.slice(pathname.lastIndexOf("/")).includes(".")
    ? pathname
    : join(pathname, "index.html");
  const file = Bun.file(join(root, filePath + (gzip ? ".gz" : "")));
  const size = BigInt(file.size);
  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  void response.body.cancel().catch(() => {});

  if (
    size === 0n ||
    (first !== undefined && first >= size) ||
    (first === undefined && last === 0n)
  ) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }

  const start = first ?? (last !== undefined && last < size ? size - last : 0n);
  const end =
    first === undefined || last === undefined || last >= size
      ? size - 1n
      : last;
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1n));
  // A pass-through prevents Bun from applying the request Range a second time.
  const body = file
    .slice(Number(start), Number(end + 1n))
    .stream()
    .pipeThrough(new TransformStream());
  return new Response(body, { status: 206, headers });
};

const fetchApplication = async (request: Request): Promise<Response> => {
  const pathname = new URL(request.url).pathname;
  if (pathname === "/health" && request.method === "HEAD") {
    const headers = new Headers({
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
    });
    return new Response(null, { status: 200, headers });
  }

  const assetName = mediaAssetName(request);
  if (assetName) {
    const file = Bun.file(
      new URL(`../dist/assets/${assetName}`, import.meta.url),
    );
    if (await file.exists()) {
      return createMediaResponse(request, file);
    }
  }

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
      const response = new Response(staticResponse.body, {
        status: staticResponse.status,
        statusText: staticResponse.statusText,
        headers,
      });
      return selectStaticRange(request, response, pathname);
    }

    if (!canServePrecompressed)
      return selectStaticRange(request, staticResponse, pathname);

    if (staticResponse.status === 200) {
      const identityFile = Bun.file(
        new URL(`../dist${pathname}`, import.meta.url),
      );
      // Bun infers this for GET file streams, but not after HEAD drops the body.
      staticResponse.headers.set("Content-Length", String(identityFile.size));
    }

    const gzipFile = Bun.file(new URL(`./gzip${pathname}.gz`, import.meta.url));
    const response = await servePrecompressedAsset(
      request,
      staticResponse,
      gzipFile,
    );
    return selectStaticRange(request, response, pathname);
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
};

const server = Bun.serve({
  hostname,
  port,
  async fetch(request: Request) {
    const context = createRequestContext();
    const route = getSafeRouteCategory(request);
    return runWithRequestContext(context, async () => {
      try {
        const response = await fetchApplication(request);
        return safeHttpResponse(request, context, response, route);
      } catch (error) {
        if (isAbortMessage(error) || isServerError(error)) {
          throw error;
        }
        const result = handleUnexpectedError(error);
        if (result.kind === "unexpected") {
          const response = new Response(result.message, { status: 500 });
          return safeHttpResponse(request, context, response, route);
        }
        throw error;
      }
    });
  },
});

serverLogger.serverStarted(server.port ?? port);
