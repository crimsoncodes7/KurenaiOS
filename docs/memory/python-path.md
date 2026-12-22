---
name: python-path
description: Code's Python tracks (PY, PA, PB) on branch feat/code-python in worktree KurenaiOS-python; NOT released
metadata:
  type: project
---

Started 22 December 2026 at the user's request ("run all night"): PY1-PY3, then PB, then PA and T3, then D1 onwards in the plan's order. Work is in the worktree `KurenaiOS-python`, branch `feat/code-python`; `docs/python-plan.md` holds the contract, the guides and "Where it stands". By 08:50 that day PY, PB and PA were written with their capstones, and T3 and D1 were being written on the same branch (their outlines are in docs/code-plan.md sections 3.3 and 3.2).

**Why:** the user put Python ahead of D1-D3 and T5, which docs/code-plan.md section 3.7 had first.
**How to apply:** no merge or deploy without the user's yes. A machine needs `node tools/fetch_pyodide.mjs` once, and `.venv-pa` for `py_diff` on PA lessons. The PY, PA and PB badges still need art the user makes ([[user-made-assets]]). See [[code-study-space]], [[max-three-agents]].
