# Retrospective pilot review

Candidate SHA-256 `c7180d8c5189a513cf05c90a1d2c12906314e4a854325386174f9225113b87bc` covers all eight folders and shared files under research/benchmarks. No Git commit exists. Run `node --test --test-isolation=none tooling/benchmark-evidence.test.mjs` to print the local digest and check saved clustering summaries and confidence counts. This check alone cannot certify a review.

## Criteria before inspection

The blind tester and adversarial reviewer started separately without conversation history. Each submitted criteria before receiving access instructions for the frozen files. This is procedural isolation in a shared workspace. Neither agent designed the original experiments. Review is retrospective.

| Pilot | Blind tester | Adversarial reviewer |
| --- | --- | --- |
| Web | Equivalent production builds and separate field checks for Q270–271 | Comparable content, production workload, timing boundaries and exclusions |
| Storage | Create, revise, link, restrict, reopen and compare two viewers' history | Challenge authority, permissions, history and operational claims |
| Vector | Independently compute exact eligible neighbors and handle ties | Match metrics, filters, queries and recall. Check insufficient hits, builds and updates |
| Traversal | Enumerate cycles, diamonds, isolates, depth and restricted links | Challenge duplicate paths, hubs, hidden intermediates and engine equivalence |
| Render | Check visible output, selection, keyboard, focus, resize, motion and restoration | Compare work and interactions. Separate frame submission, display and responsiveness |
| Embeddings | Test disagreement, paraphrases, misleading overlap, bridges, abstention and revisiting. Check each Q200 dimension | Challenge label independence, calibration boundaries, signal isolation, coverage, false links and unsupported UI claims |
| Clustering | Check assignment validity, label invariance, isolates, ambiguity, recovery and seeds | Challenge planted structure, bridges, noise, stability and scoring independence |
| Layout | Check finite coordinates, movement, overlap, settling and restoration after edits | Challenge immobility as a quality proxy. Compare identical edits and motion behavior |

Both roles distinguish tested fixture behavior from production readiness. Cross-cutting checks cover versioning, reproduction, timing, omissions and recovery claims under Q215 and Q258–259. Missing product evidence remains open.

## Original snapshot verdicts

The lead verified the original digest before and after inspection. The tester ran all eight suites in temporary copies under Node 24.24.0. Browser checks used Edge and loopback. The reviewer inspected sources and saved evidence separately. Conclusions below are limited to these fixtures.

| Pilot | Blind test | Adversarial review and disposition |
| --- | --- | --- |
| Web | Passed 14 page loads and interactions. Next decoded bytes varied by 79. | Medians reproduced. Keep device-group LCP and INP open. |
| Storage | Five independent cosine checks per size passed. At 10k, HNSW recall varied to .898/.982/.999. | Consistent aggregate counts. Raw query timings and IDs are missing. Leave authorization, history and server behavior open. |
| Vector | Exact engines agreed at both sizes. Five independent cosine checks per engine passed at 10k. | Shared queries and filters verified. Approximate recall varies. Preserve per-query evidence in future runs before relying on tail comparisons. |
| Traversal | Seeded queries, isolates, cycles and hidden intermediates passed. | Query semantics and denominator supported. Dedicated engines and skew remain open. |
| Render | All six screenshot and panning checks passed. | Recomputed callback rates. Unequal projection and one run limit interpretation. Frame content, interaction and accessibility remain open. |
| Embeddings | Reproduced model hashes, rankings and all five policies. Recounted 300 cases each. | Arithmetic passed. Reject the original control labels as definitive. Case 45 conflicts with library fines. See sensitivity review. Human labels, hosted models, relationship signals, waiting UI and revisiting remain open. |
| Clustering | Nonperformance results reproduced. Independently checked 90 small-graph trials and isolates. | Aggregate means passed. Ranking reverses by graph size. Report strata and 18 underlying graphs. No universal winner. |
| Layout | Deterministic coordinates and additional insertion passed. | Pooled counts verified. Initialization, damping and iteration counts differ. Limit comparisons to those configurations. Restoration and reading stability remain open. |

The local reruns do not establish field reliability, lifecycle recovery or production readiness.

## Sensitivity and size breakdown review

Previous candidate `56fed9e80834865675e14a66edd2f7d3defb9bcc7315d00e283eb198bf21ee2f` includes unchanged original outputs. The new evidence covers [the sensitivity check and size breakdown](../research/benchmarks/README.md).

Two fresh agents set criteria independently before opening the changes. The tester required corpus-wide control screening, no leakage, explicit populations, complete strata and reproducible counts. The reviewer challenged shortcuts, held-out exclusions, subgroup reversals, misleading coverage and generalization. The tester read only the fixture before screening 90 controls against 30 statements. Only case 45 was a high-confidence conflict. Several cases share a subject without addressing the claim. No human adjudication occurred.

- Blind tester passed the scoped claims. Independently fit and scored 150 fold evaluations across both variants, verified all four methods' control counts and reconstructed 60 graph values from 270 unique trials.
- Adversarial reviewer passed the scoped claims. Independently refit 75 exclusion trials and verified all five totals, 60 graph values and six subgroup comparisons. The remaining keep-pairs control error moved from case 45 to case 71 after refitting.
- Both used saved rankings and graph rows for this follow-up. The original tester reran the underlying models on the first snapshot. The exclusion is exploratory. No production cutoff or stack is approved.

## Q256 matched projections

Current candidate `e77fd7fcf15bd4e348014c9f13e4ba900ba7cde1f6be0f61f6eca1253f2827c1`. [Raw trials](../research/benchmarks/render/matched.json) from one Windows PC with Node 24.24.0 and headless Edge 159.0.4402.78. In an isolated copy of research/benchmarks run npm ci, enter render and run node repeat.mjs rerun.json.

Median callback Hz (range) across six orders per synthetic tree, 35 intervals per trial after warmup. The raw fps field measures requestAnimationFrame cadence.

| Nodes | Canvas | Cytoscape | Sigma |
| --- | --- | --- | --- |
| 1,000 | 165.02 (164.86 to 165.09) | 56.095 (54.5 to 61.46) | 164.94 (164.71 to 165.09) |
| 10,000 | 26.2 (24.07 to 30.56) | 15.49 (15.2 to 16.14) | 98.765 (90.25 to 108.93) |

Both roles fixed criteria independently before inspection. Frozen inputs SHA256 de85977b425c8737bb9ebafdb825f8252f47820d86e14cc55e8c1dce16d5307b over package-lock.json, package.json, render/matched.js and render/repeat.mjs concatenated in order.

- Blind tester passed the scoped results. Recomputed 36 trial metrics and exercised all three renderers with 17 nodes at offsets 0, +33, -31 and 0.
- Adversarial reviewer passed the scoped results. Recomputed all trial metrics and 108 settled bounds checks. Sampled projected centers on a separate 137-node fixture at -31, +19 and 0.

Early trials overlapped local installation and checks. Load, caches and power state were uncontrolled. Setup work varies. Settled bounds and centers matched within tolerance but ink coverage varied. Neither review repeated the complete timing run. Displayed frames, individual edge parity, other devices, accessibility and renderer selection remain open.
