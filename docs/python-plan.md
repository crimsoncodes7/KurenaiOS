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

`js/data/content/code-py1a.js` is the MODEL: copy its helpers, its layout and
its depth (a lesson is about 9,000–12,000 characters). The contract is Code's
(code-plan §4.3), held by smoke75:

- Pages in this order, titles exactly: The problem it solves · Core idea ·
  Rules · Variations · (Under the hood) · Pitfalls · (Choosing) ·
  Connections · Good practice · Practise · Quick reference. The ones in
  brackets are optional. At most 8 pages after folding.
- 10–16 `{run}` listings a lesson (6 is the floor), each a small whole program
  with a one-line caption. Pitfalls holds 4–6, EVERY lesson with at least one
  that is a SyntaxError-family error (kind "compile"), each under an `{ h }`
  that names the error.
- A C# twin where it helps (`cs(caption, source)` or a two-column table in
  Quick reference). PY1 twins come from units 1–6. From PY2 on, never assume
  units 7–9: teach the idea, and only point at them.
- practice: 3+ items over predict, fill (give `answer`), bug; 6–7 flashcards;
  4 quiz questions, whose right answer is not the longest and whose position
  varies.
- 2 tasks (warm-up and core; a stretch where it fits), with an example,
  hidden cases that catch a lazy answer, exactly 3 hints, and a starter that
  fails. Rules only where the point is HOW it is written.
- 2–3 concepts a lesson, ids `py-…`, registered once across every file. EVERY
  concept needs a task and a retrieval card. Card ids `py<part><lesson>-name`
  (`py16-…` for PY1.6, `py110-…` for PY1.10, `py21-…` for PY2.1). A card's
  `vary(r, n)` makes 20 good variations; expected output is computed in JS.
- Use only Python taught by then; if an earlier lesson's file is still being
  written, go by its line in `js/data/code.js`.

House style: plain English, short lines and bullets, no filler, British
spelling. State what differs from C#. Never claim an output in the text that a
listing does not show.

Never print an unsorted set, `id()`, a memory address, a default object repr
or `sys.getsizeof` (the app is 32-bit). No threads, sockets, subprocess,
asyncio, clock times or unseeded random in a program. `fs: {name: text}` gives
a listing or task files beside main.py (a `.py` one can be imported); in a
task, `fs` goes on the task or a case.

Check, and leave clean:

    node tools/code_unit_check.js PY1.6     # one lesson; read its output
    node tools/py_diff.mjs PY1.6            # against a plain python3
    node --check js/data/content/<file>

Commit ONLY your own file after each lesson (`git commit -m … -- <file>`,
retry if the index is locked), then `git push`.

## Where it stands

- 22 December 2026: the runner, the gates and the outline; PY1.1–PY1.5.
