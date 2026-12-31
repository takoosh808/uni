# uni web benchmark review

**Q270-Q279 approved as revised.** These are targets, not measured performance. Validate provisional numbers before enforcing gates. Stretch goals for LCP, INP and CLS are 1.5 s, 100 ms and 0.05.

## Published guidance

Google recommends the following Core Web Vitals thresholds at the 75th percentile of page loads, separately for mobile and desktop. All three must pass in each group. [Google Web Vitals](https://web.dev/articles/vitals)

| Question | Proposed target | Field observation |
| --- | --- | --- |
| Q270 | Largest Contentful Paint ≤ 2.5 s | Record the final LCP for each eligible page load. |
| Q271 | Interaction to Next Paint ≤ 200 ms | Use one INP value per interacting page visit. Report visits without qualifying interactions separately. |
| Q272 | Cumulative Layout Shift ≤ 0.1 | Collect the unitless CLS score across the page lifetime, including shifts after initial load. |

Use the web-vitals library and report sample counts, collection dates and route groups. Lab traces can diagnose regressions while field data accumulates. Leave sparse groups unresolved until a minimum sample size is agreed.

## Rendering heuristics

Q273 and Q274 target **60 FPS on desktop and modern mobile**, with **30 FPS as a fallback on supported constrained devices**. Frames arrive roughly every 16.7 ms and 33.3 ms respectively at those rates. Display refresh rate affects the available time. The mobile threshold needs validation on target devices. [Google rendering guidance](https://web.dev/articles/rendering-performance)

Trace panning, zooming, selection and blooming separately on representative hardware. Record refresh rate, presented frame intervals and dropped frames during active motion. Review stalls individually because average FPS can conceal them. Agree on devices, workloads and allowable missed frames before scoring either proposal.

## Product choices

These thresholds and behaviors need validation with uni users and realistic workloads. Browser timing marks can measure application-defined intervals. [W3C User Timing](https://www.w3.org/TR/user-timing/)

| Question | Proposal | Suggested observation |
| --- | --- | --- |
| Q275 | Search p95 ≤ 500 ms | From query submission to the first painted matching result set or confirmed empty state. Decide whether live search includes debounce time. |
| Q276 | Discovery p95 ≤ 2 s | From submission to the first authorized connection ready for display or a confirmed empty result. Include queueing, network and processing. Measure time to first visible result and animation completion separately. A pending state is not a result. |
| Q277 | Visible feedback within 100 ms, local persistence within 250 ms p95 and normal online sync within 2 s p95 | Measure edit to visible feedback separately from local commit and server acknowledgement. Verify the acknowledged revision by reading it back. Exercise reload, offline edits, reconnect, rejected writes and out-of-order replies. |

For search and discovery, report the 95th percentile per flow alongside failures, timeouts and cancellations. Split cold and warm caches and compare network and device groups. Agree on failure handling before evaluating the targets.

Measure cached thought opening within 200 ms p95. Show pending status until the server confirms the current revision. A local database transaction can establish local completion only. [W3C IndexedDB transaction lifecycle](https://www.w3.org/TR/IndexedDB-3/#transaction-lifetime)

## Accessibility standard

Q278 requires **WCAG 2.2 Level AA**. W3C defines conformance, including all Level A and AA success criteria across full pages and complete processes. Evidence for uni remains pending. [W3C conformance requirements](https://www.w3.org/TR/WCAG22/#conformance-reqs)

Inventory pages, states and complete flows. Map each criterion to evidence from automated checks and manual keyboard, screen reader, zoom, reflow and other applicable tests. Record failures and reasons for inapplicability.

## Reliability objective

Q279 calls for measurement in private alpha, **99.5% monthly availability in public beta** and **99.9% at public launch** as internal objectives. The service level is a product decision. Google describes how to define a service indicator as good events divided by eligible events. [Google SRE workbook](https://sre.google/workbook/implementing-slos/)

One option is successful eligible user operations divided by all eligible attempts per calendar month. Count timeouts and capture failures before requests reach the server. Define covered operations, success conditions, exclusions, time zone and treatment of missing telemetry. This permits 0.1% failed attempts. A time-based alternative permits 43 minutes 12 seconds of downtime in a 30-day month. Choose the denominator before comparing results.
