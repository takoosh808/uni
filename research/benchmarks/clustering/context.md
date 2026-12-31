Purpose: Compare Louvain, label propagation, SLPA, Leiden and secondary memberships for Leiden and Louvain.
Requirements: Q255, Q215
Interfaces: Node 24.24.0. run.cjs writes results.json. overlap.cjs writes overlap.json.
Status: Synthetic pilots. Four groups of 60 with optional bridge hubs in run.cjs. 270 trials stratified by size with planted overlaps at 240, 960 and 2000 nodes plus arrivals in overlap.cjs.
Verification: Copy folder into isolated temp, run npm ci --ignore-scripts --no-audit --no-fund then node run.cjs and node overlap.cjs. Compare scores excluding ms and peakMiB.
Constraints: Original pilot averages five graph and five algorithm seeds. ARI compares partitions against planted labels, across seeds and before vs after bridge hubs. Collapse can score perfect stability. Overlap pilot uses pair and node F1 over three graph and three algorithm seeds. No production data.
