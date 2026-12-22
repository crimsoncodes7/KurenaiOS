---
name: python-path
description: Code's Python tracks (PY, PA, PB) on branch feat/code-python in worktree KurenaiOS-python; NOT released
metadata:
  type: project
---

Started 22 December 2026 at the user's request ("run all night"): PY1-PY3, then PB, then PA and T3, then D1 onwards in the plan's order. Work is in the worktree `KurenaiOS-python`, branch `feat/code-python`; `docs/python-plan.md` holds the contract, the guides and "Where it stands". By 15:05 that day PY, PB, PA, T3 and D1 were all written, independently checked and through the full gate; the user asked to PAUSE there, before D2.

**Why:** the user put Python ahead of D1-D3 and T5, which docs/code-plan.md section 3.7 had first.
**How to apply:** no merge or deploy without the user's yes. A machine needs `node tools/fetch_pyodide.mjs` once, and `.venv-pa` for `py_diff` on PA lessons. The PY, PA, PB, T3 and D1 badges still need art the user makes ([[user-made-assets]]). See [[code-study-space]], [[max-three-agents]].

**22 Dec 2026, later:** the release is PREPARED as `kos-code-25` on `feat/code-python` (changelog, RELEASES, known limits), NOT merged, tagged or deployed: the user said to hold all three. Badge art and the iPad check are skipped on purpose (the user won't code on the iPad without a keyboard). `feat/phase-6`'s update fix `ce1917bf` is not on the branch; the merge conflicts only in CLAUDE.md, docs/SMOKE.md and one hunk of sw.js. **How to apply:** ask which release order the user chose before merging.
