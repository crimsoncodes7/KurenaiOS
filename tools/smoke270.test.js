/* Kurenai OS — smoke270.test.js
   Japanese's form exercises (24 December 2026, F3–F6): a grammar point that
   teaches a form (`conj`) is asked as a form to pick and a form to type, both
   judged by the conjugation engine (invariants 113 and 114).

     A · PICK. Four distinct options, one of them right; the asked form and its
         meaning are shown; a slip says WHY it is wrong; the answer locks
     B · TYPE. The right form in romaji passes, a known slip is wrong with its
         reason, a near miss can be retried
     C · A PICTURE TO COME. A scene or a panel whose picture does not load
         leaves a described ground, never a broken image, and its balloons work
     D · A SENTENCE TYPED agrees with the same sentence in tiles and with a
         gap: what one takes, the others take, and a wrong one stays wrong
     E · A NOTE never gives the word it is asked under

   Run: node tools/smoke270.test.js */
"use strict";
const { boot } = require("./lib/app-harness");
const steps = [];
function step(name, fn) { steps.push([name, fn]); }
function assert(c, m) { if (!c) throw new Error(m); }
let app, K, doc;
const q = (s, r) => r.querySelector(s), qa = (s, r) => Array.from(r.querySelectorAll(s));
const TAKAI = { dict: "高い", kana: "たかい", cls: "i" }, KAKU = { dict: "書く", kana: "かく", cls: "godan" };

function open(skill, t, kind) {
  app.window.KOS_JA.author.gram("t-form", "てすと", "a test form", { says: [app.window.KOS_JA.author.s("{高|たか}いです。", "たかいです", "It's expensive.")], conj: [t] });
  let ex = null;
  const today = K.srs.todayISO;
  for (let d = 1; d <= 28 && (!ex || ex.kind !== kind); d++) { K.srs.todayISO = () => "2027-02-" + String(d).padStart(2, "0"); ex = K.jaRun.exercise("g:t-form|" + skill); }
  K.srs.todayISO = today;
  assert(ex && ex.kind === kind, skill + " asks a " + kind);
  const host = doc.createElement("div"); doc.body.appendChild(host);
  const got = [];
  K.jaRun.mount(host, ex, (r) => got.push(r));
  return { host, ex, got };
}

step("boot", async () => { app = await boot({ eager: true, clock: "2026-12-24T12:00:00" }); K = app.KOS; doc = app.document; await app.settle(); assert(!app.errors.length, "boot errors: " + app.errors); });

const say = (g, en) => { const it = app.window.KOS_JA.ITEMS[g]; return [it, it.says.find((s) => s.en === en)]; };
const typedAs = (g, en, v) => K.jaRun.sayCheck(...say(g, en), v).verdict;
step("D · tiles, gaps and typing agree on every sentence they share", () => {
  const J = app.window.KOS_JA, V = K.jaValid, kana = (t) => t.replace(/\{[^|}]+\|([^}]+)\}/g, "$1").replace(/[、。？！]/g, "");
  let orders = 0, gaps = 0;
  const perms = (a) => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map((r) => [x].concat(r)));
  Object.values(J.ITEMS).filter((it) => it.kind === "grammar").forEach((it) => (it.says || []).forEach((sw) => {
    (it.builds || []).filter((b) => b.en === sw.en).forEach((b) => perms(b.chunks.map((c) => c.id)).forEach((o) => {
      const r = V.check("order-graph", o, b); if (!/correct|accepted/.test(r.verdict)) return;
      const text = kana(o.map((id) => b.chunks.find((c) => c.id === id).t).join("")); orders++;
      assert(/correct|accepted/.test(K.jaRun.sayCheck(it, sw, text).verdict), "tiles take it, typing refuses it: " + text);
    }));
    (it.particles || []).filter((p) => p.en === sw.en).forEach((p) => p.options.forEach((o) => {
      const v = V.check("particle-slot", o, p).verdict, text = kana(p.before + o + p.after), typed = K.jaRun.sayCheck(it, sw, text).verdict; gaps++;
      if (/correct|accepted/.test(v)) assert(/correct|accepted/.test(typed), "the gap takes it, typing refuses it: " + text);
      else assert(!/correct|accepted/.test(typed), "the gap refuses it, typing takes it: " + text);
    }));
  }));
  assert(orders > 100 && gaps > 100, "sentences compared: " + orders + " orders, " + gaps + " gaps");
  [["g:kono", "This shop is cheap.", "このおみせはやすいです"], ["g:doko-ni", "Where is the phone?", "けいたいはどこにありますか"], ["g:nande", "How does the teacher go home?", "せんせいはなにでいえにかえりますか"],
    ["g:mou", "The teacher has already gone home.", "せんせいはもういえにかえりました"], ["g:masenka", "Would you like to come to my house sometime?", "こんどいえへきませんか"], ["g:mashou", "Let's meet in front of the station.", "えきまえであいましょう"],
    ["g:kono", "This shop is cheap.", "kono omise ha yasui desu"]]
    .forEach(([g, en, v]) => assert(/correct|accepted/.test(typedAs(g, en, v)), v + " is right"));
  [["g:kono", "This shop is cheap.", "このおみせはたかいです"], ["g:doko-ni", "Where is the phone?", "かばんはどこにありますか"], ["g:mashou", "Let's meet in front of the station.", "えきのまえにあいましょう"]]
    .forEach(([g, en, v]) => assert(!/correct|accepted/.test(typedAs(g, en, v)), v + " is not"));
});

