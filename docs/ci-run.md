# CI-001 · Public repository checks

Q311 and Q313. Approved target [takoosh808/uni](https://github.com/takoosh808/uni), default branch main. Public code only. Q262 continues to cover the separate private content repository.

Local attempt 0. Branch public-ci from temporary base 52ef85f63a34a23be68dbd53d51760e9f13b4a34, candidate e70092f95811eb970178638fff7ad8f083a6ac50. Lead integrated, preview_build wrote the [workflow](../.github/workflows/ci.yml), preview_test and preview_review checked it separately.

| Check | Local evidence |
| --- | --- |
| Trigger and cost | Pull requests and manual dispatch only. Standard Ubuntu 24.04. No uploads, deployment or larger runners. [GitHub billing](https://docs.github.com/en/actions/concepts/billing-and-usage). |
| Access | Contents read only. No credentials persisted. Lead checked action pins against checkout v6.1.0 and setup-node v6.5.0 tags. |
| Determinism | Node 24.24.0 and pnpm 10.34.10. Frozen lockfile, strict peers, install scripts disabled. Full pnpm check command verified locally on Windows. |
| Verification | Actionlint 1.7.12 passed. Independent tester and reviewer passed local configuration checks. |

The lead verified remote visibility and an empty origin. No push or PR. Hosted Linux execution, current-head checks and Copilot review pending. Publication requires the [team gates](agent-team.md). Never merge or deploy.
