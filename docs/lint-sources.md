# Sources for lint proposals

## Lauren Tan

[All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g) is the requested talk. The actionable rule here comes from Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack) guide [Encode Lessons in Structure](https://github.com/cursor/plugins/blob/main/pstack/skills/principle-encode-lessons-in-structure/SKILL.md). A repeated correction calls for an enforceable mechanism. Where judgment is necessary, show a concrete failure example.

## Addy Osmani

[Agentic Code Quality](https://addyosmani.com/blog/agentic-code-quality/) describes complementary constraints including linted architecture, types, tests and performance checks. The specific feature boundaries and rule settings below are uni proposals.

## Matt Pocock

- In [`any` Considered Harmful, Except For These Cases](https://www.totaltypescript.com/any-considered-harmful), Pocock recommends enabling the lint rule against explicit `any`. He allows narrow exceptions, including generic constraints that must accept functions with arbitrary parameter types. Replacing `any[]` with `unknown[]` there can reject valid functions.
- In [TypeScript Discriminated Unions for Frontend Developers](https://www.totaltypescript.com/discriminated-unions-are-a-devs-best-friend), Pocock ties each request status to its valid fields so success requires data and loading excludes errors. This supports reviewing related optional fields together. A lint rule cannot infer which combinations the product allows from field names alone.
