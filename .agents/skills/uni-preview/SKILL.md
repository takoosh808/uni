---
name: uni-preview
description: Sweep uni design preview viewports for overlapping labels, overflow and browser errors with screenshots and full local evidence.
---

From the project root build with pnpm build. Run `node .agents/skills/uni-preview/scripts/sweep.cjs <absolute-playwright-core-directory>` using an isolated trusted playwright-core install and installed Edge. Review the printed evidence directory. Exit 1 flags issues, 2 means incomplete. Geometry covers the initial graph. Inspect Focus and List screenshots separately. Keep independent browser reviews.
