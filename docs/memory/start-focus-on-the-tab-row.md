---
name: start-focus-on-the-tab-row
description: Start focus sits at the right end of the tabs' row on every subject desk, never inside the hero
metadata:
  type: feedback
---

On every subject desk, Start focus sits at the top right on the same row as the tabs, the same way on all seven desks; never inside the hero. It uses the one shared button `KOS.shell.focusButton`.

**Why:** 1 Jan 2027: an unreleased build had moved it into Code's hero; the user asked why it differed from "literally every other desk".
**How to apply:** "top right" of a page means the tabs' row (`KOS.shell.actions`), and a shared control looks and sits the same on every page. See [[no-dead-space-layout]].
