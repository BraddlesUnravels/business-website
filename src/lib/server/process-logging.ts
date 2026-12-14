import { classifyServerError } from "./error-handler";
import { serverLogger } from "./logger";
import { getRequestContext } from "./request-context";

export type FatalExit = (code: number) => never | void;

export const installProcessLogging = (
  fatalExit: FatalExit = (code) => process.exit(code),
): void => {
  process.on("uncaughtException", (error) => {
    const classification = classifyServerError(error);
    const context = getRequestContext();
    serverLogger.processUncaughtException({
      ...(context ? { request_id: context.requestId } : {}),
      error_type: classification.errorType,
      error_code: classification.errorCode,
    });
    serverLogger.flush(() => fatalExit(1));
  });

  process.on("unhandledRejection", (reason) => {
    const classification = classifyServerError(reason);
    const context = getRequestContext();
    serverLogger.processUnhandledRejection({
      ...(context ? { request_id: context.requestId } : {}),
      error_type: classification.errorType,
      error_code: classification.errorCode,
    });
    serverLogger.flush(() => fatalExit(1));
  });
};
