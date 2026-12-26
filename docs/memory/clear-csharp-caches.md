---
name: clear-csharp-caches
description: The user wants C# test leftovers deleted whenever they build up; tools/lib/cstmp.mjs does it, check other tools too
metadata:
  type: feedback
---

On 26 December 2026 the user asked for every C# test cache to be deleted, and for it to be "constantly" deleted whenever it builds up.

**Why:** the Rider validator check left 41 project folders (measuring about 18 GB) in the temporary folder.

**How to apply:** `tools/lib/cstmp.mjs` clears them: each C# tool deletes its own folders, and every C# tool and `npm test` sweeps what a killed run left. A new tool that builds C# must use `csTemp()` and `sweepCs()`. After heavy C# work, look at `$TMPDIR` for a new kind of leftover. Not covered, and to ask about first: `~/.nuget/packages` and `~/.local/share/NuGet`, which the user's own Rider projects share. Measure freed space with `df`, not `du`: copies share blocks. See [[run-tests-yourself]].
