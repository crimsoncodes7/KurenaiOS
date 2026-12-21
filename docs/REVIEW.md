# The review checklist

For every change, whoever makes it. It began as the checklist for Neon's
branches ([`qol/neon/REVIEW.md`](qol/neon/REVIEW.md), kept as that record).

Check each point against the diff (`git diff origin/main...<branch>`) and by
running the tests yourself, never against the author's summary alone. A change
passes with no fail on an R, A or B line.

## R · Before and while editing

- **R1 · Reproduce first.** Show the fault or the missing behaviour before
  changing anything, in the browser or with a failing check. If it is not
  there, stop and say so.
- **R2 · The test comes with the change,** fails on the old code, and passes
  before the commit. The full gate runs once at the end.
- **R3 · Only the lines the change needs.** No tidying of neighbours. What
  ought to change beside it is listed, not touched.
- **R4 · Ask before building** anything nobody asked for, and before any step
  the user has kept for themselves (a deploy, their real account, a repair).

## A · Correct and honest

- **A1 · It does what was asked,** on the screens it names.
- **A2 · Every device it reaches:** Mac, iPad both ways up, Split View and a
  phone, by touch and by keyboard.
- **A3 · No regression:** the full gate is green when the reviewer runs it, and
  the budgets in `CLAUDE.md` have not gone up.
- **A4 · The report is true.** Every "passed" was run. What was not checked is
  said.
- **A5 · Nothing stored changes meaning:** no schedule key, record id or stored
  field is renamed; a new state key goes through its normaliser; no new reward
  traffic.
- **A6 · No generated, gated or unrelated file** is in the commit.

## B · Invariants

- **B1 · Every invariant the change touches was read in full** in
  `docs/invariants/`, is cited, and is still true.
- **B2 · A changed invariant is rewritten** in its domain file and in its line in
  `CLAUDE.md`, in the same commit.
- **B3 · Data can only be lost on purpose.** Something that could not be read is
  never treated as empty (invariant 7).
- **B4 · Accessible:** real names (68), focus somewhere sensible (49), 44 px on
  touch (69), 16 px fields on a phone (40).

## C · Reuse

- **C1 · An existing helper is used** where there is one (`js/core/ui.js`,
  `KOS.a11y`, `KOS.subjects`, `KOS.stores`). smoke251 fails on a new private copy.
- **C2 · A second copy becomes one helper,** not a third copy.
- **C3 · One list, read by everyone.** A new store, subject, view or shop item is
  a row in its registry, never a branch in each place that needs it.

## D · Style

- **D1 · Tokens only** for colours, spacing, radii, type and z-index
  (`css/tokens.css`; smoke250).
- **D2 · The five widths only,** widest first (47, 48).
- **D3 · Each rule sits in its own layer's file.** Classes are `k-` and only for
  looks (26).

## E · Kept in step

- **E1 · A page that changed changes its guide entry** (`js/data/help/`, invariant
  169).
- **E2 · A release adds its row to What's new** (`js/data/changelog.js`) and to
  `docs/RELEASES.md`.
- **E3 · A new suite is in `docs/SMOKE.md`,** the count in `CLAUDE.md` and the next
  number in `docs/HANDOFF.md`. A moved file is in `docs/ownership.md`.
- **E4 · One subject a commit,** files staged by name.
