# Local benchmark pilots

Synthetic inputs only. No paid calls. Windows x64, Node 24.24.0, Edge 159.0.4402.78. [Pinned dependencies](package-lock.json). Run one suite at a time. Timings are local observations and may vary under load.

## Reproduce

From the repository root in PowerShell, create a fresh temporary copy. npm requires registry access for uncached dependencies. Browser checks require Edge.

```powershell
$trial = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
Copy-Item -LiteralPath research/benchmarks -Destination $trial -Recurse
Push-Location $trial
try {
  npm.cmd ci --ignore-scripts --no-audit --no-fund
  if ($LASTEXITCODE) { throw 'Install failed' }
  $env:NEXT_TELEMETRY_DISABLED = '1'
  $env:NODE_ENV = 'production'
  node web/compare.mjs
  if ($LASTEXITCODE) { throw 'Web benchmark failed' }
  node storage/run.mjs
  if ($LASTEXITCODE) { throw 'Storage benchmark failed' }
  Set-Location render
  node run.mjs
  if ($LASTEXITCODE) { throw 'Rendering benchmark failed' }
} finally {
  Pop-Location
}
```

Web and render write results.json inside their temporary folders on success. Storage prints JSON to stdout. Check process status before using any copied result.

## Web

[Web fixture and measurements](web/results.json) cover the same client-rendered list of 20 thoughts and a separate loopback API. All 14 loads passed title, selection, error and request count checks. One warmup per app preceded six alternating cold page contexts each.

| Production build | Decoded script bytes per load | Median time to insert result into DOM |
| --- | ---: | ---: |
| Next.js Pages Router with webpack | 356,955 | 189.5 ms |
| Vite | 219,168 | 140.5 ms |

DOM insertion excludes paint. This run does not compare App Router, server rendering, field Web Vitals or a full graph.

## Storage

[Storage measurements](storage/results.json) use in-memory PGlite with pgvector, 64-dimensional random vectors, cosine distance and 20% hidden rows. Per setting, discard ten warmups and measure 100 queries. Assert plan choice, ten unique hits and no hidden IDs. Recall is overlap with the exact top ten across all queries. Each index build may vary.

| Search over 10,000 vectors | p95 | Recall at 10 |
| --- | ---: | ---: |
| Exact | 4.97 ms | Reference |
| HNSW ef_search 80 | 4.73 ms | 90.5% |
| HNSW ef_search 160 | 6.78 ms | 98.8% |
| HNSW ef_search 320 | 11.68 ms | 100% |

At 1,000 vectors exact search took 1.89 ms p95 and every indexed configuration returned full recall. This pilot measures algorithmic agreement in WebAssembly. Semantic relevance, authorization policy, network latency, server concurrency and dedicated database comparisons remain untested.

## Rendering

[Renderer measurements](render/results.json) compare an 800 by 800 viewport, identical seeded nodes and tree edges, horizontal motion and no labels. Treat callback intervals as a scheduling measure. Actual display cadence, representative mobile devices, interaction accessibility and field data remain unverified.

All six runs passed the nonblank image, pan displacement and page-error checks. At 10,000 nodes Sigma recorded 48.94 animation callbacks per second, Canvas 22.83 and Cytoscape 14.19. Sigma projected the same positions across about 20 more pixels. One trial per condition, 35 sampled intervals each. Normalize projection and repeat on target hardware before selection.

## Discovery and retrieval pilots

Run the following suites separately from the root package, each in a clean temporary directory. Use the linked verification instructions per suite.

### Offline text ranking

[Setup](embeddings/context.md) and [per-query results](embeddings/results.json). Eight synthetic English questions each had one intended match among eight visible passages. An exact private match was removed before indexing. Eight more questions had no intended match.

| Method | Correct first | Intended item in top three | Unrelated queries returning a positive score |
| --- | ---: | ---: | ---: |
| TF-IDF | 1/8 | 2/8 | 3/8 |
| MiniLM quantized AVX2 | 8/8 | 8/8 | 8/8 |

MiniLM top scores ranged from 0.42413 to 0.77843 for the matched questions and from 0.08415 to 0.20510 for unrelated controls. No threshold was fitted. These examples favor paraphrases. They do not validate relevance on user submissions. Evaluate abstention separately on held-out human judgments before mapping candidates to bloom edges.

### Bounded traversal

[Reproduction](traversal/README.md) and [results](traversal/results.json). At 100,000 nodes and 400,000 directed edges, SQLite took 0.1102 ms p95 and Graphology 0.0605 ms p95 for distinct visible two-hop destinations. Both passed all 600 measured queries each over three sizes and the separate cycle, convergence and hidden-path checks. The fixed degree was four. Graphology is an in-memory library. The dedicated graph engine comparison remains open.

