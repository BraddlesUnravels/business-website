---
id: "async-and-reliability"
title: "Concurrency, retries and resource handling"
description: "Keep operations consistent under timeouts, cancellation and partial failure."
applies_when:
  ["Adding asynchronous work", "Changing retries, side effects or performance"]
related: ["database", "application-security", "testing"]
references:
  [
    "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
  ]
---

# Concurrency, retries and resource handling

- Prefer `async/await` for ordinary orchestration. Run operations together when their dependencies, shared state and failure behaviour make it safe. Bound concurrency according to downstream capacity.
- Give remote calls a timeout appropriate to the operation. Propagate cancellation where supported. Release owned connections, streams, timers and temporary resources on success, failure and cancellation.
- Retry transient failures within a bounded attempt or time budget. Use backoff and jitter where repeated clients could overload a dependency.
- Treat a timeout on a write as an uncertain outcome. A remote service may have committed the change before its response was lost. Establish idempotency or reconcile the outcome before retrying.
- Catch an error where the code can recover, translate, clean up or add meaningful context. Preserve the underlying cause for diagnostics.
- For a material performance change, measure the same representative workload before and after. Verify ordering, precision, permissions and response semantics after optimisation.
