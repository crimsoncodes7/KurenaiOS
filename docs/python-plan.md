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

## The machine-learning track (PB)

Everything above holds, and `js/data/content/code-py3.js` is a second model
(its PY3.7 for NumPy). Also:

- The app has Python and NumPy (and pandas, which the PA track teaches; PB does not rely on it). **From scratch runs in the app.**
  scikit-learn, PyTorch and matplotlib are shown in `{ code }` blocks
  with REAL output: run the exact program shown with `.venv-tools/bin/python`
  (they are installed there), in a temporary folder, and paste what it prints.
  Beside each, `{run}` listings do the same idea in small NumPy, so every
  lesson still has its 6+ runnable listings and its tasks run in the app.
- Say plainly in the lesson when a program runs on your own computer only.
- Seed everything: `np.random.default_rng(0)`. The app is 32-bit WebAssembly
  with another NumPy version and maths library: print floats rounded
  (`:.3f`), never a raw array of long floats, never a default integer dtype,
  and keep a printed value away from a rounding edge. `tools/py_diff.mjs`
  catches the rest.
- A listing stops at 2,000,000 lines or 3 s: keep training small (a few
  hundred points, a few hundred steps) and vectorised.
- Check the maths by program: a gradient against finite differences, an
  accuracy by running it. Never write a number you did not see printed.
- Language-model lessons call no network. A `model.py` in `fs` stands in for
  a real model: a small deterministic function, called what it is. Name no
  provider as best. A real API call may be shown as a `{ code }` block only
  if it follows the provider's current documentation, with the key read from
  an environment variable and never written down.
- A set of data made up for a lesson is called made up. Real data is named
  with its source and licence. No data about identifiable people.
- Links to Maths and Computer Science (vectors, differentiation, probability,
  Big O) go in Connections, in words.
- Concept ids `ml-…` (PB1, PB2) and `lm-…` (PB3); card ids `pb11-…`, `pb110-…`.
- Files: PB1.1–1.5 `code-pb1a.js`, PB1.6–1.10 `code-pb1b.js`, PB2.1–2.4
  `code-pb2a.js`, PB2.5–2.9 `code-pb2b.js`, PB3.1–3.5 `code-pb3a.js`,
  PB3.6–3.9 `code-pb3b.js`; the capstone CPB goes at the end of `code-pb3b.js`.

## The data-analysis track (PA)

Opens after PY3. pandas 3.0.2 and SQLite run in the app: the first program
that imports pandas makes the runner fetch it (about 5 MB, once) and start a
sealed worker that has it. The first run after that takes a few seconds; the
rest are quick. The same lesson contract as PY, and:

- **pandas 3 ways.** Text columns are dtype `str`, not `object`; copy-on-write
  is always on, so `df[mask]["x"] = 1` never changes `df` (teach
  `df.loc[mask, "x"] = 1`); keep the examples plain; no
  `inplace=True`, no `append`, no `iterrows` for arithmetic.
- **Output must be exact and short.** Print small tables, `.to_string()`,
  `.to_dict()` or formatted numbers. Round before printing a float. Never print
  an object's address, a timing, today's date or an unseeded random number; use
  `np.random.default_rng(seed)`.
- **Data** is a small CSV in the item's `fs`, invented for the lesson and
  called that. No real person's data. A set that claims to be real names its
  source and licence, and is checked against it.
- **Charts, seaborn, SciPy and Streamlit do not run in the app.** Show them as
  `{code}` with output captured from a real run in `.venv-pa` (matplotlib
  3.10.8, seaborn 0.13.2, SciPy 1.18.0, Streamlit 1.69.0), and draw the result
  as an inline `{fig}` in theme colours. The runnable listing beside it works
  out the numbers the chart draws. Statistics are written in NumPy first (a
  permutation test, a bootstrap, chi-squared by simulation), then the SciPy
  call is shown with its real answer.
- **Statistics are exact.** Say what a test assumes. A p-value is the chance of
  data at least this extreme if the null hypothesis is true: never "the chance
  the result is luck". Link A-level Maths Statistics by name only.
- **Tasks** are judged like PY's: `program` or `method` cases on exact output.
- Concept ids `pd-…` (PA1), `da-…` (PA2, PA3); card ids `pa11-…`.
- **Files:** `code-pa1a.js` (PA1.1–1.4), `code-pa1b.js` (PA1.5–1.8),
  `code-pa2a.js` (PA2.1–2.4), `code-pa2b.js` (PA2.5–2.7), `code-pa3a.js`
  (PA3.1–3.4), `code-pa3b.js` (PA3.5–3.7 and the capstone CPA).
- **Capstone CPA**, "A dashboard of your study data": the analysis functions in
  the app with acceptance cases (time by subject, by week, recall against
  forecast, what moved the marks, one findings line), and a Streamlit page over
  them to run on your own machine.
- `tools/py_diff.mjs` and the suites use `.venv-pa/bin/python3` when it is
  there: `python3 -m venv .venv-pa && .venv-pa/bin/pip install pandas==3.0.2
  numpy==2.4.6 matplotlib==3.10.8 scipy==1.18.0 seaborn==0.13.2
  streamlit==1.69.0`.

## Where it stands

- 22 December 2026, 09:15. Written and pushed: all of PY, PB and PA (79
  lessons) with CPY, CPB and CPA. Checked by someone who did not write them,
  with the fixes in: all of it. A capstone's brief was 24px tall on an iPad
  in portrait (every in-app capstone, on the live site too); fixed here.
- The content index is packed (`tools/gen_lazy_index.mjs`, read by
  `js/core/lazy.js`); `codegit.js` loads with Code; boot is about 5.33 MB of the 5.37 MB
  allowed.
- A Python or SQL answer could not be pushed to GitHub (the path guard knew
  only `Program.cs`); fixed, smoke79 B2.
- The full gate at 08442e69 with T3 and D1 emptied: 234 of 235, and the one
  failure (smoke242, boot size) is fixed. Run again on
  4c6d53b4, emptied the same way: 235 of 235 (smoke240 and 241 failed under
  load and passed alone). To rebuild that state: check out 4c6d53b4, put each
  `code-t3*.js` and `code-d1*.js` back to the version that added it, then
  `node tools/gen_lazy_index.mjs`.
- Being written now: T3 (docs/code-plan.md §3.3, files `code-t3a.js` to
  `code-t3d.js`) and D1 (§3.2, `code-d1a.js` to `code-d1c.js`). `git log
  --oneline` says which lessons have landed ("wip(code): <ref>").
- Then: an independent check of T3, `node tools/gen_lazy_index.mjs`, the full
  gate (`npm test`) with no writer working in the folder, ROADMAP, then D2, D3
  and onwards (§3.7).
- Needs the user: badge art for PY, PA, PB, T3 and D1; a yes before any merge
  or deploy.
