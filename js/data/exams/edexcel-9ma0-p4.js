/* Kurenai OS — js/data/exams/edexcel-9ma0-p4.js
   Edexcel A-level Mathematics (9MA0) Papers 1 and 2, the full Companion (roadmap
   5.8; invariant 130): Pure 6 and 7: exponentials and logarithms; differentiation (6.1–6.7, 7.1–7.6).
   AUTHORED, original (see aqa-7517-2-45.js for the shape and the rules):
   every question and worked answer is written by KurenaiOS in the board's
   style; real questions are referenced by series and number only (from the
   index). Marks are Edexcel's: M method, A accuracy (needs its M), B
   independent, dM a method that needs the one before. A practice question in
   parts is [difficulty, marks, stem, [], { parts: [[marks, question, [scheme],
   { msFig? }], …], arch }]. Every number, root, derivative, integral and
   probability was checked by program (sympy, scipy) before it was written. */
(function () {
  var X = window.KOS_EXAMS = window.KOS_EXAMS || {};
  var D = X.deep = X.deep || {};
  /* Papers 1 and 2 examine the same Pure content: one set of leaves, read by both */
  var P = D["edexcel-9ma0-1"] = D["edexcel-9ma0-1"] || { leaves: {} };
  D["edexcel-9ma0-2"] = D["edexcel-9ma0-2"] || { leaves: P.leaves };
  P.partial = D["edexcel-9ma0-2"].partial = true;
  var L = P.leaves;

})();
