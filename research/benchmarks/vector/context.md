Purpose: Compare filtered exact and IVF Flat cosine retrieval in PGlite pgvector and embedded LanceDB.
Requirements: Q246, Q252, Q280
Interfaces: Node 24, isolated package lock, seeded vectors and in-memory LanceDB tables. JSON on stdout.
Status: Local retrieval pilot. Server, concurrency and human relevance evaluation remain separate.
Verification: In a temporary copy run npm ci --ignore-scripts --no-audit --no-fund then node run.mjs.
Constraints: No user data. Verify row counts, ten distinct visible IDs, indexes and at least 99.9% top-ten set overlap between exact scans.
