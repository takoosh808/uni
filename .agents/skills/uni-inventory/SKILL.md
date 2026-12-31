---
name: uni-inventory
description: Compare uni first-import files with the local import CSV and retain hashes, review flags and drift without staging or publishing.
---

From the uni root run `node .agents/skills/uni-inventory/scripts/compare.mjs dist/import.csv`. Exit 0 means unchanged, 1 means drift, 2 means incomplete. Inspect the reported directory for current.csv and details.json. Pattern hits need manual review. A clean comparison cannot certify safety or rights. MatchesSnapshot carries forward only unchanged confirmed files. Keep the baseline intact.
