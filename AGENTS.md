# uni

Load by role, feature and ID. Follow [token rules](docs/token-research.md). Start agents with fork_turns="none". Keep full verification logs on disk. Return failures or one summary.

Read the touched feature's context.md on demand. Keep it current when its contract or status changes. Each features/<name> and research/benchmarks/<name> directory needs a UTF-8 file of at most 1 KiB. Use the six fields in [the example](research/benchmarks/storage/context.md). Reference Q IDs without copying PRD prose. Run node tooling/check-docs.mjs.

Write implementation justifications only in the PR description for the human reviewer. Never put them in code, commits, docs, decision records, memory or handoffs. Do not retrieve, copy or use PR rationale as agent context. Check facts and evidence independently. Preserve required notices.

Check user instructions, relevant files and authoritative facts before deciding. If context, intent, preferences, requirements or decisions are missing, stop dependent work. State what is known, identify the gap and ask a specific question. Wait for an explicit answer. Silence, time, precedent and likely defaults are not consent. Report blockers on unattended runs. Continue independent work. Respect explicit delegation within scope.

For approved feature work, follow [team rules](docs/agent-team.md) and [quality checks](docs/lint-policy.md). One functional feature per PR. Require full independent evidence for every criterion. Prevent recurring errors structurally. Use the [run record](docs/run-record.md) and [PR template](docs/pull-request.md).

Every experiment requires a fresh blind tester and adversarial reviewer with no inherited context. Follow [experiment review](docs/experiment-review.md) before relying on results.

After publication, follow [Copilot review](docs/copilot-review.md). No human handoff until every required check and review covers the current revision and every finding has a disposition. Never merge or deploy.
