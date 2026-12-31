# Independent experiment review

Apply to new experiments and retrospective checks of existing pilots. The builder runs the experiment. Assign a separate blind tester and adversarial reviewer, each in a fresh session with no inherited messages (`fork_turns="none"`).

1. Give both agents only approved requirements, neutral scope, access limits and their own role. Withhold the implementation, results, builder reasoning, recommendations, expected outcomes, previous verdicts and each other's work. Each independently records checks and failure criteria before opening experiment files. Preserve those records.
2. Freeze the candidate by commit or a digest of the benchmark files. Give the tester inputs and runnable interfaces to exercise independent cases. Give the reviewer the same candidate to challenge assumptions, leakage, metrics, omissions and interpretation. Inspect recorded claims only after criteria are fixed. Never use PR rationale.
3. Record evidence, limitations and separate verdicts for each pilot against the frozen candidate. Distinguish arithmetic checks, source inspection, reruns and independent tests. Missing checks stay open. Keep results provisional until both roles support the stated claim and every finding has a disposition.
4. Reproduce failures, repair and add regression coverage where feasible. Repeat independent review on changed experiments with fresh agents. Do not promote exploratory comparisons to production decisions without approval.

For approved feature work the [team rules](agent-team.md) also apply.
