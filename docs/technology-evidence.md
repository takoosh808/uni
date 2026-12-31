# Technology evidence

These primary sources describe supported capabilities. They provide no measurements for uni.

## Web application and hosting

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) define HTTP endpoints in the application tree using files such as `app/api/route.ts`.
- For a React client with a separate API, [Vite's backend integration](https://vite.dev/guide/backend-integration.html) documents a development asset server and a production build manifest. The API service owns its HTTP routes.
- [Render web services](https://render.com/docs/web-services) can deploy from a Git repository. A public service binds to a port on `0.0.0.0` and Render forwards incoming requests to it.
- [Vercel budgets](https://vercel.com/docs/spend-management) notify by default. Pausing production requires a separate setting. Seats, integrations and separate add-ons are outside the usage budget.
- [Supabase spend caps](https://supabase.com/docs/guides/platform/spend-cap) exclude compute, branching compute, replicas and separately provisioned disk throughput and IOPS. Inventory excluded charges separately under Q326.
- [pnpm workspaces](https://pnpm.io/workspaces) define membership in pnpm-workspace.yaml. See the [local workspace run](foundation-run.md) for Q261.

## Graph interaction

| Approach | Documented capability or constraint |
| --- | --- |
| [Sigma.js](https://www.sigmajs.org/) | Uses WebGL for interactive rendering and Graphology for the graph model. |
| [Cytoscape.js](https://js.cytoscape.org/) | Provides interactive visualization and analysis algorithms including breadth-first search and PageRank. |
| Canvas with HTML controls | The [HTML standard](https://html.spec.whatwg.org/multipage/canvas.html) describes mapping interactive regions to focusable fallback elements. An external overlay would need its own mapping between graph objects, focus and actions. |

## Vector storage and retrieval

Compare bounded traversals using [PostgreSQL recursive queries](https://www.postgresql.org/docs/current/queries-with.html) and [Cypher paths](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-patterns/). Measure graph traversal separately from nearest-neighbor search.

- [pgvector](https://github.com/pgvector/pgvector) adds vector columns to PostgreSQL tables. It supports exact nearest-neighbor queries and approximate indexes including HNSW and IVFFlat.
- [Qdrant](https://qdrant.tech/documentation/concepts/points/) stores points with an identifier, vector data and optional payload metadata.
- [Neo4j](https://neo4j.com/docs/cypher-manual/current/indexes/semantic-indexes/vector-indexes/) supports vector similarity searches over indexed properties of graph nodes and relationships.

## Embeddings

The [OpenAI embeddings API](https://platform.openai.com/docs/guides/embeddings) receives input text and returns vectors. The default output of `text-embedding-3-small` has 1,536 dimensions. The [all-MiniLM-L6-v2 model card](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) documents Apache 2.0 licensing, local inference with Sentence Transformers and 384-dimensional output.

## Codex orchestration

The [Codex SDK](https://developers.openai.com/codex/sdk/) supports running additional turns and resuming a thread by ID. OpenAI's [integration notice](https://developers.openai.com/codex/guides/agents-sdk/) distinguishes connecting to external MCP tools from hosting Codex as an MCP server. It reports removal of the latter command and describes the app server's separate JSON-RPC protocol as experimental.

## Evaluation checklist

| Comparison | Hold constant | Record |
| --- | --- | --- |
| Next.js and Vite with separate API | Same React graph, public thought URL and API response | Production transfer bytes, time to usable graph, crawler-visible metadata, first interaction and server resources |
| Renderers | Same node positions, visible edges, labels, viewport and gesture trace | Frame intervals, stalls, selection accuracy, keyboard and list parity |
| Graph storage | Same authorized edges, depth cap and result ordering | Compare returned IDs first, then p95 traversal time and peak memory |
| Vector storage | Same vectors, permission filters, query set and top K | Recall against exact search, unauthorized results, index build time, storage and p95 latency |
| Embeddings | Same source texts and independently reviewed labels | Relevance, diversity, unexpected usefulness, privacy, latency and cost per successful discovery |
| Orchestration | Same approved synthetic ticket and failing check | Resume behavior, cumulative attempts, input filtering, duplicate PR prevention and halt before merge |

Measure indexed corpus size separately from the visible graph. Use the [benchmark protocol](benchmark-review.md) and [cost controls](api-cost-controls.md). An isolated local timing cannot certify field performance.

## Foundation dependency review

Q266 local workspace on Node 24.24.0. Direct versions are pinned in [root](../package.json) and [web](../apps/web/package.json) manifests. Public registry metadata for the eleven direct dependencies and pnpm 10.34.10 listed integrity values, compatible Node requirements where declared, MIT licenses except TypeScript (Apache-2.0), and one deprecation. ESLint 9.39.5 is out of support. The installed eslint-plugin-react 7.37.5 and eslint-plugin-jsx-a11y 6.10.2 declare peer support only through ESLint 9. Supported lint tooling remains an open maintenance concern.

A frozen installation with strict peer checks and lifecycle scripts disabled succeeded. The npm advisory response from pnpm audit reported zero known findings across 324 dependency entries. This point-in-time result does not establish future security. Recheck advisories, peer support and fixture coverage on changes.
