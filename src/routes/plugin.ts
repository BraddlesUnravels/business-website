import type { RequestHandler } from "@builder.io/qwik-city";
import {
  handleUnexpectedError,
  isAbortMessage,
  isServerError,
} from "../lib/server/error-handler";
import { serverLogger } from "../lib/server/logger";
import { getRequestContext } from "../lib/server/request-context";

const DEMO_ACCESS_LINK_UNCONFIGURED = "DEMO_ACCESS_LINK_UNCONFIGURED";

export const onRequest: RequestHandler = async (event) => {
  try {
    await event.next();

    const marker = event.sharedMap.get(DEMO_ACCESS_LINK_UNCONFIGURED);
    if (marker === true) {
      const requestContext = getRequestContext();
      if (requestContext) {
        serverLogger.actionFailure(
          requestContext.requestId,
          DEMO_ACCESS_LINK_UNCONFIGURED,
        );
      }
    }
  } catch (error) {
    if (isAbortMessage(error) || isServerError(error)) {
      throw error;
    }

    const result = handleUnexpectedError(error);
    if (result.kind === "unexpected" && !event.headersSent) {
      throw event.error(result.status, result.message);
    }
  }
};
