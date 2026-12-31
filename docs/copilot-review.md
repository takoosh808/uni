# Copilot security review

Required after PR publication. This is a defensive code review. It provides no runtime penetration-test coverage. No new runtime security suite is added. Existing approved feature tests remain required.

## Activation on GitHub

1. Confirm repository admin access, Copilot review eligibility, applicable policies and usage availability. Include the [review instructions](../.github/copilot-instructions.md) in the repository and enable custom instructions for review.
2. In Settings → Rules → Rulesets, create an active branch ruleset targeting the approved PR base. Enable automatic Copilot code review and **Review new pushes**. Keep Copilot in comment mode. Use a non-draft PR for the review stage. Check for overlapping personal or organization settings.
3. Verify on a real feature PR that review starts automatically. On a subsequent changed head verify a fresh review is requested and the earlier verdict cannot satisfy handoff. Record the review links and commit IDs. A configured rule alone is insufficient evidence.

## Lead's decision

- Compare the current PR head SHA with the locally tested commit and the commit ID of a completed GitHub Copilot review. Verify reviewer identity via GitHub metadata. A request, pending review, summary comment, failed run or stale review is insufficient. A completed review with zero findings counts if its revision is verifiable.
- Inventory all findings across rounds, including outdated threads. Link each to a disposition. For a confirmed issue, record the fix and passing regression evidence. For a duplicate, link the resolved original. For a false positive, provide evidence and independent local reviewer confirmation. Disputed or deferred findings block handoff.
- A code change restarts local verification and requires fresh remote checks and review on the same PR. Use the existing repair budget. Record triage outside the commit. Check the head and base again immediately before handoff.
- Missing access, quota, review or evidence leaves handoff blocked. Report the reason without repeatedly pushing commits to trigger reviews. Human review and merge authority remain separate.

The lead enforces this rule procedurally until automation exists. GitHub's default comment review does not enforce a required approval. Do not represent this as an installed branch protection check.

[GitHub configuration](https://docs.github.com/en/copilot/how-tos/copilot-on-github/set-up-copilot/configure-code-review) · [Review behavior](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/copilot-code-review) · [Review metadata](https://docs.github.com/en/rest/pulls/reviews#list-reviews-for-a-pull-request)
