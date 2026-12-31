# Approved controls on API work

Scope covers browser traffic, programmatic clients, internal workers and paid providers. No runtime controls exist yet. Choose numeric budgets after measuring legitimate bursts and maximum cost per operation.

## Bound each stage

1. Serve cached public graph tiles and precomputed connections where possible. Never put private results in a public cache. Scope other entries to identity, access and revision. Recheck authorization before returning results.
2. At the edge, cap body size, request rate and concurrent connections. Combine anonymous session and network limits. Escalate suspicious traffic to an accessible challenge. Shared addresses are not identities.
3. Enforce per-user, workspace, route and global quotas on the server. Give cheap reads and expensive writes separate pools. Bound pagination, traversal depth, node and edge counts, query duration, response bytes, upload sizes and import fan-out. Debounce searches and cancel stale work. Treat client measures as conveniences.
4. Keep paid credentials server-side. Estimate the maximum billable work for each operation from enforced token, item and call limits. Atomically reserve capacity across all applicable budgets in a shared durable ledger before dispatch. Deny new paid work if reservation fails or capacity is unknown. Reconcile actual usage and retain unresolved reservations until confirmed. Count automatic retries and scheduled tasks too.
5. Coalesce identical authorized work. Bind an idempotency key to the principal, operation and payload. A bloom replay reads existing edges. Recompute only when relevant inputs or model versions change. Bound job queues, worker concurrency and total attempts. Deduplicate downstream events and prevent cycles. After ambiguous provider timeouts, reconcile before retrying.
6. Use provider hard limits where available, a separate global stop switch and spend alerts. Protect capacity for ordinary users. Monitor accepted work, rejections, queue age, cache hits and spend without logging thought text.

## User experience

For caller limits return HTTP 429 with Retry-After. For shared service outages use an explicit temporary unavailable state. Preserve drafts and acknowledged submissions. Display pending discovery only for accepted jobs. Never queue unlimited deferred work or label a throttled bloom as having no connections.

## Required evidence

Use isolated fixtures, fake time and a metered provider stub. Verify concurrent reservations across workers never exceed the configured allowance. Confirm one logical submission causes one billable operation when supported, retries stop, stale access cannot read cached results, and a new session cannot bypass the global ceiling. Verify normal use recovers after limits reset. Measure cold and warm latency separately, including rejection rates.

Budget reservations bound covered operations. They cannot guarantee the total cloud invoice. Verify provider billing semantics, infrastructure caps and alert delivery separately.

[OWASP API resource limits](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/) · [HTTP 429](https://www.rfc-editor.org/rfc/rfc6585#section-4) · [Example of best-effort gateway quotas](https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-api-usage-plans.html)
