/* Kurenai OS — data/content/code-weekend-b.js
   Code · mid-unit Weekend projects, units 4–6 and Bridge B (12 December 2026).
   Registered through KOS_CODE.add({ weekend: … }) (js/data/code.js); loads
   with content-code and never in the boot index.

   The same shape as code-weekend.js (whose seven projects are the
   end-of-unit ones): a brief, three or four staged steps that build ONE
   small program (step n's starter is step n−1's model answer with a note
   of what comes next), hints on every step and a reflection. A project
   opens on its SKILLS (KOS.code.weekendView): once its lesson and every
   skill its steps use come from covered lessons — mid-unit, not only at a
   unit's end. Every answer agrees with .NET byte for byte
   (tools/cs_diff.mjs). */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  /* a C# program, one line per argument */
  function src() { return [].slice.call(arguments).join("\n"); }
  /* the next step's starter: the last answer and a note of what to add */
  function next(prev, note) { return prev + "\n\n// Next: " + note + "\n"; }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(s); }, msg: msg }; }
  var W = {};

  K.add({ weekend: W });
})();
