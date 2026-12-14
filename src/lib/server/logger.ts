import pino from "pino";

export type ServerLogLevel = "debug" | "info" | "warn" | "error";

export type ServerErrorType =
  | "Error"
  | "TypeError"
  | "RangeError"
  | "ReferenceError"
  | "SyntaxError"
  | "URIError"
  | "EvalError"
  | "UnknownError"
  | "NonError";

export type ServerErrorCode = "INTERNAL_ERROR" | "UNKNOWN_ERROR";

export interface HttpRequestContext {
  request_id: string;
  method: string;
  route: string;
  outcome: "response_returned" | "request_failed";
  status_code?: number;
  duration_ms: number;
}

export interface ErrorContext {
  request_id?: string;
  error_type: ServerErrorType;
  error_code?: ServerErrorCode;
}

const safeEmit = (emit: () => void): void => {
  try {
    emit();
  } catch {
    // A logging failure must allow the app to continue.
  }
};

const pinoInstance = pino({
  level: "info",
  base: { service: "business-website" },
  messageKey: "message",
  timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
  formatters: {
    level: (label) => ({ level: label }),
  },
});

export const serverLogger = {
  serverStarted(port: number): void {
    safeEmit(() =>
      pinoInstance.info(
        { event: "server.started", context: { port } },
        "Server started",
      ),
    );
  },

  httpRequest(
    level: "info" | "error",
    context: HttpRequestContext,
  ): void {
    safeEmit(() =>
      pinoInstance[level](
        { event: "http.request", context },
        "HTTP request handled",
      ),
    );
  },

  serverError(context: ErrorContext): void {
    safeEmit(() =>
      pinoInstance.error(
        { event: "server.error", context },
        "Server operation failed",
      ),
    );
  },

  actionFailure(requestId: string, diagnosticCode: "DEMO_ACCESS_LINK_UNCONFIGURED"): void {
    safeEmit(() =>
      pinoInstance.error(
        {
          event: "action.failure",
          context: {
            request_id: requestId,
            diagnostic_code: diagnosticCode,
          },
        },
        "Demo action unavailable",
      ),
    );
  },

  processUnhandledRejection(context: ErrorContext): void {
    safeEmit(() =>
      pinoInstance.error(
        { event: "process.unhandled_rejection", context },
        "Unhandled rejection",
      ),
    );
  },

  processUncaughtException(context: ErrorContext): void {
    safeEmit(() =>
      pinoInstance.error(
        { event: "process.uncaught_exception", context },
        "Uncaught exception",
      ),
    );
  },

  flush(callback?: () => void): void {
    try {
      pinoInstance.flush(callback);
    } catch {
      callback?.();
    }
  },
};
