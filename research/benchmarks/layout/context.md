Purpose: Measure coordinate stability and placement after adding leaf thoughts.
Requirements: Q37, Q257
Interfaces: Node run.mjs writes results.json next to the script.
Status: Local deterministic tree pilot. Production topology, scale and human evaluation pending.
Verification: Run node research/benchmarks/layout/run.mjs then node tooling/check-docs.mjs
Constraints: Synthetic rooted trees only. No renderer, viewport fit or labels.
