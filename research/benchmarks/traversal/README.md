# Bounded traversal

Before timing, both query functions run against an isolated fixture removed after validation. From −1 two paths converge at −4, one cycle returns to −1 and hidden −7 leads to −5. Expect only −4 once. Hidden root −7 returns nothing. Control root −6 returns −4 and −1.

Copy run.mjs to an empty temporary directory. Use Node 24.24.0 and run these commands there.

    npm install --prefix . --ignore-scripts --no-audit --no-fund graphology@0.26.0
    node run.mjs

Check results.json for runtime versions and nearest-rank percentiles in milliseconds. Each size uses deterministic outgoing edges, every seventh node hidden, 20 warmups and 200 timed queries per engine in alternating order. Each query returns distinct sorted visible IDs reachable in exactly two steps, excluding the root. Root and intermediate visibility are required. Timings include result conversion and sorting. Construction, assertion and warmup time are excluded.

Both stores run in memory on a single host. Graphology is an adjacency library. LadybugDB core 0.24.1 failed to load its native Windows addon with ERR_DLOPEN_FAILED. No persistent graph database, PostgreSQL, concurrent access, full permission model or production workload was measured.
