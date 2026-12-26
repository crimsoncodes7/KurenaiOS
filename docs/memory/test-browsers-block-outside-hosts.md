---
name: test-browsers-block-outside-hosts
description: "A browser script against a local checkout can reach the real Supabase, Google and Todoist, because js/env.local.js holds the real settings; block outside hosts before the app loads"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ad7ca550-ed13-4788-8ee4-18736fd78e63
  modified: 2026-12-26T17:40:51.746Z
---

Any headless-Chrome or browser script that fakes "signed in" on a local checkout must block every outside host (and serve an empty `js/env.local.js`) BEFORE the app loads, and keep its stand-ins across reloads. Put this in every agent prompt that allows a browser.

**Why:** on 2026-12-26 a review agent faked sign-in in a throwaway profile; the real `js/env.local.js` pointed the app's sync at the real Supabase project (public key, no session, so row security should have refused writes) and a reload sent the token "FAKE" to Google and Todoist (both answered 401). Only made-up records were involved, but the standing rule is never to touch the real account.

**How to apply:** signed-out looks are fine as they are. For anything signed in, prefer jsdom with fakes (`tools/lib/app-harness.js`). See [[test-every-aspect-before-release]] and [[max-three-agents]].
