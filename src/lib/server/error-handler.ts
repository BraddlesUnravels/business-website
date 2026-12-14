import {
  AbortMessage,
  ServerError,
} from "@builder.io/qwik-city/middleware/request-handler";
import {
  serverLogger,
  type ServerErrorCode,
  type ServerErrorType,
} from "./logger";
import { getRequestContext } from "./request-context";

export type SafeErrorResult =
  | { kind: "control_flow"; preserve: true }
  | { kind: "intentional"; preserve: true }
  | { kind: "unexpected"; status: 500; message: "Internal Server Error" };

export const classifyServerError = (
  thrown: unknown,
): { errorType: ServerErrorType; errorCode: ServerErrorCode } => {
  try {
    if (thrown instanceof TypeError) {
      return { errorType: "TypeError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof RangeError) {
      return { errorType: "RangeError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof ReferenceError) {
      return { errorType: "ReferenceError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof SyntaxError) {
      return { errorType: "SyntaxError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof URIError) {
      return { errorType: "URIError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof EvalError) {
      return { errorType: "EvalError", errorCode: "INTERNAL_ERROR" };
    }
    if (thrown instanceof Error) {
      let name: unknown;
      try {
        name = (thrown as { constructor?: unknown }).constructor;
        if (
          typeof name === "function" &&
          typeof (name as { name?: unknown }).name === "string"
        ) {
          const constructorName = (name as { name: string }).name;
          if (constructorName === "Error") {
            return { errorType: "Error", errorCode: "INTERNAL_ERROR" };
          }
        }
      } catch {
        return { errorType: "UnknownError", errorCode: "UNKNOWN_ERROR" };
      }
      return { errorType: "UnknownError", errorCode: "UNKNOWN_ERROR" };
    }
  } catch {
    return { errorType: "NonError", errorCode: "UNKNOWN_ERROR" };
  }
  return { errorType: "NonError", errorCode: "UNKNOWN_ERROR" };
};

export const isAbortMessage = (thrown: unknown): thrown is AbortMessage => {
  try {
    return thrown instanceof AbortMessage;
  } catch {
    return false;
  }
};

export const isServerError = (thrown: unknown): thrown is ServerError => {
  try {
    return thrown instanceof ServerError;
  } catch {
    return false;
  }
};

export const handleUnexpectedError = (thrown: unknown): SafeErrorResult => {
  if (isAbortMessage(thrown)) {
    return { kind: "control_flow", preserve: true };
  }
  if (isServerError(thrown)) {
    return { kind: "intentional", preserve: true };
  }

  const classification = classifyServerError(thrown);
  const requestContext = getRequestContext();
  serverLogger.serverError({
    ...(requestContext ? { request_id: requestContext.requestId } : {}),
    error_type: classification.errorType,
    error_code: classification.errorCode,
  });

  return { kind: "unexpected", status: 500, message: "Internal Server Error" };
};