### Filtered vector retrieval

[Setup](vector/context.md) and [results](vector/results.json). Copy the vector directory including its own lockfile. Both engines ran in memory, PGlite via WebAssembly and LanceDB via native bindings. The seeded 64-dimensional vectors have 64 artificial groups. Hide every fifth item. Compare the same 100 queries per setting after ten warmups. Each query returns ten distinct visible IDs. Recall is unordered overlap with exact pgvector results. Both exact scans agreed on all measured top-ten sets at both sizes. IVF Flat used 64 partitions at 10,000 items and 256 at 100,000.

| 100,000 vectors | pgvector p95 | Recall | LanceDB p95 | Recall |
| --- | ---: | ---: | ---: | ---: |
| Exact | 50.956 ms | Reference | 61.843 ms | 100% |
| 1 partition probed | 1.133 ms | 47.0% | 9.694 ms | 45.5% |
| 8 partitions probed | 2.205 ms | 99.8% | 10.677 ms | 100% |
| 32 partitions probed | 4.738 ms | 100% | 11.695 ms | 100% |

Each engine had one index build per size. The run used sequential clients and includes local binding overhead. The indexed plans were verified. No server load, network, permission-policy integration or production-scale ranking quality was measured. The earlier HNSW pilot used different data. Do not combine its timing or recall with this table.

## Blooming quality

[Offline MiniLM setup](embeddings/context.md) and [per-query results](embeddings/bloom-results.json). The second fixture uses 12 public statements and 48 hidden decoys excluded before embedding. Each of 48 single-topic or negative queries can return its highest-scoring candidate. Six additional exploratory questions intentionally combine two topics and can return two links. Correctness compares against synthetic topic IDs. Opposing statements test retrieval of a related topic, not classification of disagreement.

| Minimum cosine, exclusive | Related questions linked | Opposite views linked | No-match queries incorrectly linked | Two-topic queries with both links |
| --- | ---: | ---: | ---: | ---: |
| 0 | 12/12 | 12/12 | 24/24 | 6/6 |
| 0.314615 | 12/12 | 12/12 | 7/24 | 6/6 |
| 0.50 | 11/12 | 12/12 | 0/24 | 4/6 |
| 0.65 | 5/12 | 12/12 | 0/24 | 0/6 |

The 0.314615 cutoff is the midpoint between the earlier pilot's highest unrelated score and lowest matched score. At 0.50, a question about gallery fees lost the museum link. Timber housing lost its rental link and pollination lost its dietary fiber link. No deployment cutoff has been selected. Test on independently labeled inputs with larger eligible neighborhoods before setting a default.

The fixture supplied the bridge label when choosing the candidate limit. These counts cannot tell us how often a second candidate would add a wrong link to a single-topic query.

## Clustering and layout

[Clustering setup](clustering/context.md) and [300 seeded trials](clustering/results.json). Adjusted Rand index (ARI) compares partitions, with 1 indicating agreement and 0 expected by chance. Five graph seeds and five algorithm seeds per condition. Cross-group link probability was 0.04 in the moderate condition and 0.12 in the noisy condition, versus 0.24 within groups.

| Method | Moderate ARI | Moderate ARI with bridge hubs | Noisy ARI | Noisy ARI with bridge hubs |
| --- | ---: | ---: | ---: | ---: |
| Louvain | 0.9996 | 0.9557 | 0.1228 | 0.5131 |
| Label propagation | 0.5741 | 0.5211 | 0 | 0 |

In the noisy fixture label propagation consistently produced a single cluster. Its perfect run-to-run stability did not indicate correct recovery. Neither test evaluates overlapping memberships.

[Layout setup](layout/context.md) and [coordinates summary](layout/results.json). Start with a 121-node tree, then add 24 leaves per seed. Measure in units of the original median edge length. Report the median across five seeds of the 95th percentile movement per trial. Parent proximity counts are pooled across all 120 additions.

| Layout | Existing node movement | New nodes with parent among five nearest |
| --- | ---: | ---: |
| Incremental force | 0.70 | 120/120 |
| Fresh force | 3.91 | 103/120 |
| Hierarchy | 3.71 | 100/120 |

Incremental layout starts from prior coordinates and uses 40 damped rounds versus 120 rounds from scratch. The tree has no cross-links. Camera motion, label collisions, viewport scaling and human navigation have not been evaluated. No production layout or clusterer is selected.

## Balanced retrieval pilot

**Label warning.** Case 45 conflicts with a searchable topic. Original counts below retain the supplied labels. See the sensitivity check at the end for the exclusion analysis.

