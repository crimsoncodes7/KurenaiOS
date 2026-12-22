---
name: python-path
description: Code's Python tracks (PY, PA, PB) on branch feat/code-python in worktree KurenaiOS-python; NOT released
metadata:
  type: project
---

Started 22 December 2026 at the user's request ("run all night"): PY1-PY3, then PB, then PA and T3, then D1 onwards in the plan's order. Work is in the worktree `KurenaiOS-python`, branch `feat/code-python`; `docs/python-plan.md` holds the contract, the guides and "Where it stands". By 15:05 that day PY, PB, PA, T3 and D1 were all written, independently checked and through the full gate; the user asked to PAUSE there, before D2.

**Why:** the user put Python ahead of D1-D3 and T5, which docs/code-plan.md section 3.7 had first.
**How to apply:** no merge or deploy without the user's yes. A machine needs `node tools/fetch_pyodide.mjs` once, and `.venv-pa` for `py_diff` on PA lessons. The PY, PA, PB, T3 and D1 badges still need art the user makes ([[user-made-assets]]). See [[code-study-space]], [[max-three-agents]].

**22 Dec 2026, later:** RELEASED as `kos-code-25` (main 7d3a5a7f, https://d3919d54.kurenai-os.pages.dev, gate 236), with `ce1917bf` taken alone from `feat/phase-6`; the rest of Phase 6 waits for the user's W10 checklist. Tagged `kos-code-25`; `feat/code-python` is deleted, and the worktree KurenaiOS-python is on `main`. Badge art was skipped on purpose; the user won't code on the iPad without a keyboard. **How to apply:** next is the user's pick; a deploy still needs a fresh yes.
