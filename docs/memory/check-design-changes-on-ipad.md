---
name: check-design-changes-on-ipad
description: Every layout change is checked in the browser at iPad sizes before shipping; the ink toolbar stays one row; nothing may be clipped off a handwriting page
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5ae1f836-1885-4a7b-b5c4-7ded148e05b0
  modified: 2026-12-10T22:34:42.096Z
---

On 10 December 2026 the user, studying on an iPad, found that a shipped change (Neon's N2) had wrapped the ink toolbar to two rows. The same session also found that pasted pictures landed at a page's foot, that lasso/table chips were clipped off the page, and that the held-update chip nearly overlapped the tab row. They asked: "Are you even checking what design changes you're implementing here????"

**Why:** the user studies on an iPad Air 11" and Pencil. A change that passes the tests but looks wrong there stops their study, and an audit finding's suggested fix is not approval of how it looks.

**How to apply:**
- Before shipping any change to layout, CSS or a toolbar, look at it in the browser at 820×1180, 1180×820, 1280 and 1440, with screenshots and measurements, including Side by side and the Inspector open. Do this even when the change comes from an audit fix or another agent's branch.
- The ink toolbar is ONE row; never let it wrap.
- Nothing on a handwriting page may be clipped off it: chips, text boxes, menus, pasted items.
- See also [[no-dead-space-layout]] and [[test-every-aspect-before-release]].
