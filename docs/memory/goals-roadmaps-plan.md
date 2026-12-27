---
name: goals-roadmaps-plan
description: Goals 2.0 (Roadmaps and Capabilities, roadmap 5.24) is planned and its spec settled, but parked; what has to be live first and the one thing undecided
metadata:
  type: project
---

Asked for 27 December 2026. The plan is `docs/goals-roadmaps-plan.md` (revision 3), on `main`. The user settled all eight questions the same day; the decisions are its §19.

**Why:** the user wanted the spec frozen before any code.
**How to apply:** write no code or tests for it until Phase 6 (`kos-qol-22`) AND the state document's IndexedDB move are both live. Slice 0 (shared side store, synced session archive, random goal ids) is ON HOLD: the user will say whether it runs before or after those two, so never start it unasked. §4.4 lists what the IndexedDB move should give it: read it when the move is designed. See [[project-branch-and-release-state]] and [[design-handoff-not-1to1]].