step("E · a word's note is shown without the word", () => {
  const J = app.window.KOS_JA;
  Object.keys(J.ITEMS).filter((k) => /^w:/.test(k) && J.ITEMS[k].note).forEach((k) => {
    const it = J.ITEMS[k], host = doc.createElement("div"); doc.body.appendChild(host);
    assert(!/[{}|]/.test(it.note), k + ": a note is plain text");
    K.jaRun.mount(host, { kind: "meaning-word", key: k + "|W", item: it }, () => {});
    const shown = q(".k-ja-word-big small", host).textContent;
    assert(shown && shown.indexOf(it.w) < 0 && shown.indexOf(it.r) < 0, k + ": its note gives it away: " + shown);
    host.remove();
  });
});

step("A · a form to pick: four options, one right, a slip told why", () => {
  const t = app.window.KOS_JA.author.form(TAKAI, "past", "It was expensive.", "{高|たか}い");
  const { host, ex, got } = open("R", t, "form-pick");
  assert(ex.options.length === 4 && new Set(ex.options).size === 4, "four distinct options: " + ex.options);
  assert(ex.options.includes("高かったです") && ex.options.includes("高いでした"), "the right form among the usual slips");
  assert(/polite past.*It was expensive/.test(q("[data-ui~='ja.form-asked']", host).textContent), "the asked form and its meaning");
  const bad = qa("[data-ui~='ja.option']", host).find((b) => b.textContent.indexOf("高いでした") >= 0);
  bad.click();
  assert(got.length === 1 && got[0].verdict === "wrong", "a slip is wrong");
  assert(/changes its own ending/.test(host.textContent), "and says why: " + host.textContent.slice(-160));
  qa("[data-ui~='ja.option']", host).forEach((b) => b.click());
  assert(got.length === 1, "one answer an exercise");
  host.remove();
});

step("A2 · a wrong option is a form already taught, while there are enough", () => {
  const J = app.window.KOS_JA, ks = Object.keys(J.ITEMS).filter((k) => /^g:/.test(k) && J.LESSONS["3.4"].items.concat(J.LESSONS["3.5"].items).includes(k) && (J.ITEMS[k].conj || []).some((c) => c.target === "neg"));
  assert(ks.length === 2, "3.4 and 3.5 each teach a negative");
  const today = K.srs.todayISO; let seen = 0;
  ks.forEach((k) => { for (let d = 1; d <= 28; d++) {
    K.srs.todayISO = () => "2027-02-" + String(d).padStart(2, "0");
    const ex = K.jaRun.exercise(k + "|R");
    if (ex.kind !== "form-pick") continue;
    seen++; assert(!ex.options.some((o) => /かった|でした/.test(o)), k + " offers the past, which F5 teaches: " + ex.options);
  } });
  K.srs.todayISO = today;
  assert(seen > 4, "the forms were asked");
});

step("B · a form to type: right in romaji, a slip explained", () => {
  const t = app.window.KOS_JA.author.form(KAKU, "tekudasai", "Please write it.", "{書|か}く");
  const type = (v) => {
    const o = open("W", t, "conjugate");
    q("[data-ui~='ja.answer']", o.host).value = v; q("[data-ui~='ja.check']", o.host).click();
    const out = { verdict: (o.got[0] || {}).verdict, text: o.host.textContent, retry: !!q("[data-ui~='ja.retry']", o.host) };
    o.host.remove(); return out;
  };
  assert(/correct|accepted/.test(type("kaite kudasai").verdict), "かいてください in romaji passes");
  const slip = type("書きてください");
  assert(slip.verdict === "wrong" && /changes sound/.test(slip.text), "書きてください is wrong, and why");
  assert(type("kaitekudasa").retry, "a near miss can be tried again");
});

step("C · a picture not made yet leaves a described ground", () => {
  const p = K.jaUI.panel({ img: "ja.panel.none", w: 1800, h: 1344, alt: "Akari points at a map.", bubbles: [{ who: "akari", ja: "ここです。", en: "Here.", x: 20, y: 20, rx: 10, ry: 10, tail: [25, 40] }] });
  const s = K.jaUI.scene({ title: "t", bg: "ja.bg.none", left: "akari", right: "yota", alt: "A park.", lines: [{ who: "akari", ja: "ここです。", en: "Here." }] });
  [[p, "img.k-ja-manga-art", "Akari points at a map."], [s, "img.k-ja-vn-bg", "A park."]].forEach(([node, sel, alt]) => {
    doc.body.appendChild(node);
    q(sel, node).dispatchEvent(new app.window.Event("error"));
    const w = q("[data-ui~='ja.art-wait']", node);
    assert(w && !q(sel, node) && w.getAttribute("aria-label") === alt && /Picture to come/.test(w.textContent), "the ground names what it will show: " + alt);
  });
  assert(q("[data-ui~='ja.panel-bubble']", p), "the balloons stay");
});

(async () => {
  let failed = 0;
  for (const [name, fn] of steps) {
    try { await fn(); console.log("  ok   " + name); } catch (e) { failed++; console.log("  FAIL " + name + "\n       " + e.message); }
  }
  console.log(failed ? "SMOKE270 FAIL — " + failed : "SMOKE270 PASS — forms to pick and type (" + steps.length + " steps)");
  process.exit(failed ? 1 : 0);
})();
