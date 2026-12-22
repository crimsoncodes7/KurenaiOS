# The Python path — build notes (docs/code-plan.md §3.6)

Branch `feat/code-python`, worktree `../KurenaiOS-python`, from `main` at
kos-qol-21. Asked for 22 December 2026: PY1–PY3 first, then PB if there is
time, ahead of D1–D3, T5 and PA. NOT released; a deploy needs the user's yes.

## Decisions

- **Shape.** One track `PY` ("Python for a C# programmer") in
  `KOS_CODE.TRACKS`, with three parts in the spine: `PY1`, `PY2`, `PY3`
  (`track: "PY"`, lesson refs `PY1.1` …). `PB` is a second track, its parts
  `PB1` …. Each part is released whole, like any track part (invariant 104).
- **Opens after unit 6** (`needs: ["U6"]`): PY1's C# twins are all from units
  1–6. PY2 teaches classes and generators from the start and only points at
  units 7–9.
- **Runner** `where: "python"` → `KOS.code.runnerFor` = `"py"`:
  `js/labs/py-harness.js` (the Python that judges a run, shared with the
  gates), `js/labs/py-worker.js` (the sealed worker), `js/core/codepy.js` (the
  page side, in the `content-code` bundle so boot does not grow).
- **Runtime** Pyodide 314.0.8 (CPython 3.14.2) with NumPy 2.4.6, an optional
  download kept in `kos-python-<id>`; `tools/fetch_pyodide.mjs` puts it in
  `assets/code/python/<id>/` (gitignored, never committed).
- **Gates.** `tools/lib/py-node.js` uses Pyodide when it is on this machine,
  else the same harness under python3 3.14. `tools/py_diff.mjs` compares every
  program with a plain `python3 main.py`.
- **PY3 lessons** are `where: "python"` when they can run in the app; tools
  (venv, uv, pytest, mypy, Jupyter) are shown as commands with real output.

## Writing a lesson

The notes contract is Code's (code-plan §4.3): the pages in order, at least 6
`{run}` listings, a Pitfalls page with a SyntaxError-family listing, 5+
flashcards, 3+ quiz, 3+ practice, tasks with 3 hints, retrieval cards. Never
print an unsorted set, `id()`, a memory address or `sys.getsizeof` (the app is
32-bit). No threads, sockets, subprocess or asyncio in a listing.

## Where it stands

See the last commit on the branch; this section is updated as parts land.
