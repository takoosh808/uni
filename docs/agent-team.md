# uni agent team

Approved operating rules · Automation pending setup

The team takes one approved feature through implementation, independent testing and review. Open one PR, complete remote review, then hand it to a human. Only a human decides whether to merge.

## Before a run

Prioritize quality over speed and token savings. One independently usable feature gets one PR, including its implementation, tests and documentation. Split unrelated behavior before starting. Keep fixes for the same feature on its existing PR.

Check instructions, files and authoritative facts first. The clarification rule covers technical decisions too. If any required choice is unresolved, stop dependent work, state what is known and ask a specific question. Wait for an explicit answer. Silence, precedent and defaults grant no permission. Continue independent work only. In unattended runs report the question as a blocker.

Keep implementation justifications in the human-only Why section of the PR description. Exclude that section from agent inputs, summaries, content briefs and archives. For automated handoffs select structured fields such as revision, scope, criterion results, checks and review metadata. Do not ingest full PR bodies.

The lead records the request, approved PRD revision, applicable criterion IDs, exclusions, base commit, branch, required checks and review evidence in a [run record](run-record.md). Each criterion needs an observable outcome and a way to check it. If a decision is missing, ask a specific question and continue only independent work. An unattended run records the blocker and ends.

Use one owner per change. Check for an existing run, branch and PR using the same change ID before starting. Resume the existing work when authorized. If ownership is unclear, stop before editing. Work in an isolated branch and worktree. Preserve unrelated user changes.

## Four local roles and a second reviewer on GitHub

| Role | Responsibility | Authority |
| --- | --- | --- |
| Lead | Record scope, allocate work, reconcile findings and publish the PR | Owns the run record and Git operations. Cannot waive checks. |
| Builder | Implement the smallest complete change and add regression tests | Sole writer of product code and implementation tests. |
| Tester | Derive scenarios from the criteria before reading the implementation. Exercise user behavior, failure paths and boundaries. | Owns independent tests. Reports expected and observed behavior. |
| Reviewer | Inspect the diff, reproduce key claims and judge the result against the approved design and criteria | Read-only. Records a verdict and findings. Cannot approve their own changes. |

The lead counts as one of four agents. Keep writes separate. A change to shared files goes through the lead for reassignment. If an independent role is unavailable, record the missing review and block publication.

The local reviewer actively tries to disprove acceptance by checking omitted cases, misleading tests and regressions outside the happy path. GitHub Copilot independently reviews the published changes for security concerns. Neither substitutes for the other or for human approval.

## One change through the team

1. **Plan.** The lead maps every approved criterion to a check. The tester can design cases while the builder implements. Protect the approved criteria, test expectations and release checks from unilateral edits.
2. **Freeze.** The lead combines the work, inspects the diff and records the candidate commit. Tester and reviewer examine that same revision independently in clean environments. Neither edits the candidate during verification.
3. **Verify.** Run the agreed build, static checks, tests and regressions. Record commands, versions, exit codes and artifacts. For visual changes, capture the agreed screen states and compare them with the approved reference. For permissions changes, exercise allowed and denied access. For graph changes, check that rendered links match known fixture data. Use the applicable approved criteria.
4. **Decide.** Both independent verdicts must pass. A failure includes reproduction steps, expected and actual results, and an owner. Conflicting verdicts require reproduction. An unresolved dispute blocks release. A skipped, flaky, missing or inconclusive required check stays open.
5. **Repair.** The builder fixes product defects. The tester fixes demonstrated test defects with reviewer agreement and records before and after results. Never weaken a requirement to get a pass. Reproduce the failure first, add a regression case when feasible, then repeat from freeze. Any changed candidate or updated base invalidates the previous verdicts. Rerun the full required set.
6. **Publish.** After local checks pass, open or update the PR without requesting human review. Mark remote review pending in the PR body.
7. **Handoff.** Complete the [Copilot review gate](copilot-review.md) and required remote checks. Report blocked status when evidence is missing. Only hand off the current passing revision. Stop before merge.

## Stop conditions

On the second occurrence of a defect pattern or repeated correction, compare both cases and identify the shared cause. Search other features for instances. Follow the [prevention policy](lint-policy.md) before accepting another local fix. Retry limits control escalation only. They never lower the quality bar.

Allow one initial candidate and up to three repair rounds per change. Count rounds across restarts. Stop earlier if the same failure survives two attempted fixes, if a required dependency is unavailable, or if a fix requires a product decision. Record the last candidate, evidence, attempted fixes and the smallest question needed to resume. A human can authorize more attempts. Never reset the counter by renaming the change.

## Release conditions

**10/10 is binary.** Freeze applicable IDs and approved exclusions before implementation. Require full passes for every applicable ID, independent tester evidence and reviewer confirmation per ID on the same commit. No averaging, partial credit or self-exemptions. Missing evidence or disagreement blocks publication. Reopen the decision if scope changes. Report post-publication status separately.

Use the [PR template](pull-request.md). The tester must follow its manual steps from a clean checkout before publication. Require [feature boundaries and lint checks](lint-policy.md). Unconfigured checks cannot pass.

- Every approved criterion has passing evidence against the current candidate. Compare IDs to the approved list to catch omissions. An empty list cannot pass.
- Every required pre-publication check passed. Both independent verdicts name the current commit. No unresolved defects, out-of-scope edits, sensitive data or unreviewed changes remain.
- Confirm the target repository, base branch, current base commit and publishing access. Push only the reviewed branch. Confirm its remote head matches the reviewed commit before opening the PR. Reuse an existing PR after a retry.
- Include the scope, criterion results, reproduction commands, screenshots where applicable, risks and rollback instructions. Keep credentials and private uni content out of artifacts. Use synthetic examples.
- Checks that can only start after a PR opens are listed separately. Never claim they passed while pending. A failure blocks readiness and returns to repair within the same budget. Human-requested changes also require renewed verification. Never merge, deploy or enable automatic merge.

## Remaining decisions

Use the [PRD](PRD.md) and [quality gates](criteria/quality-gates.md). Keep run evidence outside the candidate commit so recording a verdict does not change the revision it covers.

The [graph mockup](../uni-graph.png) guides visual hierarchy and legibility. Capture screenshots of deliberate departures. Pixel differences alone do not fail review.

Before automation, choose the implementation trigger, ticket tracker, GitHub repository, orchestrator, runner, durable evidence storage and access controls. Define how ownership is acquired atomically and how interrupted runs resume.
