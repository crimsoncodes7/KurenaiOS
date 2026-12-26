---
name: storage-maintenance
description: Standing rule from 26 Dec 2026 - keep the disk tidy without being asked; npm run tidy -- --clear after each release, clear own scratch, ask before shared or original files
metadata:
  type: feedback
---

On 26 December 2026 the user asked for C# test caches to be "constantly" deleted, then made it a standing rule: better storage maintenance, clearing and optimisation from now on.

**Why:** the disk is small (228 GB). Clearing that day gave back about 10 GB: 5.9 GB of NuGet downloads, and 4.2 GB of my own working files, old builds and a finished worktree. Before that, 41 leftover C# project folders had measured 18 GB.

**How to apply:**
- After each release is checked live, and after heavy work: `npm run tidy -- --clear` (`tools/tidy.mjs`: old builds and C# leftovers). `npm run tidy` alone lists what is there.
- In the same pass, clear my own scratchpad: screenshots, copies of the project, trial audio. Keep small scripts still in use. First check that nothing there is the only copy (raw ElevenLabs takes cost credits).
- Prevent it: a tool that makes temporary files deletes them (`csTemp()` and `sweepCs()` in `tools/lib/cstmp.mjs` for C#); never copy the whole project when a worktree or a few files will do; link `node_modules`; once a branch is merged, offer to remove its worktree.
- Ask first: `~/.nuget/packages` and `~/.local/share/NuGet` (the user's own C# projects share them), `.venv-*`, `audit-evidence`, `~/.npm`, any worktree. Never clear original artwork, or anything in the feat/phase-6 folder.
- Report space given back from `df`, not `du`: copies share blocks on a Mac. Say it in a line, and only when there was something to clear.

See [[run-tests-yourself]] and [[project-branch-and-release-state]].
