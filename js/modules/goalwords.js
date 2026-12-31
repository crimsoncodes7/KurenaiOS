/* Kurenai OS — modules/goalwords.js
   How a goal's figure and pace are said, at boot (1F): Home's goal lines
   and the exams pages read these, and the Goals page (js/modules/goals.js,
   page-goals) extends KOS.goalsUI with its dialogs on first use. */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  function isMoney(g) { return /^[£$€¥]$|^[A-Z]{3}$/.test((g && g._unit) || ""); }
  function unitOf(g) {
    return g && g.type === "custom-manual" && g.params && g.params.unit ? String(g.params.unit).trim() : (g && g._unit) || "";
  }
  var UNIT_FORMS = {
    studies: ["study", "studies"], gold: ["gold", "gold"], kana: ["kana", "kana"],
    overdue: ["overdue", "overdue"], carried: ["carried", "carried"],
    enshrined: ["enshrined", "enshrined"], level: ["level", "level"],
    capstone: ["capstone", "capstones"], title: ["title", "titles"],
    /* units people type whose singular the rules below would get wrong */
    series: ["series", "series"], movies: ["movie", "movies"], calories: ["calorie", "calories"], cookies: ["cookie", "cookies"],
    quiz: ["quiz", "quizzes"], quizzes: ["quiz", "quizzes"], leaf: ["leaf", "leaves"], leaves: ["leaf", "leaves"],
    analysis: ["analysis", "analyses"], analyses: ["analysis", "analyses"]
  };
  function unitForms(u) {
    var k = String(u || "").trim();
    if (!k) return ["", ""];
    var low = k.toLowerCase();
    if (UNIT_FORMS[low]) return UNIT_FORMS[low];
    if (k.length <= 2 || /[^a-zA-Z\- ]/.test(k)) return [k, k];
    if (/ies$/i.test(k) && k.length > 4) return [k.slice(0, -3) + "y", k];
    if (/(ch|sh|x|zz|ss)es$/i.test(k)) return [k.slice(0, -2), k];
    if (/s$/i.test(k) && !/(ss|us|is)$/i.test(k)) return [k.slice(0, -1), k];
    if (/[^aeiou]y$/i.test(k)) return [k, k.slice(0, -1) + "ies"];
    if (/(s|x|z|ch|sh)$/i.test(k)) return [k, k + "es"];
    return [k, k + "s"];
  }
  /* the unit after "x of <target>", singular for a target of one (KOS.goals.amount) */
  function unitFor(g) {
    var u = unitOf(g);
    return !u || u === "%" ? u : unitForms(u)[Number(g._target) === 1 ? 0 : 1];
  }
  /* a figure in its own unit: hours as "7 h 40 m", money as an amount */
  function hm(hours) {
    var m = Math.round((hours || 0) * 60);
    return Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " m" : "");
  }
  /* one decimal at any size: a target of 42.2 is never said as 42 */
  function dec(n) { return n.toLocaleString(undefined, { maximumFractionDigits: 1 }); }
  function word(g, v) {
    if (v == null) return "–";
    var u = unitOf(g);
    if (isMoney(g)) return KOS.money ? KOS.money.formatShown(Math.round(v * 100)) : "";
    if (u === "hours") return hm(v);
    var n = Math.round(v * 10) / 10;
    if (!u) return dec(n);
    if (u === "%") return String(n) + "%";
    var f = unitForms(u);
    return dec(n) + " " + (n === 1 ? f[0] : f[1]);
  }
  /* the chip a goal shows: its pace, or why it has none */
  function paceKind(g) {
    if (g.archived) return "archived";
    if (g._unlinked) return null;
    if (g._displayOnly) return "display";
    /* a stay-under goal still running has no line: Under or Over (MG-62: nothing measured, no chip) */
    if (g._direction === "under" && g._status !== "completed" && g._status !== "failed") return g._pace || (g._current == null ? null : "under");
    if (g._status === "completed" || g._status === "met") return "met";
    if (g._status === "failed") return "missed";
    if (g.type === "code-capstone" && !g._current) return "notyet";
    return g._pace || (g._period || g.deadline ? null : "none");
  }
  KOS.goalsUI = { isMoney: isMoney, hm: hm, word: word, paceKind: paceKind, unitOf: unitOf, unitForms: unitForms, unitFor: unitFor };
})();
