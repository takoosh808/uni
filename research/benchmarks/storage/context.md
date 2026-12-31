Purpose: Compare exact and HNSW nearest-neighbor search on synthetic vectors.
Requirements: Q246, Q252, Q280
Interfaces: Node and PGlite with pgvector. Seeded inputs in memory. JSON results on stdout.
Status: Pilot at 1,000 and 10,000 items. Server and dedicated vector comparisons pending.
Verification: From the isolated benchmark root run node storage/run.mjs
Constraints: Synthetic vectors only. Check plan, visibility and unique top ten before recording recall.
