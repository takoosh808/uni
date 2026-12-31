# FOUNDATION-001 · Local workspace

Milestone 0. The user approved the provisional stack and local foundation. Lead owns integration. Builder owns implementation. Independent tester and adversarial reviewer set checks before inspection. Current PRD is the local uncommitted decision set through Q328. No Git remote, base commit, work branch or PR exists. Windows, Node 24.24.0, npm 11.21.3 and Corepack 0.37.0.

## Scope

React, Vite, strict TypeScript and a replaceable Canvas/WebGL renderer. Provisional later components include a modular monolith, separate workers, PostgreSQL with pgvector and MiniLM. Compare Louvain and Leiden as graphs evolve. No infrastructure provisioning, production cutoffs, participant recruitment or deployment. Prototype approval remains required under Q304.

## Local verification

The user selected pnpm workspaces and the TypeScript compiler API for import checks. Use Node 24.24.0 and pnpm 10.34.10 in a clean copy. Run `pnpm install --frozen-lockfile --strict-peer-dependencies --ignore-scripts` twice. Check that the lockfile and dependency graph remain unchanged. Run `pnpm check`, then `pnpm --filter @uni/web exec vite preview --host 127.0.0.1` and open the displayed local URL. Expect a single main region labeled by its content, “uni workspace fixture”. Stop the preview with Ctrl+C. There is no production service or participant data.

See the [human relevance review specification](relevance-review.md) for F4. The tester independently specified clean installation and browser rendering, strict compile failures, valid public imports, invalid deep imports, layer checks, cycle detection and diagnostics. The reviewer separately specified failures for dependency drift, skipped tests, unresolved aliases masquerading as boundary violations, incorrect graph direction and missing controls.

## Local acceptance criteria

| Criterion | Approved requirements | Observable check | Status |
| --- | --- | --- | --- |
| F1 | Q241, Q243, Q260–261, Q266 | Clean isolated install and repeat, compare lockfile and dependency graph, review dependencies and build the web workspace | Local pass on attempt 2 |
| F2 | Q240–241, TS1–TS5, R1–R3 | Type-check and lint source and tests. Verify positive and negative fixtures for each rule | Local pass on attempt 2 |
| F3 | Q265, A1–A2 | Resolve type and value imports through TypeScript. Accept public roots and relative internals. Reject deep imports, forbidden layers and cycles across import forms | Local pass on attempt 2 |
| F4 | Q199–200, Q210–215 | Review the research specification for dataset separation, measurement scope, open approvals and privacy tests | Local pass on attempt 2 |

Before publication require the [team checks](agent-team.md), [quality gates](criteria/quality-gates.md), independent tester and reviewer verdicts against one candidate commit, documentation checks and repository tests. No candidate has been submitted. Remote checks and [Copilot review](copilot-review.md) remain pending. GitHub target, access and budget are open under the [audit](audit.md).

## Verification history

Work stayed local. Candidate commits exist in isolated temporary Git repositories only. The shared repository has no base commit or remote. The lead used Node 24.24.0 and pnpm 10.34.10 on Windows. Each candidate was built from a clean checkout with lifecycle scripts disabled, strict peer checks and a frozen lockfile. Graph comparisons parse pnpm JSON because key order can change between reads.

| Attempt and temporary commit | Lead checks | Independent tester | Adversarial reviewer | Disposition |
| --- | --- | --- | --- | --- |
| 0 · 794189540269a00076133134a9bb85805bfbdbf4 | Stable installs. Build, lint, boundaries, 14 tests and docs passed. | F2–4 passed local checks. F1 pending dependency review evidence. | F3 rejected. A feature model could import shared UI or take a UI export through a barrel. | Rejected. Recorded Q266 review. Builder classified shared layers, followed exports and added regression cases. |
| 1 · 6ed4c1c8c45e4bdf203c78a025129bfdd57d4959 | Stable installs. Workspace and clean checkout passed 15 tests and full checks. | F1–4 passed locally. | F1, F2 and F4 passed. Both original violations blocked. F3 rejected a valid primitive imported through a mixed wildcard barrel. | Rejected. Require both the allowed primitive and the forbidden UI export to be tested. |

One reviewer install and build ran in the working directory after a failed clone. The lead verified source and lockfile bytes against the frozen candidate. The reviewer excluded that run and repeated verification in isolation.

## Attempt 2 · Local pass

Candidate `1fb2d78e2bd915de1b8ced127ebeea279d3d28b6` in the temporary repository. The builder reproduced the false rejection and switched the checker to TypeScript symbol origins. Regression coverage includes explicit, wildcard, cyclic, aliased and ambiguous exports. The lead verified all 113 workspace files against the snapshot before appending this record. Two offline frozen installs preserved lockfile bytes and parsed dependency graphs. Full check exited 0 with 16 tests passed, zero skipped and 437 documentation links.

- Independent tester passed F1–4. Edge showed one main region at 375 and 1280 px. All 18 lint rules fired on negative source and test examples, as did TS7006, TS2322 and TS2375. Mixed exports allowed the primitive and rejected the UI component. Deep imports, forbidden layers and cycles failed as expected.
- Independent reviewer passed F1–4. Repeated the frozen installs and complete checks. Independently confirmed that direct, named and wildcard UI imports fail and legitimate types pass.
- Lead verdict is local pass only. [Dependency review](technology-evidence.md) records the ESLint support issue. F4 covers the written specification only. No participant study occurred.

CI, design tokens, further milestone evidence, a reviewed repository commit and remote checks remain open. Publication is blocked pending repository, base, access and automation decisions. No PR, merge or deployment.