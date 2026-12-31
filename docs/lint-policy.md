# TypeScript and React quality rules

Approved policy. The [foundation run](foundation-run.md) tracks verification of the local configuration. The [source notes](lint-sources.md) separate published advice from uni's design choices.

## Organize by functionality

Approved layout, using illustrative feature names pending the PRD

    src/
      app/                     composition and routing
      features/
        field/
          index.ts             public exports
          model/               graph rules and domain types
          ui/                  React views
          data/                external data adapters
        thoughts/
          index.ts
      shared/                  reusable primitives with no feature imports

Create directories only as needed. Keep tests beside the behavior they exercise. Compose features in app. A feature may use another feature's exported contract through its root only. Keep internal imports relative within a feature. Promote shared code only when its contract is genuinely shared.

## Blocking checks

Use type-aware ESLint for TS and TSX, including tests. Apply React rules to components and hooks. Pin compatible versions and verify these checks with passing and failing fixtures before activation.

| ID | Enforcement | Example rejected |
| --- | --- | --- |
| TS1 | TypeScript strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noEmit | Reading the first matching node without handling absence |
| TS2 | @typescript-eslint/no-explicit-any and no-unsafe-assignment, no-unsafe-member-access, no-unsafe-call, no-unsafe-argument, no-unsafe-return from the same plugin | Using unvalidated JSON typed as any to build a graph |
| TS3 | @typescript-eslint/switch-exhaustiveness-check with considerDefaultExhaustiveForUnions false | Adding a union variant without handling it explicitly in a switch |
| TS4 | @typescript-eslint/no-floating-promises with ignoreVoid false and @typescript-eslint/no-misused-promises with checksVoidReturn true | Discarding an asynchronous save in a click handler without handling rejection |
| TS5 | @typescript-eslint/ban-ts-comment banning ignore and nocheck. Use expect-error only in approved negative type tests. Record expected failures in test names and assertions. | Suppressing a production type failure |
| R1 | react-hooks/rules-of-hooks and react-hooks/exhaustive-deps | A conditional useState or an effect reading a stale field ID |
| R2 | react/jsx-key and react/no-array-index-key | Using list position as the key for reorderable thoughts |
| R3 | jsx-a11y/alt-text, control-has-associated-label, click-events-have-key-events and no-static-element-interactions | An unlabeled icon button or click-only div |
| A1 | Resolved import graph check across aliases, relative paths, re-exports and literal dynamic imports | Importing another feature's internal data adapter or importing a feature from shared |
| A2 | Dependency graph check for cycles between features, imports from app into lower layers, and model imports of React, UI or data adapters | A graph scoring function importing a React hook |

For A1 and A2, resolve the actual target through TypeScript. Include type imports in boundary checks. Test both an allowed public import and a forbidden deep import through an alias. Choose the graph checker before implementation. Do not label these rules active until the fixtures demonstrate enforcement.

## What requires independent verification

- Agents must never add justification comments to source, tests or configuration. Review newly added comments in the diff. Remove any such prose and apply the PR-only rule in AGENTS.md. Prefer expressive names and tests. Tool directives carry only required syntax. Keep exception approvals outside code. Do not flag legal notices or API contracts merely for being comments. A syntax-only rule cannot reliably judge prose intent.

- Use discriminated unions for mutually exclusive states. Test that invalid combinations fail type checking and valid combinations compile. Exhaustiveness alone cannot identify a poorly modeled state.
- Treat external input as unknown and validate at the boundary. Exercise malformed data and unauthorized access in runtime tests.
- Use keyboard interaction tests for the graph and measure rendering on an approved dataset. Lint alone cannot prove usability or performance.
- Require scoped approval and a type test for any unavoidable explicit any in a generic constraint. Block blanket disables, unexplained suppressions and unused directives. Changes to checks or exclusions need explicit approval.

## Prevent a repeated defect

1. Record two examples, identify the common cause and find other affected callers. Distinguish a repeated defect from retrying one failed command.
2. Prefer removing the invalid state or centralizing the boundary. Use an existing lint rule for a detectable code pattern. Use a runtime invariant or regression suite when the failure depends on behavior. Write a custom rule only if existing checks cannot express the pattern.
3. Show that both old examples fail and a legitimate neighboring case passes. Give actionable diagnostics and test exemptions. Fix affected callers in scope. Seek a decision before expanding scope across features.
4. If the issue requires judgment, document the counterexample and request review of the proposed safeguard. An unexplained one-off fix cannot close a repeat finding.

Example: if two features independently accept malformed node IDs, validate IDs at the shared input boundary, test both malformed payloads and a valid one, and prevent imports bypassing the adapter. Avoid duplicating the same check in each view.