[Setup](embeddings/context.md), [single-topic and control cases](embeddings/fresh.txt), [bridges](embeddings/bridges.txt), [scorer](embeddings/hybrid.mjs) and [rankings](embeddings/hybrid.json).

Each method searched the same 30 public statements. Each row supplies one statement, three questions, two opposing claims and three controls. Four bridges per adjacent pair give 60 bridges across 15 pairs. These related phrasings share synthetic labels. They are not independent human judgments. Opposition measures topic retrieval only.

Each method can return its top two scores strictly above its highest score on the previous 24 controls against the previous 12 statements. All 300 new cases use this rule regardless of type. The larger corpus changes score distributions, including BM25 term weights.

| Method | Question /90 | Opposite /60 | False bloom /90 | Both /60 | One correct /60 | Wrong links on 150 singles | Wrong bridge links | Mean ms/query | Peak MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniLM | 75 | 55 | 5 | 50 | 9 | 13 | 0 | 4.79 | 128 |
| BM25 | 26 | 32 | 1 | 19 | 24 | 6 | 1 | 0.073 | 43 |
| Weighted | 55 | 47 | 15 | 39 | 19 | 14 | 1 | 4.46 | 127 |
| RRF | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1.29 | 127 |

A false bloom means a control received any link. Single-topic hits may also have a wrong link. BM25 uses exact words, k1 1.2 and b 0.75. Weighted uses `0.7 * cosine + 0.3 * BM25 / (3 + BM25)`. RRF sums reciprocal ranks with offset 60, tied scores share rank and zero lexical matches contribute nothing. Final ties follow input order.

Before filtering, top-one single hits and complete top-two bridges were MiniLM 143/150 and 57/60, BM25 77 and 33, weighted 134 and 53, RRF 115 and 44. One calibration control reached the RRF ceiling of 2/61, so the strict cutoff rejected every candidate. This rule cannot distinguish agreement on an irrelevant result from agreement on a relevant one. MiniLM led both ranking measures. Its five false blooms show that zero errors on calibration did not transfer.

## Balanced clustering pilot

[Setup](clustering/context.md), [generator and scoring](clustering/overlap.cjs) and [270 trials](clustering/overlap.json). Each graph has 240, 960 or 2,000 nodes in 4, 16 or 33 groups. Every tenth block of nodes also belongs to the next group in a ring. Shared membership gives edge probability 0.24. Otherwise probability is `noise / (nodes - nodes / groups)`. Noise settings 4 and 16 approximate expected outside links per node. Each cell averages three sizes, three graph seeds and three algorithm seeds equally.

Pair F1 compares unordered pairs sharing any group with planted pairs. Overlap F1 identifies nodes with multiple memberships regardless of which labels they received. Repeat compares pairs between seeds. Arrival compares existing pairs after adding 10% more nodes and rerunning with the same seed.

| Method | Noise | Pair F1 | Overlap F1 | Repeat F1 | Arrival F1 | Mean ms | Peak MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Louvain | 4 | .748 | 0 | .903 | .878 | 45 | 367 |
| Leiden | 4 | .883 | 0 | .935 | .933 | 17 | 225 |
| Leiden + secondary | 4 | .960 | .888 | .950 | .950 | 21 | 250 |
| SLPA | 4 | .847 | .311 | .795 | .813 | 70 | 282 |
| Louvain + secondary | 4 | .787 | .733 | .916 | .890 | 40 | 396 |
| Louvain | 16 | .719 | 0 | .856 | .836 | 69 | 367 |
| Leiden | 16 | .814 | 0 | .824 | .859 | 23 | 225 |
| Leiden + secondary | 16 | .842 | .394 | .829 | .856 | 31 | 250 |
| SLPA | 16 | .550 | .185 | .699 | .719 | 143 | 282 |
| Louvain + secondary | 16 | .729 | .396 | .866 | .840 | 63 | 396 |

SLPA uses 30 rounds, retaining labels at 20% frequency or the most frequent fallback. Secondary adds the strongest other group from the primary partition if it contains at least 30% of neighbors. Leiden with secondary memberships led pair recovery at both noise levels. Its overlap F1 fell from .888 to .394, close to Louvain with secondary memberships at high noise (.396). Original timing samples were retained for the first four methods. The added method ran separately. Single-membership methods cannot mark overlaps. These regular synthetic graphs do not establish performance on real thought networks.

Both pilots measured each method in a separate Node process. Peak resident memory includes setup and scoring across the whole method. Query timing excludes index creation and calibration. Graph timing includes conversion and clustering on the initial graph only. Times are single local observations per trial and vary with runtime conditions. Repeated runs matched rankings and graph quality scores. No production settings selected.

