# Technical direction and evaluation

- <a id="q240"></a>**Q240** Use TypeScript wherever practical. Evaluate specialized workloads separately.
- <a id="q241"></a>**Q241** Use React, strict TypeScript, responsive web layouts and an independently testable renderer.
- <a id="q242"></a>**Q242** Benchmark Next.js against a lighter React client with a separate API.
- <a id="q243"></a>**Q243** Use a modular monorepo with bounded apps, features and shared packages.
- <a id="q244"></a>**Q244** Start with a modular monolith and independently runnable workers. Require evidence before service extraction.
- <a id="q245"></a>**Q245** Evaluate PostgreSQL for authoritative data, relationships, permissions and history.
- <a id="q246"></a>**Q246** Benchmark pgvector against dedicated vector search on representative uni data.
- <a id="q247"></a>**Q247** Compare relational traversals with dedicated graph databases before selecting storage.
- <a id="q248"></a>**Q248** Prefer managed infrastructure. Compare cost, privacy, reliability and operational requirements.
- <a id="q249"></a>**Q249** Isolate external AI, storage, authentication and search providers behind explicit interfaces.

## Discovery

- <a id="q250"></a>**Q250** Retrieve initial semantic candidates with embeddings.
- <a id="q251"></a>**Q251** Combine semantic, keyword and relationship retrieval.
- <a id="q252"></a>**Q252** Measure ranking signals independently.
- <a id="q253"></a>**Q253** Benchmark hosted and open-weight embedding models against identical evaluation cases.
- <a id="q254"></a>**Q254** Compare relevance, latency, privacy, resource use and cost per successful discovery.
- <a id="q255"></a>**Q255** Test established clustering and community detection algorithms on representative graphs.
- <a id="q256"></a>**Q256** Compare WebGL, Canvas and hybrid renderers including accessible interaction.
- <a id="q257"></a>**Q257** Test stable incremental force-directed and hierarchical layouts.
- <a id="q258"></a>**Q258** Make expensive analysis asynchronous, recoverable and idempotent.
- <a id="q259"></a>**Q259** Version, evaluate and support rollback for every intelligence update.

## Repository

- <a id="q260"></a>**Q260** Create modules when needed under apps/{web,api,workers}, packages/{domain,database,graph,discovery,intelligence,permissions,design-system,validation,testing}, research, tooling, docs, tests and .github. Organize each app by functional feature.
- <a id="q261"></a>**Q261** Evaluate pnpm workspaces and locked dependencies.
- <a id="q262"></a>**Q262** Use a separate private content repository receiving approved development summaries.
- <a id="q263"></a>**Q263** Keep records of effective architecture contracts, status and decision IDs only. Apply the latest PR-only rule to choices and rejected alternatives.
- <a id="q264"></a>**Q264** Define domain types and transitions before complex behaviors.
- <a id="q265"></a>**Q265** Automate import checks within and between packages and features.
- <a id="q266"></a>**Q266** Review new dependencies for security and maintenance. Apply the PR-only rule.
- <a id="q267"></a>**Q267** On recurrence identify the shared cause, implement structural prevention and prove it covers earlier failures.
- <a id="q268"></a>**Q268** Update applicable documentation in the same feature PR.
- <a id="q269"></a>**Q269** Verify migrations, then remove superseded implementations and obsolete interfaces.
