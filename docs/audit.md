# PRD consistency audit

Independent reviewers checked decision coverage and conflicts. The local checker verifies IDs and references. Neither review certifies product behavior.

## Corrections incorporated

- Q142 and Q283 distinguish saved content from pending or failed discovery.
- Q151 adds five simplicity questions to the [PR template](pull-request.md).
- Q211 and Q213 cover declining participation without penalty and sample-size planning.
- Q263 and Q266 retain factual contracts only. The latest PR-only instruction supersedes architecture rationale in documentation.
- Q270–279 and Q326–328 now reflect approval. Milestone exits and criteria files are present.

## Decisions and evidence still needed

| Before | Outstanding issue | IDs |
| --- | --- | --- |
| Guest flows | Decide how anonymous exploration satisfies adult-only launch requirements, how long guest drafts persist and whether they transfer at sign-in. | Q27, Q44, Q97, Q98, Q135, Q138, Q188 |
| Ingestion | Verify eligible material, source terms, processing and removal obligations. Apply Q231 ranking and verify both permissions before featuring anyone. | Q192, Q203, Q231 |
| Research | Approve labels, baseline, denominators, minimum sample sizes, thresholds, consent, retention and ethics review before applicable studies. | Q199, Q200, Q209–217 |
| Stack selection | Benchmark candidate frameworks, stores, models and renderers. Confirm cost ceilings, infrastructure and providers. | Q240–259, Q326 |
| Scoring | Define test devices, network, sample sizes, frame tolerance, availability denominator and feature-specific evidence. Split field measurements from prototype checks. | Q152, Q270–280, Q305–310 |
| Automation | Public target [takoosh808/uni](https://github.com/takoosh808/uni) exists. [CI](../.github/workflows/ci.yml) uses a standard Ubuntu runner on pull requests and manual dispatch. Verify hosted checks and confirm other automation budgets. Verify agent input filtering and current-head Copilot review. PR-only guidance does not create an access boundary for integrations. | Q311–322 |

Block dependent work only. Keep MVP exclusions in [the milestone plan](prd/16-mvp.md). Confirm open scope before promoting any long-term capability into a milestone.

Run `node tooling/check-docs.mjs` for local checks. Compare any future changes to the approved decisions before enabling automated delivery.
