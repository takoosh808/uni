# Token use in the uni agent team

[OpenAI’s Codex subagent guide](https://developers.openai.com/codex/subagents) explains that each agent runs its own model calls and tools. Parallel work can finish sooner while using more tokens. Keep the [team’s independent checks](agent-team.md) and reduce repeated coordination first.

## Approved operating rules

- Start from the assigned feature and its applicable criterion IDs. Find headings first and fetch only relevant sections. Expand scope when dependencies or conflicts require it. Do not concatenate the PRD, decisions, skills or logs into system instructions.
- Keep one copy of standing rules. Avoid adding nested instruction files for ordinary feature documentation. Send each agent a compact assignment with paths and IDs. Link evidence rather than copying transcripts. Never omit a governing instruction or a required verification step to meet a context target.

- Use focused assignments and delegate when independent judgment or parallel work adds value. Keep trivial coordination with the lead.
- Use compilers, linters and test runners for repeatable checks. Run targeted checks while building and all required checks on the final candidate. Prevent recurring failures structurally.
- Preserve independent testing, adversarial review, security review, visual checks and the complete 10/10 requirement. Never trade these for usage savings.
- Keep stable instructions together for prompt caching where supported.

- The lead links the [run record](run-record.md) and gives each role its assignment, applicable criteria, revision and expected evidence. Avoid copying the full conversation into each handoff.
- The tester derives scenarios from the approved criteria before seeing implementation details. The reviewer inspects the complete diff and reproduces key claims independently. Both retain access to all relevant sources.
- Report the commit, criterion, command, expected and observed results, and evidence location. Quote the relevant failure lines and keep the full log available for investigation.
- After a fix, identify the changed commit and unresolved findings. Rerun all required checks and repeat independent verification on the final revision. Prior results help diagnose regressions but cannot certify new code.

## Local execution

Run `node tooling/check-quiet.mjs` with the pinned pnpm on PATH. This runs the full `pnpm check` and retains a unique local log under the system temporary directory. On failure inspect the relevant log section. Preserve required evidence separately before temporary files expire. Do not paste complete logs, images or prior role transcripts into later prompts. Inspect visual evidence directly when required.

The trusted project config requests automatic compaction at 32,768 tokens and a 1,200-token history budget per tool output. After compaction reload the applicable instructions, scope and outstanding criteria from the run record. Do not treat a compacted summary as verification evidence.

## Measuring the effect

Initial UTF-8 budgets are 2 KiB for the root AGENTS.md, 2 KiB per role instruction file, 4 KiB per feature assignment, 1 KiB per routine handoff and 2 KiB per verification summary. Store full evidence separately. Split or narrow oversized inputs without silently truncating requirements. Report any unavoidable exception.

[Codex instruction discovery](https://developers.openai.com/codex/guides/agents-md/) loads a project instruction chain from the repository root to the working directory. The default combined project limit is 32 KiB. Ordinary linked Markdown is outside that chain unless configured as an instruction fallback. Do not use truncation as a cost control.

Record repair rounds, first-pass acceptance, repeat defects, post-approval findings and time to verified PR per feature. Mark unavailable figures explicitly.

Compare similar completed changes with the same checks. Where available, count usage across the lead and all agents, including retries, once each. Track elapsed time, failed checks and reopened findings alongside usage. If only plan usage is visible, report that unit and its limits. [Codex usage and pricing](https://developers.openai.com/codex/pricing) depend on the account and plan.

For direct OpenAI API requests, [prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) can reuse matching prefixes. Put stable instructions first and changing task details last. Check [cached input tokens](https://developers.openai.com/api/docs/guides/prompt-caching/diagnostics) separately from total input. Cache reuse can reduce processing cost without shortening the prompt. It does not establish a savings rate for this Codex team.
