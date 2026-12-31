# Service objectives and safety

- <a id="q270"></a>**Q270** Meet LCP ≤2.5 s at p75 per device group. Stretch 1.5 s.
- <a id="q271"></a>**Q271** Meet INP ≤200 ms at p75 per device group. Stretch 100 ms.
- <a id="q272"></a>**Q272** Meet CLS ≤0.1 at p75 per device group. Stretch 0.05.
- <a id="q273"></a>**Q273** Target 60 FPS on desktop during graph interaction. Measure missed frames and stalls.
- <a id="q274"></a>**Q274** Target 60 FPS on modern mobile, with a 30 FPS fallback for constrained supported devices.
- <a id="q275"></a>**Q275** Target search ≤500 ms p95 and cached thought opening ≤200 ms p95.
- <a id="q276"></a>**Q276** Target first authorized discovery result ≤2 s p95 including processing. Time intentional reveal separately.
- <a id="q277"></a>**Q277** Target visible feedback ≤100 ms, local persistence ≤250 ms p95 and verified online draft sync ≤2 s p95 in normal conditions.
- <a id="q278"></a>**Q278** Target WCAG 2.2 AA across complete journeys.
- <a id="q279"></a>**Q279** Measure private alpha reliability, then target monthly availability of 99.5% in public beta and 99.9% at launch. Track operation success too. [Measurement plan](../benchmark-review.md)

## Reliability

- <a id="q280"></a>**Q280** Benchmark 1k, 10k, 100k and 1M indexed items with progressive neighborhood rendering.
- <a id="q281"></a>**Q281** Treat unexpected loss of acknowledged contributions as critical.
- <a id="q282"></a>**Q282** Automate backups and demonstrate restoration.
- <a id="q283"></a>**Q283** Persist submitted thoughts through discovery failures and expose recovery status.
- <a id="q284"></a>**Q284** Make publication and background retries idempotent.
- <a id="q285"></a>**Q285** Degrade gracefully and show explicit failure states during provider outages.
- <a id="q286"></a>**Q286** Redact sensitive fields in structured logs, metrics and traces.
- <a id="q287"></a>**Q287** Test migrations, compatibility and recovery procedures.
- <a id="q288"></a>**Q288** Define and test a compatibility matrix for mainstream desktop and mobile browsers.
- <a id="q289"></a>**Q289** Combine automated accessibility checks with manual keyboard, screen reader and reduced-motion tests.

## Defensive engineering

- <a id="q290"></a>**Q290** Evaluate managed authentication and secure session handling.
- <a id="q291"></a>**Q291** Support email login and selected mainstream identity providers.
- <a id="q292"></a>**Q292** Check authorization at every applicable server boundary.
- <a id="q293"></a>**Q293** Exclude private thought content, tokens and credentials from ordinary logs.
- <a id="q294"></a>**Q294** Use dedicated secret management and automated secret scanning.
- <a id="q295"></a>**Q295** Monitor dependencies automatically and review security updates.
- <a id="q296"></a>**Q296** Validate and safely render Markdown, external references and uploads.
- <a id="q297"></a>**Q297** Define collection, retention, export and deletion by data class.
- <a id="q298"></a>**Q298** Review privacy impact before features process private or sensitive data.
- <a id="q299"></a>**Q299** Establish detection, containment, recovery and communication procedures before public launch.
