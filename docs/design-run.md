# DESIGN-001 · Local design preview

Milestone 0. Scope approved for local design tokens and a responsive preview using the [visual guide](../uni-graph.png). Base 52ef85f63a34a23be68dbd53d51760e9f13b4a34 in an isolated temporary worktree on design-preview. No publication. Lead owns integration, preview_build implementation, preview_test independent checks and preview_review adversarial checks.

| ID | Requirement | Expected observation |
| --- | --- | --- |
| D1 | Q149, Q301 | Reusable neutral colors, type, spacing and line values. Compare the serif title, five labels, three groups and selection with the guide at desktop and narrow widths. |
| D2 | Q147–148 | Graph and list convey the same selected thought and connections. Keyboard users can change view. Focus hides peripheral context and can restore it. No clipped or overlapping labels. |
| D3 | Q150, Q303 | Explicit sample labeling. No backend, external resources, research events, publication, persistence or animation at rest or under reduced motion. |
| D4 | Q240–241, Q265, Q307–309 | Frozen install, full pnpm check and independent browser tests from the same clean revision. |

Preview only. The sample shows the selected neighborhood. Account, publishing, search, graph navigation and bloom behaviors are outside this design preview. Q152 participant targets and Q304 prototype approval remain open. No product readiness or production renderer claims.

Use Node 24 and pnpm 10.34.10. Run `pnpm install --frozen-lockfile --ignore-scripts --strict-peer-dependencies`, `pnpm check` and `pnpm --filter @uni/web exec vite preview --host 127.0.0.1`. Append `#preview` to the local URL. Inspect desktop and phone layouts, use Tab and Enter to change views and toggle focus, then reload to reset. Stop the local server with Ctrl+C. Apply [team rules](agent-team.md) and [quality gates](criteria/quality-gates.md) before publication.

## Local evidence · Attempt 0

Temporary candidate 63283443539db4bc48b148355a937596f4a00354. The lead, independent tester and adversarial reviewer passed D1–D4 locally. Frozen installs and full checks passed, including 17 tests. Edge checks covered 320×568 through 1586×992, keyboard toggles, graph and list relationship parity, reduced motion, resting stability and absence of external requests or stored state. On short screens the footer can require vertical scrolling. At 390×640 two padded boxes intersected while visible text stayed separate. No remote run, participant validation or prototype approval.

D1 through D4 passed again at 15bc35077270ff0488d3366faf2e96a23cdb0222. Local evidence in dist/design-test, dist/design-review and dist/proto-evidence/design.md.
