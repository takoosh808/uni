Purpose: Compare bounded two-hop traversal on SQLite and Graphology.
Requirements: Q247, Q280, Q292
Interfaces: Node script writing results.json with warm query timings.
Status: Local adjacency pilot with explicit convergence, cycle and visibility checks. Dedicated database comparison pending.
Verification: Follow README.md in a fresh isolated folder and run node run.mjs
Constraints: Synthetic data, one visibility flag, no network or concurrent clients.