## MiniLM confidence rules

These original counts include disputed case 45. See the exclusion analysis below.

[Scorer](embeddings/confidence.mjs) and [fold results](embeddings/confidence.json). Run node research/benchmarks/embeddings/confidence.mjs against the saved hybrid rankings. Each of 15 folds holds out all 20 queries for one topic pair, including controls. The other 280 queries select a cutoff. The same 30 statements remain searchable. This reuses previously examined synthetic cases. Scores measure decision rules, not calibrated probabilities or independent validation.

Start with the earlier strict cosine cutoff of 0.4492151245853409. Try higher cutoffs in hundredths through 0.99. Preserve complete bridges on training data, minimize controls receiving links, then minimize all wrong links, then prefer the lower cutoff. Uniform applies the new cutoff to both links. First only requires the stronger link to pass before applying the original cutoff to the second. Preserve singles adds a training constraint to first only that retains all previously correct single-topic hits. Keep pairs accepts both baseline links together and tightens the cutoff only for lone links. This last rule was added after examining the other results.

| Rule | Questions /90 | Opposite /60 | False blooms /90 | All wrong links | Both /60 | One /60 | No links /60 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 75 | 55 | 5 | 18 | 50 | 9 | 1 |
| Uniform | 74 | 55 | 3 | 13 | 49 | 10 | 1 |
| First only | 67 | 50 | 2 | 13 | 49 | 6 | 5 |
| Preserve singles | 74 | 55 | 5 | 18 | 50 | 9 | 1 |
| Keep pairs | 49 | 46 | 1 | 12 | 50 | 6 | 4 |

Uniform removed five wrong links and lost one question hit and one complete bridge. Keeping pairs retained all complete bridges but lost 35 single-topic hits. No tested rule reduced false blooms while preserving all baseline question, opposition and bridge hits. No production cutoff selected.

## Retrospective sensitivity check

Case 45 (zero-based) labels “late fees at libraries” as unrelated even though topic 16 concerns library fines. The original MiniLM match scored 0.597289. The [exclusion run](embeddings/sensitivity.json) removes that query from training and testing before refitting every fold in confidence.mjs. The corpus and original rankings remain fixed. One test fold now has 19 queries and the other 14 have 20. This is a post hoc sensitivity check. It cannot certify other labels.

With the original method cutoffs, MiniLM linked 4 of 89 remaining controls, BM25 1, weighted 14 and RRF 0. RRF still withheld all links.

| Refit rule | Questions /90 | Opposite /60 | False blooms /89 | Wrong links | Complete bridges /60 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Baseline | 75 | 55 | 4 | 17 | 50 |
| Uniform | 74 | 55 | 2 | 12 | 49 |
| First only | 67 | 50 | 1 | 12 | 49 |
| Preserve singles | 74 | 55 | 4 | 17 | 50 |
| Keep pairs | 53 | 47 | 1 | 12 | 50 |

Refitting changes which cases pass. Simply subtracting a false bloom from every row would incorrectly give keep pairs zero errors on controls. No rule reduced false blooms without losing correct single-topic or bridge hits.

## Cluster recovery by graph size

The 270 trials reuse 18 initial graphs. Each cell averages three graph seeds and three algorithm seeds per graph. Values are pair F1 / overlap detection F1 from [trial rows](clustering/overlap.json). Group count varies with size. Neither size nor overlapping community quality in general can be isolated from these fixtures.

| Noise | Nodes | Louvain | Leiden | SLPA | Louvain + secondary | Leiden + secondary |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 240 | .9082 / 0 | .9017 / 0 | .7235 / .1796 | .9811 / .8908 | .9752 / .8497 |
| 4 | 960 | .7209 / 0 | .9007 / 0 | .9146 / .3809 | .7506 / .7288 | .9839 / .9302 |
| 4 | 2000 | .6147 / 0 | .8459 / 0 | .9017 / .3718 | .6294 / .5796 | .9198 / .8852 |
| 16 | 240 | .8024 / 0 | .7026 / 0 | .4581 / 0 | .8099 / .3430 | .7302 / .2748 |
| 16 | 960 | .7201 / 0 | .8793 / 0 | .4558 / .2340 | .7346 / .4663 | .9068 / .4706 |
| 16 | 2000 | .6330 / 0 | .8609 / 0 | .7374 / .3204 | .6425 / .3799 | .8876 / .4362 |

Louvain with secondary memberships led both metrics at 240 nodes under both noise settings. Leiden with secondary memberships led both at 960 and 2,000 nodes.
