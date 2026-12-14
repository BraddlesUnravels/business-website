import { AsyncLocalStorage } from "node:async_hooks";

export interface RequestContext {
  readonly requestId: string;
  readonly startedAt: number;
}

const requestContext = new AsyncLocalStorage<RequestContext>();

export const createRequestContext = (): RequestContext =>
  Object.freeze({
    requestId: crypto.randomUUID(),
    startedAt: performance.now(),
  });

export const runWithRequestContext = <T>(
  context: RequestContext,
  operation: () => T,
): T => requestContext.run(context, operation);

export const getRequestContext = (): RequestContext | undefined =>
  requestContext.getStore();
