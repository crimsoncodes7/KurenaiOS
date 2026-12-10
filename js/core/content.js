/* Kurenai OS — core/content.js
   The deep-content registry and rich block renderer. Content files in
   js/data/content/ register entries keyed "subject:ref" with this schema:

   KOS_CONTENT["compsci:4.2.3.1"] = {
     notes: [ blocks ],            // see renderBlocks below
     flashcards: [ [q, a], ... ],
     quiz: [ {q, opts:[..], ans:i, why}, ... ],
     exam: [ {q, marks, ms:[mark points]}, ... ],
     sims: [ "simId", ... ],       // simulations registered in KOS.sims
     gens: [ "genId", ... ]        // worked-example generators
   }

   Block types:
   "plain string"                          paragraph
   {p:"text"}                              paragraph (the editable form — a
                                           block may also carry an `id`,
                                           which the renderer ignores and the
                                           cloud merge keys on)
   {md:"# full markdown…"}                 a Markdown document fragment
                                           (headings, lists, fences, tables,
                                           quotes, links) — see markdown()
   {h:"Sub-heading"}
   {sec:"Section"}                         a section heading within a page
   {ul:[..]} {ol:[..]}                     lists (items can embed `code` spans with backticks)
   {kv:[["Term","Definition"],..]}         definition pairs
   {table:{head:[..], rows:[[..],..]}}
   {code:{lang:"csharp", src:"...", cap:"caption"}}
   {run:{id, src, cap, stdin}}              a runnable C# listing (Code lessons:
                                           Run · Reset · Copy on the topic page)
   {callout:{t:"def|tip|warn|miscon|mnemonic|memorise|formula", h:"", body:[blocks]}}
   {steps:[{h,m,n},..]}                    inline worked walkthrough
   {fig:{x,y,axes,items,cap}}               declarative diagram (core/figures.js)
   {worked:{tag,title,src,q,steps:[{h,m,n,mk,fig}],result}}
                                           worked example card: tag is
                                           example|exam|variation|check, q the
                                           question (string or blocks), mk an
                                           Edexcel mark code on a step. A
                                           content file may derive its exam
                                           items from these cards with
                                           KOS.content.examFromWorked(notes)
   {diagram:"sim-id"}                      "Open interactive diagram →" link to a sim
*/
(function () {
  "use strict";
  window.KOS_CONTENT = window.KOS_CONTENT || {};
  window.KOS = window.KOS || {};

  var CALLOUT_META = {
        info:     { icon: "ℹ",  label: "Information" },
    def:      { icon: "❝",  label: "Definition — exact wording" },
    tip:      { icon: "◆",  label: "Tip" },
    warn:     { icon: "⚠",  label: "Watch out" },
    miscon:   { icon: "✕",  label: "Misconception to avoid" },
    mnemonic: { icon: "♪",  label: "Mnemonic" },
    memorise: { icon: "★",  label: "Must-memorise — NOT given to you" },
    formula:  { icon: "ƒ",  label: "Formula" },
    key:      { icon: "✦",  label: "Key idea" }   // CM-24: was drawn as an unlabelled Tip
  };

  /* shared copy affordance — injected into every content box; the delegated
     handler below copies the box's text minus this button. */
  var COPY_BTN = '<button class="k-n-copy" data-ui="content.copy" type="button" aria-label="Copy to clipboard">Copy</button>';
  /* a worked example's fingerprint: the same block always gives the same key */
  function wkey(w) {
    var s = JSON.stringify([w.title || "", w.q || "", (w.steps || []).length]), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }
  var CODE_COPY = '<button class="k-n-copy" data-ui="content.copy" type="button" aria-label="Copy code to clipboard">Copy</button>';
  var LANG_NAME = { py: "Python", python: "Python", pseudo: "Pseudocode", cs: "C#", csharp: "C#", sql: "SQL", js: "JavaScript", javascript: "JavaScript", xaml: "XAML", xml: "XML", json: "JSON",
    hs: "Haskell", haskell: "Haskell", asm: "AQA assembly" };   // CC-13
  /* a code block's head: the language, its caption, and Copy (frame 8j) */
  function codeFigure(src, lang, cap) {
    return '<figure class="k-n-code" data-ui="content.code"><div class="k-n-code-head">' +
      (lang ? '<span class="k-n-lang" data-ui="part.label">' + esc(LANG_NAME[lang] || lang) + "</span>" : "") +
      (cap ? '<span class="k-n-code-cap">' + inline(cap) + "</span>" : "") + CODE_COPY + "</div>" +
      "<pre data-scroller=\"true\"><code>" + highlightCode(src, lang) + "</code></pre></figure>";
  }

  var esc = KOS.ui.esc;   // the canonical escaper (core/ui.js)
  /* inline markup: `code`, **bold**, *italic*, →
     Italic is matched conservatively so it can't capture arithmetic like
     "6*3" or "p * q": the opening * must sit on a word boundary and hug a
     non-space, the closing * must hug a non-space — a lone/spaced * never pairs. */
  /* Maths is lifted out first: `$a*b$` and `$$x_1$$` are KaTeX's to render
     (typeset() runs on the finished DOM), and the emphasis rules below
     must never see them. Links take a protocol allowlist — the editor lets
     the user type anything. */
  function safeHref(raw) {
    var href = String(raw || "").trim();
    if (!href || /[\u0000-\u001f\u007f]/.test(href)) return null;
    if (href.charAt(0) === "#" || href.charAt(0) === "/" || href.indexOf("./") === 0) return href;
    try {
      var u = new URL(href, window.location.href);
      return /^(https?:|mailto:)$/.test(u.protocol) ? u.href : null;
    } catch (e) { return null; }
  }
  function inline(s) {
    /* code spans first: a `$` inside backticks (a C# $"…" string, an SQL
       $name parameter) is code, never the start of maths */
    var codes = [], math = [];
    /* CM-12: "5 m s$^{-1}$" is one unbreakable piece of maths, so a line
       never ends at "5 m s" with "−1" on the next */
    var src = String(s == null ? "" : s).replace(/(\d(?:\.\d+)?\s)?\b(m|km|cm|kg|N|rad) (s|h)\$\^\{(-?\d)\}\$/g, function (m, num, u1, u2, p) {
      return "$" + (num ? num.trim() + "\\ " : "") + "\\text{" + u1 + " " + u2 + "}^{" + p + "}$";
    }).replace(/`([^`]+)`/g, function (m, c) {
      codes.push(c);
      return "\u0005" + (codes.length - 1) + "\u0006";
    }).replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, function (m) {
      math.push(m);
      return "\u0003" + (math.length - 1) + "\u0004";
    });
    var run = 0;
    var out = esc(src)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(?<![A-Za-z0-9)*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![A-Za-z0-9(*])/g, "<em>$1</em>")
      .replace(/~~([^~]+)~~/g, "<s>$1</s>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, t, h) {
        /* esc() ran already, so undo it on the href before validating */
        var href = safeHref(h.replace(/&amp;/g, "&").replace(/&quot;/g, '"'));
        return href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + t + "</a>" : m;
      })
      .replace(/(\s*·|[.?!:;\n]|^|\s)\s*((?:<strong>)?\((?:[a-h]|i{1,3}|iv|vi{0,3})\)(?:<\/strong>)?)(?=\s+(\S+))/g, function(m,p,t,nw,off,s){
        var b='<span class="k-subpart-br" aria-hidden="true"></span>'+t;
        if(!off||/[.?!:;\n·]/.test(p)||t[0]==="<"){run=1;return off?(/·/.test(p)?"":p)+b:m;}
        var pre=s.slice(off>9?off-9:0,off);
        return run&&(/<\/strong>$/.test(pre)||!/^\((?:a|i)\)/.test(t))&&!/^(is|was|are|were|=)$/i.test(nw)&&!/\b(?:to|of|and|in|at|from|or|part)\s*$/i.test(pre)?p+b:m;
      });
    return out.replace(/\u0003(\d+)\u0004/g, function (_, i) { return esc(math[+i]); })
      .replace(/\u0005(\d+)\u0006/g, function (_, i) { return "<code>" + esc(codes[+i]) + "</code>"; });
  }

  /* CC-12: AQA examiners' shorthand in a scheme or a step's note, in words
     — "I." Ignore, "A." Accept, "R." Reject (at the start of a clause), and
     DPT (don't penalise twice) */
  function aqaWords(s) {
    return String(s == null ? "" : s)
      .replace(/(^|[;.]\s+|\(\s*)([IAR])\.\s+/g, function (m, pre, k) { return pre + { I: "Ignore: ", A: "Accept: ", R: "Reject: " }[k]; })
      .replace(/\bDPT\b(?!\s*\()/g, "DPT (don’t penalise twice)");
  }

  /* paragraph text: inline markup, and a typed new line is a line break */
  function para(s) { return inline(s).replace(/\n/g, "<br>"); }
  /* rich text for flashcards, quizzes, exam prompts & mark schemes: fast-paths
     plain single-line text through inline(), and upgrades strings containing
     fenced code blocks, pipe tables, lists, blockquotes or paragraph breaks
     through markdown() so structured code/tables never dump as raw text */
  function isBlockText(s) {
    var t = String(s == null ? "" : s);
    if (t.indexOf("\n") === -1) return false;
    return /(?:^|\n)\s{0,3}(?:```|~~~)/.test(t) ||
      /(?:^|\n)\s*\|.+\|\s*\n\s*\|?[\s:|-]{3,}/.test(t) ||
      /(?:^|\n)\s{0,3}(?:[-+*]|\d+[.)])\s+/.test(t) ||
      /(?:^|\n)\s{0,3}>\s+/.test(t) ||
      /\n\s*\n/.test(t);
  }
  function rich(s) {
    var t = String(s == null ? "" : s);
    if (isBlockText(t)) return markdown(t);
    return t.indexOf("\n") !== -1 ? para(t) : inline(t);
  }

  /* ---------------- Markdown ----------------
     A small block-level Markdown for the {md} block and the editor: ATX
     headings, fenced code (through highlightCode), block quotes, bullet
     and numbered lists, pipe tables, rules and paragraphs, with inline()
     for everything inside. Raw HTML stays visible text. Returns HTML. */
  function markdown(src) {
    var lines = String(src == null ? "" : src).replace(/\r\n?/g, "\n").split("\n");
    var html = "", at = 0;
    function isBlockStart(i) {
      var l = lines[i] || "";
      if (!l.trim()) return true;
      return /^\s{0,3}(```+|~~~+)/.test(l) || /^\s{0,3}#{1,6}\s+/.test(l) || /^\s{0,3}>/.test(l) ||
        /^\s{0,3}([-+*]|\d+[.)])\s+/.test(l) || /^\s{0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(l) ||
        (i + 1 < lines.length && l.indexOf("|") >= 0 && isDivider(lines[i + 1]));
    }
    function cells(l) {
      var t = l.trim().replace(/^\|/, "").replace(/\|$/, "");
      return t.split("|").map(function (c) { return c.trim(); });
    }
    function isDivider(l) {
      var c = cells(l || "");
      return c.length > 0 && c.every(function (x) { return /^:?-{3,}:?$/.test(x); });
    }
    while (at < lines.length) {
      var line = lines[at], t = line.trim(), m;
      if (!t) { at++; continue; }
      m = line.match(/^\s{0,3}(```+|~~~+)\s*([^\s]*)\s*$/);
      if (m) {
        var fence = m[1], code = [];
        at++;
        while (at < lines.length && !(new RegExp("^\\s{0,3}" + fence.charAt(0) + "{" + fence.length + ",}\\s*$").test(lines[at]))) { code.push(lines[at]); at++; }
        if (at < lines.length) at++;
        html += codeFigure(code.join("\n"), m[2], null);
        continue;
      }
      if (t.indexOf("$$") === 0 && t.length === 2) {
        /* a display-maths block on its own lines — hand it to KaTeX whole */
        var tex = [];
        at++;
        while (at < lines.length && lines[at].trim() !== "$$") { tex.push(lines[at]); at++; }
        if (at < lines.length) at++;
        html += '<p class="k-n-math">$$' + esc(tex.join("\n")) + "$$</p>";
        continue;
      }
      m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (m) {
        var lvl = Math.min(6, m[1].length + 2);
        html += "<h" + lvl + ' class="k-n-h" data-level="' + m[1].length + '">' + inline(m[2]) + "</h" + lvl + ">";
        at++; continue;
      }
      if (/^\s{0,3}((\*\s*){3,}|(-\s*){3,}|(_\s*){3,})$/.test(line)) { html += "<hr>"; at++; continue; }
      if (at + 1 < lines.length && line.indexOf("|") >= 0 && isDivider(lines[at + 1])) {
        var head = cells(line);
        html += '<div class="k-n-tablewrap" data-ui="content.table-wrap">' + COPY_BTN + '<table class="k-n-table" data-ui="content.table"><thead><tr>' +
          head.map(function (h) { return "<th>" + inline(h) + "</th>"; }).join("") + "</tr></thead><tbody>";
        at += 2;
        while (at < lines.length && lines[at].trim() && lines[at].indexOf("|") >= 0) {
          var row = cells(lines[at]);
          while (row.length < head.length) row.push("");
          html += "<tr>" + row.slice(0, head.length).map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>";
          at++;
        }
        html += "</tbody></table></div>";
        continue;
      }
      if (/^\s{0,3}>/.test(line)) {
        var q = [];
        while (at < lines.length && /^\s{0,3}>/.test(lines[at])) { q.push(lines[at].replace(/^\s{0,3}>\s?/, "")); at++; }
        html += '<blockquote class="k-n-quote">' + markdown(q.join("\n")) + "</blockquote>";
        continue;
      }
      m = line.match(/^\s{0,3}([-+*]|\d+[.)])\s+(.+)$/);
      if (m) {
        var ordered = /^\d/.test(m[1]);
        html += ordered ? "<ol>" : "<ul>";
        while (at < lines.length) {
          m = lines[at].match(/^\s{0,3}([-+*]|\d+[.)])\s+(.+)$/);
          if (!m || /^\d/.test(m[1]) !== ordered) break;
          var item = m[2], task = item.match(/^\[([ xX])\]\s+(.*)$/);
          html += task
            ? '<li class="k-n-task"' + (task[1] !== " " ? ' data-state="done"' : "") + '><span class="k-n-tick" aria-hidden="true">' + (task[1] !== " " ? "☑" : "☐") + "</span> " + inline(task[2]) + "</li>"
            : "<li>" + inline(item) + "</li>";
          at++;
        }
        html += ordered ? "</ol>" : "</ul>";
        continue;
      }
      var para = [line];
      at++;
      while (at < lines.length && !isBlockStart(at)) { para.push(lines[at]); at++; }
      /* a new line IS a line break here — this is a notebook, not a
         manuscript: someone listing five equations one per line means
         five lines, and strict Markdown's "single newline = space" rule
         quietly ran them together. A blank line still starts a new
         paragraph. */
      html += "<p>" + para.map(function (l, i) {
        return inline(l.replace(/\s+$/, "")) + (i < para.length - 1 ? "<br>" : "");
      }).join("") + "</p>";
    }
    return html;
  }

  /* A small, honest syntax highlighter (frame 8j's "IDE colours"): one pass
     over the source that classes comments, strings, numbers, keywords,
     calls, self/this and operators per language, escaping every token. A
     block with no language is left plain. */
  var KW = {
    python: "and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
    csharp: "public private protected class abstract virtual override static void new return if else while for foreach in null true false using namespace get set base try catch throw out int string bool double float char var object decimal long",
    sql: "SELECT FROM WHERE ORDER BY GROUP INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY FOREIGN KEY REFERENCES JOIN INNER LEFT ON AND OR NOT NULL IS LIKE ASC DESC AS DISTINCT INTEGER VARCHAR DECIMAL COUNT SUM AVG MIN MAX HAVING",
    pseudo: "IF THEN ELSE ENDIF WHILE ENDWHILE REPEAT UNTIL FOR TO ENDFOR FUNCTION ENDFUNCTION PROCEDURE ENDPROCEDURE RETURN OUTPUT INPUT MOD DIV AND OR NOT TRUE FALSE NULL CALL",
    javascript: "var let const function return if else while for in of new null true false this class extends try catch throw typeof undefined",
    haskell: "let in where case of if then else data type class instance module import do deriving",
    asm: "LDR STR ADD SUB MOV CMP B BEQ BNE BGT BLT AND ORR EOR MVN LSL LSR HALT"
  };
  var LANG = { py: "python", python: "python", cs: "csharp", csharp: "csharp", sql: "sql", pseudo: "pseudo", js: "javascript", javascript: "javascript", hs: "haskell", haskell: "haskell", asm: "asm" };
  var COMMENT = { python: "#", pseudo: "#", csharp: "//", javascript: "//", sql: "--", haskell: "--", asm: "//" };
  /* XAML (and XML): comments, element names, attribute names, values */
  function highlightXml(src) {
    var re = /(<!--[\s\S]*?(?:-->|$))|(<\/?)([\w.:]+)|("[^"]*"?)|([\w.:]+)(?=\s*=)|(\/?>)/g, out = "", at = 0, m;
    function tok(t, text) { return '<span class="k-t" data-t="' + t + '">' + esc(text) + "</span>"; }
    while ((m = re.exec(src))) {
      out += esc(src.slice(at, m.index));
      if (m[1]) out += tok("com", m[1]);
      else if (m[2]) out += tok("op", m[2]) + tok("kw", m[3]);
      else if (m[4]) out += tok("str", m[4]);
      else if (m[5]) out += tok("fn", m[5]);
      else out += tok("op", m[6]);
      at = re.lastIndex;
    }
    return out + esc(src.slice(at));
  }

  function highlightCode(src, lang) {
    var L = LANG[lang];
    src = String(src == null ? "" : src);
    if (lang === "xaml" || lang === "xml") return highlightXml(src);
    if (!L) return esc(src);
    var kw = {};
    var upper = L === "sql" || L === "pseudo" || L === "asm";
    KW[L].split(" ").forEach(function (w) { kw[upper ? w.toUpperCase() : w] = true; });
    var c = COMMENT[L].replace(/[/-]/g, "\\$&");
    var re = new RegExp("(" + c + "[^\\n]*)|(\"(?:[^\"\\\\\\n]|\\\\.)*\"|'(?:[^'\\\\\\n]|\\\\.)*')|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_]\\w*)|(←|<-|==|!=|<=|>=|\\+=|-=|\\*=|\\/=|[-+*\\/=<>%])", "g");
    var out = "", at = 0, m;
    function tok(t, text) { return '<span class="k-t" data-t="' + t + '">' + esc(text) + "</span>"; }
    while ((m = re.exec(src))) {
      out += esc(src.slice(at, m.index));
      if (m[1]) out += tok("com", m[1]);
      else if (m[2]) out += tok("str", m[2]);
      else if (m[3]) out += tok("num", m[3]);
      else if (m[4]) {
        var w = m[4], key = upper ? w.toUpperCase() : w;
        if (kw[key] && (L !== "pseudo" || w === w.toUpperCase())) out += tok("kw", w);
        else if (w === "self" || w === "this") out += tok("self", w);
        else if (src.charAt(re.lastIndex) === "(") out += tok("fn", w);
        else out += esc(w);
      } else out += tok("op", m[5]);
      at = re.lastIndex;
    }
    return out + esc(src.slice(at));
  }

  /* Split a notes block array into named pages at every {page:"Title"} marker.
     Blocks before the first marker become an "Overview" page. With no markers,
     returns a single page so legacy entries render unchanged. */
  function splitPages(blocks) {
    var pages = [], cur = { title: "Overview", blocks: [] }, started = false;
    (blocks || []).forEach(function (b) {
      if (b && b.page) {
        if (cur.blocks.length || started) pages.push(cur);
        cur = { title: b.page, blocks: [] }; started = true;
      } else { cur.blocks.push(b); }
    });
    pages.push(cur);
    return pages;
  }

  /* a block carrying an `id` (an edited topic) is wrapped so the editor
     can point at it; the wrapper is display:contents and changes no layout */
  /* content-maths#2: the total of a worked example's mark codes, beside
     them, so a mismatch with its source's marks shows (smoke116 D's rule:
     "M1 A1", "B2", "1" or "(2) marks"); nothing when a code is not one */
  var MK_CODE = /^(?:d|D)?[MAB]\d+(?:ft|\*|cao|oe|cso|aef)?$/;
  function markSum(str) {
    var s = String(str).trim(), toks = s.split(/[\s,]+/).filter(Boolean);
    if (!toks.length) return null;
    if (toks.every(function (t) { return MK_CODE.test(t); })) return toks.reduce(function (a, t) { return a + parseInt(/\d+/.exec(t)[0], 10); }, 0);
    if (/^\(\d+\)(?:\s*marks?)?$/i.test(s)) return 0;
    var n = /^(\d+)(?:\s*marks?)?$/i.exec(s);
    return n ? +n[1] : null;
  }
  function lvlMarked(w) { return Array.isArray(w.levels) && w.levels.length > 0; }
  function workedTotal(steps, src) {
    var sum = 0, any = 0;
    for (var i = 0; i < (steps || []).length; i++) {
      var st = steps[i];
      if (!st || typeof st === "string" || st.mk == null || st.mk === "") continue;
      var v = markSum(st.mk);
      if (v == null) return "";
      sum += v; any++;
    }
    if (any < 2) return "";
    var cap = /(\d+)\s*marks?/i.exec(String(src || ""));
    if (cap && sum > +cap[1]) sum = +cap[1];
    return '<li class="k-n-wrow k-n-wtotal" data-ui="content.worked-total"><span class="k-n-wlabel">Total</span><div class="k-n-wbody"></div>' +
      '<span class="k-n-wmk" title="Total of the mark codes">' + sum + (sum === 1 ? " mark" : " marks") + "</span></li>";
  }
  function renderBlocks(blocks) {
    var total = "";
    /* a nested body written as ONE block (a callout's `body: {ul: […]}`)
       is that block: a page must never fail to draw over its notes' shape
       (the F201 notes of kos-integrity-14 did, and "Next page" stopped) */
    if (blocks != null && !Array.isArray(blocks)) blocks = [blocks];
    (blocks || []).forEach(function (b) {
      var html = renderOne(b);
      if (b && typeof b === "object" && b.id != null && html) {
        total += '<div class="k-blk" data-ui="topic.note-block" data-bid="' + esc(String(b.id)) + '">' + html + "</div>";
      } else total += html;
    });
    return total;
  }
  function renderOne(b) {
    var html = "";
    (function () {
      if (typeof b === "string") { html += "<p>" + para(b) + "</p>"; return; }
      if (!b || typeof b !== "object") return;
      if (b.page) { return; } /* page divider — handled by splitPages, not rendered */
      if (b.p != null) { html += "<p>" + para(b.p) + "</p>"; return; }
      if (b.md != null) { html += '<div class="k-n-md" data-ui="content.md">' + markdown(b.md) + "</div>"; return; }
      if (b.h) { html += '<h3 class="k-n-h">' + inline(b.h) + "</h3>"; return; }
      /* a section heading inside a page (Code lessons fold thin layers
         into one page, each keeping its title) */
      if (b.sec) { html += '<h2 class="k-n-sec" data-ui="content.section">' + inline(b.sec) + "</h2>"; return; }
      if (b.ul) { html += "<ul>" + b.ul.map(function (i) { return "<li>" + inline(i) + "</li>"; }).join("") + "</ul>"; return; }
      if (b.ol) { html += "<ol>" + b.ol.map(function (i) { return "<li>" + inline(i) + "</li>"; }).join("") + "</ol>"; return; }
      if (b.kv) {
        html += '<dl class="k-n-kv" data-ui="content.kv">' + COPY_BTN + b.kv.map(function (p) {
          return "<dt>" + inline(p[0]) + "</dt><dd>" + para(p[1]) + "</dd>";
        }).join("") + "</dl>"; return;
      }
      if (b.table) {
        html += '<div class="k-n-tablewrap" data-ui="content.table-wrap">' + COPY_BTN + '<table class="k-n-table" data-ui="content.table"><thead><tr>' +
          b.table.head.map(function (h) { return "<th>" + inline(h) + "</th>"; }).join("") +
          "</tr></thead><tbody>" +
          b.table.rows.map(function (r) {
            return "<tr>" + r.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div>"; return;
      }
      if (b.code) { html += codeFigure(b.code.src, b.code.lang, b.code.cap); return; }
      /* a Code listing: rendered as a plain C# block, which the Code topic
         page swaps for a live one (KOS.codeUI.mountListings) */
      if (b.run) {
        html += '<div class="k-cx-slot" data-ui="code.listing-slot" data-lid="' + esc(String(b.run.id || "")) + '">' +
          codeFigure(b.run.src, b.run.lang || "csharp", b.run.cap) + "</div>";
        return;
      }
      if (b.callout) {
        var m = CALLOUT_META[b.callout.t] || CALLOUT_META.tip;
        html += '<aside class="k-callout" data-ui="content.callout" data-kind="' + esc(b.callout.t) + '">' + COPY_BTN +
          '<div class="k-callout-head"><span class="k-callout-mark" aria-hidden="true">' + m.icon + "</span>" +
          inline(b.callout.h || m.label) + "</div>" +
          '<div class="k-callout-body">' + renderBlocks(
            typeof b.callout.body === "string" ? [b.callout.body] : b.callout.body) + "</div></aside>"; return;
      }
      if (b.diagram) {
        var sim = window.KOS.sims && KOS.sims.get(b.diagram);
        html += '<button type="button" class="k-n-diagram" data-ui="content.diagram" data-sim="' + esc(b.diagram) + '">' +
          '<span class="k-n-diagram-art" aria-hidden="true"></span>' +
          '<span class="k-n-diagram-txt"><span class="k-kicker">Interactive diagram</span>' +
          "<b>" + esc(sim ? sim.title : "Open the diagram") + "</b>" +
          (sim && sim.desc ? "<span>" + esc(sim.desc) + "</span>" : "") + "</span>" +
          '<span class="k-n-diagram-go">Open simulation →</span></button>'; return;
      }
      if (b.worked) {
        /* A worked example: the question, numbered steps of real working
           (each may carry an Edexcel mark — M1/A1/B1 — as `mk`, and a note
           `n` saying why the step earns it), and the answer. `m` is
           paragraph text so one step can hold several lines of algebra. */
        var w = b.worked;
        var tag = w.tag || "example";
        var tagLabel = { example: "Worked example", exam: "Exam-style", variation: "Variation", check: "Check" }[tag] || "Worked example";
        /* "Write it out" (roadmap 6.5, 30l): the example's own fingerprint
           finds it again in the topic's notes when the button is pressed */
        html += '<figure class="k-n-worked" data-ui="content.worked" data-kind="' + esc(tag) + '" data-w="' + wkey(w) + '">' + COPY_BTN +
          ((w.steps || []).length > 1 ? '<button class="k-n-writeout" data-ui="content.writeout" type="button">Write it out</button>' : "") +
          '<figcaption class="k-n-worked-head"><span class="k-chip" data-tone="teal">' + esc(tagLabel) + "</span>" +
          (w.title ? '<span class="k-n-worked-title">' + inline(w.title) + "</span>" : "") +
          (w.src ? '<span class="k-n-worked-src">' + inline(w.src) + "</span>" : "") + "</figcaption>" +
          (w.q ? '<div class="k-n-wrow"><span class="k-n-wlabel">Given</span><div class="k-n-wbody">' + (typeof w.q === "string" ? '<div class="k-n-wq">' + rich(w.q) + "</div>" : renderBlocks(w.q)) +
            /* the question's own figure (5.19, 43a): a graph, a diagram, a table */
            (w.fig && window.KOS.figures ? KOS.figures.renderAll(w.fig) : "") + "</div></div>" : "") +
          '<ol class="k-n-wsteps">' + (w.steps || []).map(function (st, i) {
            if (typeof st === "string") st = { m: st };
            return '<li class="k-n-wrow"><span class="k-n-wlabel">Step ' + (i + 1) + '</span><div class="k-n-wbody">' +
              (st.h ? '<div class="k-n-wh">' + inline(st.h) + "</div>" : "") +
              (st.m != null ? '<div class="k-n-wm">' + rich(st.m) + "</div>" : "") +
              (st.fig && window.KOS.figures ? KOS.figures.renderAll(st.fig) : "") +
              (st.n ? '<div class="k-n-wn">' + inline(aqaWords(st.n)) + "</div>" : "") + "</div>" +
              /* a levels-of-response card (F201) is marked by level, not point by point */
              (st.mk && !lvlMarked(w) ? '<span class="k-n-wmk" title="Mark">' + esc(st.mk) + "</span>" : "") + "</li>";
          }).join("") + (lvlMarked(w) ? "" : workedTotal(w.steps, w.src)) + "</ol>" +
          (w.result ? '<div class="k-n-answer"><b>Answer</b><span>' + inline(w.result) + "</span></div>" : "") +
          /* "Your turn" (5.19, 43): a part to fill in that the app marks —
             a trace table, SQL that runs, a circuit, predict-then-Run */
          (w.try ? '<div class="k-n-wtry" data-ui="content.worked-try"><span class="k-kicker">Your turn</span>' + renderBlocks(w.try) + "</div>" : "") +
          "</figure>"; return;
      }
      /* a part to fill in (core/fillins.js): a placeholder carrying its spec,
         mounted by typeset() once it is in the page */
      var FILL = ["grid", "trace", "sql", "gates", "predict", "lab"];
      for (var fi = 0; fi < FILL.length; fi++) {
        if (b[FILL[fi]] != null && typeof b[FILL[fi]] !== "boolean" && !b.worked) {
          html += '<div class="k-fill-slot" data-ui="content.fill" data-kind="' + FILL[fi] + '" data-spec="' + esc(JSON.stringify(b[FILL[fi]])) + '"></div>';
          return;
        }
      }
      if (b.fig) {
        /* a declarative diagram — core/figures.js turns the spec into
           theme-coloured SVG; a missing engine degrades to nothing */
        html += window.KOS.figures ? KOS.figures.renderAll(b.fig) : ""; return;
      }
      if (b.svg) {
        html += '<figure class="k-n-fig">' + (b.svg.src || "") +
          (b.svg.cap ? "<figcaption>" + inline(b.svg.cap) + "</figcaption>" : "") + "</figure>"; return;
      }
      if (b.steps) {
        html += '<div class="k-n-steps" data-ui="content.steps">' + COPY_BTN + b.steps.map(function (st, i) {
          if (typeof st === "string") st = { n: st };
          return '<div class="k-n-step" data-ui="part.step" data-state="revealed"><span class="k-n-step-n" aria-hidden="true">' + (i + 1) + "</span>" +
            '<div class="k-n-step-body"><div class="k-n-step-h"><span class="sr-only">Step ' + (i + 1) + (st.h ? ": " : "") + "</span>" + (st.h ? inline(st.h) : "") + "</div>" +
            (st.m != null ? '<div class="k-n-step-m">' + esc(st.m) + "</div>" : "") +
            (st.n ? '<div class="k-n-step-note">' + inline(aqaWords(st.n)) + "</div>" : "") + "</div></div>";
        }).join("") + "</div>"; return;
      }
    })();
    return html;
  }

  /* Trigger KaTeX for a rendered block. KaTeX loads with `defer`, so on the very
     first boot render (main.js runs before deferred scripts finish) it may not be
     ready yet — in that case retry once the window finishes loading. */
  function typeset(container) {
    scrollTables(container);
    if (window.KOS.fillIns) KOS.fillIns.mount(container);
    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          {left: "$$", right: "$$", display: true},
          {left: "$", right: "$", display: false}
        ],
        /* KaTeX's default ignore list lacks <svg> — walking into inline SVG
           diagrams re-parented their <text> nodes and exploded the figure */
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option", "svg"],
        throwOnError: false
      });
    } else if (document.readyState !== "complete") {
      window.addEventListener("load", function () {
        if (window.renderMathInElement) typeset(container);
      }, { once: true });
    }
  }

  /* A notes table wider than a phone scrolls inside the shared scroller
     (edge fades and ‹ › arrows, invariant 50) rather than as a bare
     overflow box; one that fits shows neither and is no tab stop. */
  function scrollTables(container) {
    if (!container || !container.querySelectorAll || !(window.KOS.ui && KOS.ui.scroller)) return;
    [].forEach.call(container.querySelectorAll("[data-ui~='content.table-wrap']"), function (wrap) {
      if (wrap.parentNode && wrap.parentNode.hasAttribute && wrap.parentNode.hasAttribute("data-scroller")) return;
      var host = wrap.parentNode, at = wrap.nextSibling;
      var sc = KOS.ui.scroller(wrap, { label: "Table", className: "k-n-tablescroll", tabWhenScrolls: true,
        prevLabel: "Scroll the table left", nextLabel: "Scroll the table right" });
      host.insertBefore(sc, at);
    });
  }

  /* {diagram} buttons are emitted as HTML strings, so handle clicks by
     delegation — sims may not be registered yet at render time. */
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-ui~='content.diagram']") : null;
    if (btn && window.KOS.sims) KOS.sims.open(btn.dataset.sim);
  });

  /* a touch screen has no hover: a tap on a copyable block reveals its Copy
     (data-state="copy"), and a tap elsewhere hides it again */
  var COPY_BOX = "[data-ui~='content.callout'],[data-ui~='content.table-wrap'],[data-ui~='content.kv'],[data-ui~='content.steps'],[data-ui~='content.worked']";
  document.addEventListener("click", function (e) {
    if (!window.matchMedia || !window.matchMedia("(hover: none)").matches || !e.target.closest) return;
    if (e.target.closest("[data-ui~='content.copy']")) return;
    var box = e.target.closest(COPY_BOX);
    [].forEach.call(document.querySelectorAll("[data-state~='copy']"), function (b) {
      if (b !== box && KOS.ui) KOS.ui.state(b, "copy", false);
    });
    if (box && KOS.ui) KOS.ui.state(box, "copy", !KOS.ui.hasState(box, "copy"));
  });

  /* copy-to-clipboard on rendered code blocks (delegated) */
  document.addEventListener("click", function (e) {
    var cp = e.target && e.target.closest ? e.target.closest("[data-ui~='content.copy']") : null;
    if (!cp) return;
    var box = cp.closest("[data-ui~='content.code'],[data-ui~='content.callout'],[data-ui~='content.table-wrap'],[data-ui~='content.kv'],[data-ui~='content.steps'],[data-ui~='content.worked']");
    if (!box) return;
    /* read the LIVE element's innerText (a detached clone has no layout, so
       its innerText collapses to one line — the old bug). Hide the button
       during the read so the "Copy" label is excluded; tables keep their
       tab/newline structure, lists keep line breaks. */
    var text;
    var codeEl = box.matches('[data-ui~="content.code"]') ? box.querySelector("code") : null;
    if (codeEl) {
      text = codeEl.textContent.trim();
    } else {
      /* every copy button inside the box (a nested block has its own) and
         every decorative glyph (aria-hidden icons, kanji marks) stays out
         of the text — review A: copies carried "ⓘ" and "Copy" */
      var hide = [].slice.call(box.querySelectorAll("[data-ui~='content.copy'], [aria-hidden='true']"))
        .filter(function (n) { return !n.hidden; });
      hide.forEach(function (n) { n.hidden = true; });
      text = (box.innerText || box.textContent || "").trim();
      hide.forEach(function (n) { n.hidden = false; });
    }
    function done() {
      KOS.ui.state(cp, "copied", true);
      cp.textContent = "Copied";
      setTimeout(function () { KOS.ui.state(cp, "copied", false); cp.textContent = "Copy"; }, 1400);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.className = "sr-only";
        document.body.appendChild(ta); ta.select();
        document.execCommand("copy"); ta.remove(); done();
      } catch (err) { KOS.ui && KOS.ui.toast("Copy failed — select the code manually.", true); }
    }
  });

  /* Expansion files (js/data/content/bank-*.js) add to an entry rather than
     replace it: practice arrays concatenate, notes pages append, sims/gens
     union. The past-paper bank lives in its own files so the authored base
     stays readable and a bank file can be regenerated on its own. */
  /* CC-05: one past-paper question, one exam item. "AQA 2017 P1 Q05.5"
     (a bank) and "AQA June 2017 · P1 Q5.5" (a worked card) are the same
     question when the level, year, paper and question number agree */
  function paperKey(it) {
    var src = it && it.src ? String(it.src) : "";
    var y = /\b(20\d\d)\b/.exec(src), pq = /\bP(\d)\s*Q0*(\d+)((?:\.\d+)?(?:\s*\((?:[ivx]+|[a-z])\))*)/.exec(src);
    if (!y || !pq) return null;
    return (it.level === "AS" || /\bAS\b/.test(src) ? "AS" : "AL") + "|" + y[1] + "|" + pq[1] + "|" + pq[2] + pq[3].replace(/\s+/g, "");
  }
  /* a field no save, fork or copy carries (Object.assign and JSON skip it) */
  function hide(o, k, v) { Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true }); }
  /* an exam item examFromWorked() made from a worked card (CC-29) */
  function isDerived(it) { return !!(it && it._derived); }
  function extend(key, patch) {
    /* (a stand-in for a bundle still loading is not an entry to add to:
       js/core/lazy.js) */
    var cur = window.KOS_CONTENT[key];
    if (cur && KOS.lazy && KOS.lazy.isStub(cur)) cur = null;
    var e = window.KOS_CONTENT[key] = cur || {};
    ["flashcards", "quiz", "exam"].forEach(function (k) {
      if (!(patch[k] && patch[k].length)) return;
      var add = patch[k];
      if (k === "exam") {
        /* each item keeps the position it would have had (`oi`): a typed
           answer, its handwriting and its marks are keyed by it, so dropping
           a duplicate never hands one question's work to the next */
        if (e._examN == null) {
          e._examN = (e.exam || []).length;
          /* CC-29: the layout the banks were laid over, for
             js/core/repair-examkeys.js (never saved: not enumerable) */
          hide(e, "_examBase", e._examN);
          hide(e, "_examD", (e.exam || []).filter(isDerived).length);
          hide(e, "_examDrop", {});
        }
        var base = e._examN, have = {};
        e._examN += add.length;
        /* only Computer Science's banks repeat its worked cards' questions
           word for word; Maths' banks are new questions MODELLED on a paper
           and stay */
        var dedupe = /^compsci:/.test(key);
        (e.exam || []).forEach(function (it) { var pk = paperKey(it); if (pk) have[pk] = true; });
        add = add.map(function (it, j) { return Object.assign({}, it, { oi: base + j }); })
          .filter(function (it) {
            if (!dedupe) return true;
            var pk = paperKey(it);
            /* (by its key: an item's own `qk`, else its place) */
            if (pk && have[pk]) { if (e._examDrop) e._examDrop[it.qk != null ? "qk:" + it.qk : String(it.oi)] = pk; return false; }
            if (pk) have[pk] = true;
            return true;
          });
      }
      e[k] = (e[k] || []).concat(add);
    });
    if (patch.notes && patch.notes.length) e.notes = (e.notes || []).concat(patch.notes);
    ["sims", "gens"].forEach(function (k) {
      if (!patch[k]) return;
      e[k] = e[k] || [];
      patch[k].forEach(function (id) { if (e[k].indexOf(id) < 0) e[k].push(id); });
    });
    return e;
  }

  /* The deep maths files carry their past-paper practice as `worked`
     cards with the paper named in `src` ("AS June 2022 · P1 Q3 · 6 marks")
     and mark codes on every step. examFromWorked() turns those cards into
     the exam-item schema the Exam questions tab self-marks against, so a
     question is authored once: the card is the model answer, the item is
     the practice. Only exam-tagged cards with a plain-string question and
     a mark count in `src` qualify. `board` names the awarding body the
     paper belongs to (Edexcel for Maths, AQA for Computer Science). */
  function examFromWorked(notes, board) {
    var out = [];
    (notes || []).forEach(function (b) {
      var w = b && b.worked;
      if (!w || w.tag !== "exam" || typeof w.q !== "string" || !w.src) return;
      var mm = /(\d+)\s*marks?/.exec(w.src);
      if (!mm) return;
      /* CM-21: a card citing two questions ("… · 4 marks; A-level June 2022 ·
         P2 Q4 · 3 marks") is worth them all, and each tariff is stripped */
      var marks = (w.src.match(/(\d+)\s*marks?/g) || []).reduce(function (t, x) { return t + parseInt(x, 10); }, 0);
      var lvl = /^AS\b/.test(w.src) && !/;\s*A-level\b/.test(w.src) ? "AS" : null;
      var src = (board || "Edexcel") + " " + w.src.replace(/^(AS|A-level)\s*/, "").replace(/\s*·\s*\d+\s*marks?(?=\s*(;|$))/g, "");
      /* a question written in a board's style (IT: no past papers yet) is
         named as that, never "modelled on" a paper that does not exist */
      if (/^\w+-style\b/.test(w.src)) src = w.src.replace(/\s*·\s*\d+\s*marks?\s*$/, "");
      var ms = (w.steps || []).map(function (st) {
        /* a mark-scheme bullet keeps fenced code / tables intact; plain prose
           collapses single line wraps and converts display fractions */
        var raw = String(st.m || "").replace(/\\dfrac/g, "\\frac").replace(/\\displaystyle\s*/g, "");
        var hasSubparts = /(?:^|\n)\s*(?:\*\*)?\((?:[a-h]|i{1,3}|iv|vi{0,3})\)/.test(raw);
        var body = isBlockText(raw) || hasSubparts ? raw : raw.replace(/\n+/g, "; ");
        var line = (st.h ? "**" + st.h + "** " : "") + body;
        if (st.mk) line += (isBlockText(raw) ? "\n[" : " [") + st.mk + "]";
        return line;
      }).filter(function (l) { return l.trim(); });
      if (w.result) ms.push("**Answer:** " + w.result);
      var item = { q: w.q, marks: marks, ms: ms, src: src };
      /* the question's figure and any exam-appropriate interactive part go with
         it (5.19); embedded { lab } sandboxes and Notes-only "Your turn"
         variations never belong on Exam Questions */
      if (w.fig) item.fig = w.fig;
      /* a step's figure is what the answer looks like (89c) */
      var msFig = [];
      (w.steps || []).forEach(function (st) { if (st && st.fig) msFig = msFig.concat(Array.isArray(st.fig) ? st.fig : [st.fig]); });
      if (msFig.length) item.msFig = msFig;
      if (Array.isArray(w.try)) {
        var examTry = w.try.filter(function (tb) {
          if (!tb || typeof tb !== "object" || tb.lab || tb.notesOnly) return false;
          if (w.examTry === true) return true;
          var inner = tb.trace || tb.grid || tb.sql || tb.gates || tb.predict || null;
          var cap = inner && inner.cap ? String(inner.cap) : "";
          if (/^\s*(\*\*)?your turn\b|^\s*now\s+|^\s*the same\b|without the worked/i.test(cap)) return false;
          return true;
        });
        if (examTry.length) item.try = examTry;
      }
      if (lvl) item.level = lvl;
      if (Array.isArray(w.levels) && w.levels.length) item.levels = w.levels.slice();
      hide(item, "_derived", true);
      out.push(item);
    });
    return out;
  }

  KOS.content = {
    workedKey: wkey,
    get: function (sid, ref) { return window.KOS_CONTENT[sid + ":" + ref] || null; },
    extend: extend,
    examFromWorked: examFromWorked,
    isDerived: isDerived,
    has: function (sid, ref) { return !!window.KOS_CONTENT[sid + ":" + ref]; },
    renderBlocks: renderBlocks,
    splitPages: splitPages,
    typeset: typeset,
    inline: inline,
    rich: rich,
    isBlockText: isBlockText,
    aqaWords: aqaWords,
    paperKey: paperKey,
    markdown: markdown,
    CALLOUT_META: CALLOUT_META,
    highlight: highlightCode,
    coverage: function (sid, leaves) {
      var n = 0;
      leaves.forEach(function (l) { if (KOS.content.has(sid, l.ref)) n++; });
      return n;
    }
  };
})();
