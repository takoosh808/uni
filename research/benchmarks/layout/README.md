# Layout pilot

From the repository root run `node research/benchmarks/layout/run.mjs` with Node 24.24.0. No dependencies. The script asserts identical repeated results for all five seeds, checks finite distinct positions and validates motion and proximity metrics against small controls. Output includes every trial and the median across trials for each metric.

Each seed adds 24 leaves to uniformly sampled parents on the same 121-node ternary tree. Fresh force uses 120 repulsion and spring steps from seeded points both times. Incremental force uses that same initial layout, starts additions around parents and applies 40 steps with reduced updates to existing nodes. Hierarchy places leaves in traversal order, parents at child span centers and rows by depth.

One unit is the layout’s own median edge length before addition. Motion measures existing IDs in unchanged world coordinates without viewport alignment. New parent distances use final positions and the same baseline unit. Parent top five counts new nodes whose parent ranks within five nearest distinct other nodes, with ties taking the worst rank. Close pairs are separated by less than a quarter unit. New close pairs involve at least one added node. Quantiles use nearest rank.

These measures describe this fixture only. Different initializations, iteration budgets and update rules vary together. No viewport, text, crossings, frame times or user navigation were evaluated.
