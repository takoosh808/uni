# Human relevance review

Milestone 0 · Local specification only. No events, collection, scoring, study or release are authorized here.

## What can reviewers assess?

Under [Q199–200](prd/11-population.md#q199), compare returned concepts with a human-authored, reviewed benchmark. Can reviewers distinguish strong matches and useful interdisciplinary discoveries from misleading connections? Does the system express uncertainty where the evidence is weak? Reevaluate significant changes to search, embeddings, clustering and ranking.

Synthetic illustration only. For “How do trees cool streets?”, a reviewer could examine shade, evaporative cooling and the phrase “cool colors”. What evidence connects each result to street temperature? This example supplies no benchmark judgments.

## Candidate measurements awaiting approval

One possible unit is a returned concept for a benchmark question. Among eligible, reviewed units, precision could be the fraction judged relevant. Coverage could be the fraction of distinct eligible reference concepts retrieved for that question. The first denominator counts reviewed returns and the second counts reference concepts.

Report relevance, precision, coverage, diversity, serendipity, explainability, fidelity and appropriate restraint separately. Include obvious and unexpectedly useful discoveries. Which eligibility rules, result depth, labels, reviewer instructions, disagreement process, duplicate handling, missing judgments, empty denominator treatment, aggregation and thresholds apply? Which definitions and denominators apply to each measure? All remain open.

## Collection boundaries and proposed checks

Apply [Q209–216](prd/12-research.md#q209). No necessary events have been selected. Which events, if any, are essential, who can access each dataset and how long may each be retained? Resolve before collection.

| Future check | Expected observation |
| --- | --- |
| Exercise local review with synthetic inputs while collection is disabled | No research events, persisted judgments or outbound research requests |
| Attempt access with benchmark permission alone | No inherited access to synthetic fixtures, operational telemetry, consented study data or privacy-reviewed releases |
| Supply service acceptance alone, refuse participation or withdraw | No further individual research collection or service penalty. Prior data follows disclosed withdrawal limits |
| Include private content or speculative sensitive fields in a test input | Excluded by default. No speculative sensitive collection |
| Inspect research dashboard access and release outputs | Access restricted, operational latency and cost separate, no automatic release of raw user data, private graphs or identifying histories |

Identifiable or individual-level research requires separate voluntary explicit consent explaining collection, use and withdrawal limits. Obtain appropriate ethics review and additional approval for sensitive studies.

Version evaluation datasets, embeddings, categorization, connection logic, ranking, community weights, clustering and experiments. Keep eligible reproduction metadata within retention limits. Which changes permit direct comparison across versions? Leave comparisons unresolved until rules are approved.

## Study boundary

[Study 001](prd/12-research.md#q217) compares interactive semantic graphs, ranked search and structured lists. Benchmark judgments alone cannot establish participant outcomes. Define relevance, diversity, unexpected usefulness, time to discovery, idea development, comprehension and cognitive load before evaluating improvement. Complete Q213 planning and [independent experiment review](experiment-review.md) before relying on results. Apply Q212 to eligible publication, including limitations and negative or inconclusive findings.
