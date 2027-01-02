/* Kurenai OS — core/governor.js
   The Behavioural Governor: HP, gold, XP/level, avatar, and feature gating.

   Design contract (Build 2a):
   - HP gates ONLY the enrichment layer (labs, sims, gold shop). Spec reading,
     notes, personal notes, per-topic flashcards, quizzes and exam questions
     NEVER lock, at any HP.
   - Gold buys one-time permanent lab/sim unlocks + cosmetics. Worked examples,
     flashcards and quizzes are free forever.
   - XP is a pure progress metric — nothing gates on it except the default
     avatar seal library, which unlocks by level.                              */
(function () {
  "use strict";
  window.KOS = window.KOS || {};
  var store = KOS.store;

  function G() { return store.state.governor; }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }

  /* ================= HP ================= */
  var HP_STATE = [
    /* HP is a wellbeing signal, not a lock: nothing in the app closes on low
       HP any more (it used to suspend labs, sims and the shop — study material
       behind a health bar was the wrong trade). Critical still halves the
       restore trickle, and the recovery checklist is how you climb back. */
    { id: "healthy",  min: 60, label: "Healthy",  desc: "Everything open." },
    { id: "strained", min: 30, label: "Strained", desc: "Nothing locks — but the drains are catching up with you. Clear a few due cards or finish a session to recover." },
    { id: "critical", min: 0,  label: "Critical", desc: "Recovery Mode: HP restores at half rate until the checklist lifts you back to Strained. Nothing locks." }
  ];
  function hpState() {
    var hp = G().hp;
    return hp >= 60 ? "healthy" : hp >= 30 ? "strained" : "critical";
  }
  function hpStateInfo() {
    var id = hpState();
    return HP_STATE.find(function (s) { return s.id === id; });
  }

  var DAY_DRAIN = 15;        // per fully-missed day with zero session activity
  var BACKLOG_LIMIT = 30;    // due-queue size that starts hurting
  var BACKLOG_DRAIN = 10;    // once per day while over the limit

  /* Boot-time (and midnight-crossing) tick: apply drains for elapsed days.
     ONCE ACROSS TABS (the RC5 review): every open tab runs this, and the
     drain is keyed by a marker (lastTick, lastBacklogDrain), so it runs as a
     store transaction — under the write lock, after taking in what the
     other tabs wrote — and the second tab finds the day already ticked. */
  /* the queue's size, the plan and its reviews may all have moved on another
     device: signed in, the backlog part waits for this load's first pull, and
     for a fresh one when the app has slept since (the HP it took would sync to
     the account), and is asked again until then */
  var asks = 0, FRESH = 45 * 60 * 1000;      /* three of the background cycles */
  function held() {
    var c = KOS.cloudsync;
    if (!c || !c.settled || !(KOS.cloud && KOS.cloud.configured && KOS.cloud.configured())) return false;
    var at = KOS.cloud.userId && KOS.cloud.userId() ? c.lastSync() : 0;      /* 0: signed out, nothing to be older than */
    if (c.settled() && (at === 0 || (at && Date.now() - at < FRESH))) { asks = 0; return false; }
    if (asks++ < 24) setTimeout(tick, 5000);      /* two minutes; the half-hourly tick after that */
    return true;
  }
  function tick() {
    function body() {
      var g = G(), today = KOS.srs.todayISO();
      if (!g.lastTick) { g.lastTick = today; return; }
      if (g.lastTick > today) g.lastTick = today;   // clock moved back — be lenient

      /* drain each fully-elapsed day that had no session activity */
      var cursor = g.lastTick;
      while (cursor < today) {
        /* a name already in `hpLost` was taken: a device a day behind may have put the marker back */
        if (!KOS.sessions.hasActivity(cursor, null) && !taken(cursor + ":day")) lose(DAY_DRAIN, cursor + ":day");
        cursor = KOS.srs.addDays(cursor, 1);
      }

      /* backlog pressure: due queue past the threshold costs HP once a day,
         unless a catch-up plan is being kept (invariant 111d) */
      if (g.lastBacklogDrain !== today && !taken(today + ":backlog") && !(KOS.catchup && KOS.catchup.pausing(today)) && KOS.srs.dueCount() > BACKLOG_LIMIT && !held()) {
        lose(BACKLOG_DRAIN, today + ":backlog");
        g.lastBacklogDrain = today;
      }
      g.lastTick = today;
    }
    if (store.transact) store.transact(body, function () { if (KOS.refreshHUD) KOS.refreshHUD(); });
    else { body(); store.save(); }
  }

  /* EVERY HP LOSS HAS A NAME (invariant 33e): `hpLost` keeps what each one
     took, "<day>:day", "<day>:backlog" or "<day>:focus:<session>", so two
     devices that both lost it for the same thing lose it once between them.
     120 days are kept. */
  function taken(name) { var l = G().hpLost; return !!(l && l[name]); }
  function lose(amount, name) {
    var g = G(), was = g.hp, old = KOS.srs.addDays(KOS.srs.todayISO(), -120), lost = g.hpLost || (g.hpLost = {});
    g.hp = clamp(g.hp - amount);
    if (g.hp < was) lost[name] = (lost[name] || 0) + was - g.hp;
    Object.keys(lost).forEach(function (k) { if (k < old && k !== name) delete lost[k]; });
  }

  /* HP restore — halved trickle while Critical so it can't be gamed back
     instantly; the Recovery checklist is the intended route out. */
  function restoreHp(amount) {
    var g = G();
    if (hpState() === "critical") amount = Math.ceil(amount / 2);
    g.hp = clamp(g.hp + amount);
  }

  /* immediate HP nick (Build 2b: focus-session distraction penalty) */
  function drainHp(amount, what) {
    var g = G();
    lose(amount, KOS.srs.todayISO() + ":" + what);
    store.save();
    if (KOS.refreshHUD) KOS.refreshHUD();
    return g.hp;
  }

  /* ================= XP / level ================= */
  /* XP to go from level n to n+1: 100 + 50·(n−1). Pure progress, no gating. */
  function levelInfo(xp) {
    var level = 1, need = 100, rem = xp;
    while (rem >= need) { rem -= need; level++; need = 100 + 50 * (level - 1); }
    return { level: level, into: rem, need: need };
  }
  function level() { return levelInfo(G().xp).level; }

  /* ================= awards ================= */
  /* Build 6.5 — the focus award as ONE PURE FUNCTION. The setup screen and
     the running stage quote the deal from here, and onSession pays from the
     same arithmetic, so a preview can never drift from the payout. It reads
     nothing and writes nothing: HP is quoted at face value (the Critical
     half-trickle is applied by restoreHp at payment time, and the preview
     says so rather than pretending to model it). */
  /* THE ONE DEFINITION of a Focus award (invariant 4a), under one of two
     rules chosen by the session's mode (focusRule):

     "pomodoro" — Pomodoro, unchanged: a completed session pays
       XP 10 + minutes, gold 3 + 2 per full 25 minutes, HP 6; ending before
       the first full cycle forfeits the award.
     "blocks" — Custom, Stopwatch and Study-until (roadmap 1.6): every FULL
       10 minutes of focus is one block, and ending early keeps the blocks
       already earned. A block pays 12 XP and 1 gold, and 2 HP up to 6 HP
       a session. Under 10 minutes earns nothing and is not complete. Set
       against Pomodoro's rate: 30 min 36 XP / 3 gold / 6 HP (Pomodoro 25:
       35 / 5 / 6), 60 min 72 / 6 / 6, 120 min 144 / 12 / 6 — XP tracks
       Pomodoro, gold stays at or under it, and HP (a wellbeing signal,
       invariant 2) is capped as Pomodoro's is.

     Both rules take the same pause economy: the first pause is free and
     each further one takes 15% off XP and gold, to a floor of 25%. A
     record logged before 1.6 carries no rule and reads as "pomodoro"
     (Custom used that rule then), so an old entry never re-prices. */
  var BLOCK_SECS = 600, BLOCK_XP = 12, BLOCK_GOLD = 1, BLOCK_HP = 2, BLOCK_HP_CAP = 6;
  /* A routine kept (roadmap 5.10, invariant 143): one step pays what a
     habit tick always paid; more required steps pay more, to a ceiling; a
     day kept at its minimum pays a habit's tick; past the daily cap
     (metrics.capped) nothing. The one definition, for previews and pay. */
  function routineAward(m) {
    m = m || {};
    if (m.capped) return { xp: 0, gold: 0, hp: 0 };
    /* PR-24: a day first kept at its minimum, then in full, is topped up
       ONCE by the difference (KOS.routines records how the day was paid) */
    if (m.topUp) {
      var full = routineAward({ req: m.req }), least = routineAward({ req: m.req, min: true });
      return { xp: Math.max(0, full.xp - least.xp), gold: Math.max(0, full.gold - least.gold), hp: Math.max(0, full.hp - least.hp) };
    }
    var req = Math.max(1, +m.req || 1);
    if (m.min || req === 1) return { xp: 5, gold: 1, hp: 2 };
    if (req <= 4) return { xp: Math.min(14, 5 + 3 * (req - 1)), gold: 1, hp: 3 };
    return { xp: Math.min(25, 5 + 3 * (req - 1)), gold: 2, hp: 4 };
  }
  function focusRule(mode) {
    return mode === "custom" || mode === "stopwatch" || mode === "until" ? "blocks" : "pomodoro";
  }
  function focusAward(m) {
    m = m || {};
    var mins = m.mins != null ? m.mins : 0;
    var extraPauses = Math.max(0, (m.pauses || 0) - 1);
    var mult = extraPauses ? Math.max(0.25, 1 - 0.15 * extraPauses) : 1;
    var rule = m.rule === "blocks" || m.rule === "pomodoro" ? m.rule
      : (m.mode === "stopwatch" || m.mode === "until" ? "blocks" : "pomodoro");
    if (rule === "blocks") {
      var secs = Math.max(0, m.secs != null ? Number(m.secs) || 0 : mins * 60);
      var blocks = Math.floor(secs / BLOCK_SECS);
      var next = BLOCK_SECS - (secs % BLOCK_SECS);
      if (!blocks) {
        return { rule: rule, blocks: 0, xp: 0, gold: 0, hp: 0, forfeited: false, complete: false,
          nextBlockIn: next, extraPauses: extraPauses, penaltyPct: 0 };
      }
      return {
        rule: rule, blocks: blocks, complete: true,
        xp: Math.round(BLOCK_XP * blocks * mult),
        gold: Math.round(BLOCK_GOLD * blocks * mult),
        hp: Math.min(BLOCK_HP_CAP, BLOCK_HP * blocks),
        forfeited: false,
        nextBlockIn: next,
        extraPauses: extraPauses,
        penaltyPct: Math.round((1 - mult) * 100)
      };
    }
    if (!m.complete) {
      return { rule: rule, xp: 0, gold: 0, hp: 0, forfeited: true, complete: false, extraPauses: extraPauses, penaltyPct: 0 };
    }
    return {
      rule: rule,
      xp: Math.round((10 + mins) * mult),
      gold: Math.round((3 + 2 * Math.floor(mins / 25)) * mult),
      hp: 6,
      forfeited: false,
      complete: true,
      extraPauses: extraPauses,
      penaltyPct: Math.round((1 - mult) * 100)
    };
  }
  var FOCUS_BLOCK = { secs: BLOCK_SECS, xp: BLOCK_XP, gold: BLOCK_GOLD, hp: BLOCK_HP, hpCap: BLOCK_HP_CAP };

  /* what the LAST session actually paid — the completion review reports the
     real figures (streak bonuses included), never a second guess at them */
  var lastAward = null;

  /* Session-type → base award. XP and gold always land; HP goes through the
     Critical trickle. One toast summarises the take. */
  function onSession(e) {
    var g = G();
    var before = levelInfo(g.xp).level;
    var xp = 0, gold = 0, hp = 0, notes = [];
    var m = e.metrics || {};

    /* a CORRECTION (quality W1, the DI-27 clean-up, decision B1): a one-off
       ledger entry that takes back pay the app gave in error, so XP and gold
       still move only through the ledger (invariant 1). It carries its own
       negative award, clamped so neither balance goes below 0; it is not
       activity, study or rest (sessions.js), earns no streak milestone and
       is left out of Reports' "earned". */
    if (e.type === "correction") {
      /* a REFUND (W5, the theme cull) is the one correction that gives gold
         back: what a retired item cost, through the ledger like every other
         balance move, and still no activity, study or "earned" */
      var dx = Math.min(0, Math.round(+m.xp || 0)), dg = m.refund ? Math.max(0, Math.round(+m.gold || 0)) : Math.min(0, Math.round(+m.gold || 0));
      var dh = Math.min(0, Math.round(+m.hp || 0));
      dx = Math.max(dx, -g.xp); dg = Math.max(dg, -g.gold); dh = Math.max(dh, -g.hp);
      g.xp += dx; g.gold += dg; g.hp += dh;
      e.award = { xp: dx, gold: dg };
      if (dh) e.award.hp = dh;   /* an Undo takes back the HP its tick restored */
      lastAward = { xp: dx, gold: dg, hp: 0, notes: [m.refund ? "refund" : "correction"], levelUp: false, level: levelInfo(g.xp).level };
      store.save();
      if (KOS.refreshHUD) KOS.refreshHUD();
      return;
    }

    if (e.type === "flashcards") { var fp = sessionPrice(e.type, m); xp = fp.xp; gold = fp.gold; hp = fp.hp; }
    else if (e.type === "due-review") {
      /* the backlog bonus is part of the entry once seen, so a later
         re-price (W2) never takes it back or pays it twice */
      if (m.done !== false && !m.cleared && KOS.srs.dueCount() === 0) m.cleared = true;
      var dp = sessionPrice(e.type, m); xp = dp.xp; gold = dp.gold; hp = dp.hp;
      if (m.cleared) notes.push("backlog cleared");
    }
    else if (e.type === "quiz") {
      var pct = m.pct || 0;
      xp = 10 + Math.round(pct / 10); hp = 4;
      gold = pct >= 80 ? 10 : 2;
      if (pct >= 80) notes.push("high score");
    }
    else if (e.type === "exam") { xp = 12; gold = 2; hp = 3; }
    else if (e.type === "code") {
      /* Code (roadmap 5.3): KOS.code.award() is the one definition. A
         re-run, a pass after the answer was opened, a retrieval past the
         daily cap and lesson practice all log activity and pay nothing —
         and say nothing here: the page shows its own "No reward · why". */
      var ca = KOS.code && KOS.code.award ? KOS.code.award(m) : { xp: 0, gold: 0, hp: 0 };
      if (!ca.xp && !ca.gold && !ca.hp) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: [], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        store.save();
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = ca.xp; gold = ca.gold; hp = ca.hp;
      if (m.phone) notes.push("phone task");
    }
    else if (e.type === "ja") {
      /* Japanese (roadmap 5.5): KOS.ja.award() is the one definition — a
         review session's capped XP, a lesson, checkpoint or stage gate once.
         A session past the daily cap pays nothing and says so on its page. */
      var ja = KOS.ja && KOS.ja.award ? KOS.ja.award(m) : { xp: 0, gold: 0, hp: 0 };
      if (!ja.xp && !ja.gold && !ja.hp) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: [], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        if (m.sid) e.receipt = { xp: 0, gold: 0, hp: 0 };
        store.save();
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = ja.xp; gold = ja.gold; hp = ja.hp;
    }
    else if (e.type === "creatives") {
      /* Creatives (roadmap 5.7 item 3): KOS.creatives.award() is the one definition — a
         micro-study's first passed check, a drill batch once a day per type, a project once.
         Everything else (a re-save, a promotion, a critique) logs activity and pays nothing. */
      var cr = KOS.creatives && KOS.creatives.award ? KOS.creatives.award(m) : { xp: 0, gold: 0, hp: 0 };
      if (!cr.xp && !cr.gold && !cr.hp) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: [], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        store.save();
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = cr.xp; gold = cr.gold; hp = cr.hp;
    }
    else if (e.type === "todo" && m.external) {
      /* roadmap 5.15 (invariant 160): reminders ticked in Todoist or
         Google Tasks are activity for the day and pay nothing */
      lastAward = { xp: 0, gold: 0, hp: 0, notes: ["ticked elsewhere"], levelUp: false };
      e.award = { xp: 0, gold: 0 };
      store.save();
      if (KOS.refreshHUD) KOS.refreshHUD();
      return;
    }
    else if (e.type === "mind") {
      /* Mind (roadmap 5.9): KOS.mind.award() is the one definition — a review block's capped
         XP, a lesson, checkpoint or path once. Writing pays nothing; the Daily 15 pays as Focus. */
      var mi = KOS.mind && KOS.mind.award ? KOS.mind.award(m) : { xp: 0, gold: 0, hp: 0 };
      if (!mi.xp && !mi.gold && !mi.hp) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: [], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        if (m.sid) e.receipt = { xp: 0, gold: 0, hp: 0 };
        store.save();
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = mi.xp; gold = mi.gold; hp = mi.hp;
    }
    else if (e.type === "todo" && m.routine) {
      var ra = routineAward(m);
      if (!ra.xp && !ra.gold && !ra.hp) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: ["past today's routine cap"], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        store.save();
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = ra.xp; gold = ra.gold; hp = ra.hp;
    }
    else if (e.type === "todo") { xp = 5; gold = 1; hp = 2; }
    else if (e.type === "tracker") { xp = 8; gold = 1; hp = 2; }
    else if (e.type === "media") {
      /* Collection Matrix (Build 3a): a small trickle for logging what you
         watched/read. HP stays at 0 BY CONTRACT — this module never drains
         or restores HP (sessions.js also hides media from the day-drain). */
      if (m.action === "sync-reward") {
        /* Build 3j — a pull that discovered progress made elsewhere
           (mal-sync, site edits). Proportional to the watermark delta,
           capped so even a month of catch-up can't outpay real study:
           a unit is one episode/chapter, an advance one status step up. */
        var units = Math.min(m.units || 0, 50);
        var advances = Math.min(m.advances || 0, 10);
        xp = Math.min(4 + units + 3 * advances, 60);
        gold = Math.min(1 + Math.floor(units / 4) + advances, 12);
        hp = 0;
        notes.push("synced progress");
      } else {
        xp = 4; gold = 1; hp = 0;
      }
    }
    else if (e.type === "focus") {
      /* Build 2b — the real focus award. Ended-early sessions log but forfeit
         the whole award; extra pauses (first is free) shave XP/gold 15% each;
         distraction HP nicks were already applied live by the timer. */
      var fa = focusAward({ complete: m.complete, rule: m.rule, mode: m.mode,
        secs: m.secs != null ? m.secs : e.dur,
        mins: m.mins || Math.round((e.dur || 0) / 60), pauses: m.pauses });
      if (fa.rule === "blocks" && !fa.blocks) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: ["under 10 minutes — nothing earned yet"], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        store.save();
        if (KOS.ui) KOS.ui.toast("Focus session logged — under 10 minutes, so nothing earned yet.");
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      if (fa.forfeited) {
        lastAward = { xp: 0, gold: 0, hp: 0, notes: ["ended early — award forfeited"], levelUp: false };
        e.award = { xp: 0, gold: 0 };
        store.save();
        if (KOS.ui) KOS.ui.toast("Focus session logged — ended early, award forfeited.");
        if (KOS.refreshHUD) KOS.refreshHUD();
        return;
      }
      xp = fa.xp; gold = fa.gold; hp = fa.hp;
      if (fa.extraPauses) {
        notes.push(fa.extraPauses + " extra pause" + (fa.extraPauses > 1 ? "s" : "") + " −" + fa.penaltyPct + "%");
      }
      if (m.distractions) notes.push(m.distractions + " distraction" + (m.distractions > 1 ? "s" : ""));
    }

    /* streak milestone bonuses (once per milestone per streak-run). The
       receipt is the day the run REACHED the milestone, counted from the
       run's real last day: a run that ends yesterday (nothing studied yet
       today — a habit tick or an episode logs first) used to be counted
       from today, its key slid a day, and the bonus paid again (HR-16).
       A key one day off is the old reckoning of the same run: a new run
       cannot reach the milestone again within a day. */
    /* ST-20: when several milestones are new at once (records missing on
       a fresh device, say) only the HIGHEST pays; the lower ones are
       recorded as reached without pay. The note names the milestone paid,
       once, never the run's length per milestone. `ms` on the award is the
       bonus gold, so an Undo of the tick can reverse the tick's own pay and
       leave the milestone alone. */
    var stk = KOS.sessions.streak(null);
    var today = KOS.srs.todayISO();
    var runEnd = KOS.sessions.hasStreakActivity(today) ? today : KOS.srs.addDays(today, -1);
    var msNew = 0;
    g.milestones = g.milestones || {};
    [3, 7, 14, 30, 60, 100].forEach(function (ms) {
      var key = "streak" + ms;
      if (stk < ms) return;
      var reached = KOS.srs.addDays(runEnd, -(stk - ms)), have = g.milestones[key];
      if (have && (have === reached || have === KOS.srs.addDays(reached, -1) || have === KOS.srs.addDays(reached, 1))) return;
      g.milestones[key] = reached;
      msNew = Math.max(msNew, ms);
    });
    /* W2: a session in progress keeps a RECEIPT, what it has been paid so
       far at its nominal price (before the streak bonus and the HP rules),
       so a later upsert pays only the difference (onUpsert) */
    if (m.sid) e.receipt = { xp: xp, gold: gold, hp: hp };
    if (msNew) { gold += msNew; notes.push(msNew + "-day streak"); }

    g.xp += xp;
    g.gold += gold;
    var hpBefore = g.hp;
    restoreHp(hp);
    /* the award rides on its own ledger entry (Reports 5.1: "earned this
       week" is a sum over the period, never a difference of running
       totals that purchases and cloud merges also move) */
    e.award = { xp: xp, gold: gold };
    if (msNew) e.award.ms = msNew;
    /* the HP this entry actually restored (after the Critical halving and
       the cap), so an Undo can take back exactly that */
    if (g.hp - hpBefore > 0) e.award.hp = g.hp - hpBefore;
    store.save();

    var after = levelInfo(g.xp).level;
    lastAward = { xp: xp, gold: gold, hp: hp, notes: notes.slice(), levelUp: after > before, level: after };
    var msg = "+" + xp + " XP · +" + gold + " gold" + (notes.length ? " · " + notes.join(", ") : "");
    if (after > before) msg += " · LEVEL " + after + "!";
    /* a session still in progress (W2) says nothing per answer: its pay is
       named once, when it is finished — unless something else happened */
    var quiet = !!m.sid && m.done === false && !notes.length && after === before;
    if (KOS.ui && !quiet) KOS.ui.toast(msg);
    if (KOS.refreshHUD) KOS.refreshHUD();
  }

  /* W2 (§A6): what a resumable session is worth at its metrics, the ONE
     definition onSession and onUpsert both read. While it is in progress
     (`done: false`) each card pays as it is rated; the flat part (the
     session's XP floor, gold and HP) comes when it is finished. An entry
     with no `done` is a finished one: history is never re-priced. */
  function sessionPrice(type, m) {
    m = m || {};
    var part = m.done === false, c = m.cards || 0;
    if (type === "flashcards") return part ? { xp: c, gold: 0, hp: 0 } : { xp: 15 + c, gold: 3, hp: 4 };
    if (type === "due-review") {
      return part ? { xp: c * 2, gold: 0, hp: 0 } : { xp: 20 + c * 2, gold: 5 + (m.cleared ? 20 : 0), hp: 6 + (m.cleared ? 6 : 0) };
    }
    if (type === "ja" && m.kind === "session") return KOS.ja && KOS.ja.award ? KOS.ja.award(m) : { xp: 0, gold: 0, hp: 0 };
    /* MI-22: a Mind card run in progress pays its capped XP as it goes */
    if (type === "mind" && m.kind === "reviews") return KOS.mind && KOS.mind.award ? KOS.mind.award(m) : { xp: 0, gold: 0, hp: 0 };
    return null;
  }
  /* an entry KOS.sessions.upsert brought up to date: pay the difference
     between what it is worth now and its receipt. Never negative — a
     figure that fell is not taken back here (corrections do that). */
  function onUpsert(e, said) {
    var g = G(), m = e.metrics || {};
    if (e.type === "due-review" && m.done !== false && !m.cleared && KOS.srs.dueCount() === 0) m.cleared = true;
    var p = sessionPrice(e.type, m);
    if (!p) return null;
    var r = e.receipt || { xp: 0, gold: 0, hp: 0 };
    var dx = Math.max(0, p.xp - (r.xp || 0)), dg = Math.max(0, p.gold - (r.gold || 0)), dh = Math.max(0, p.hp - (r.hp || 0));
    var before = levelInfo(g.xp).level, hpBefore = g.hp;
    g.xp += dx; g.gold += dg;
    if (dh) restoreHp(dh);
    e.receipt = { xp: Math.max(r.xp || 0, p.xp), gold: Math.max(r.gold || 0, p.gold), hp: Math.max(r.hp || 0, p.hp) };
    e.award = e.award || { xp: 0, gold: 0 };
    e.award.xp = (e.award.xp || 0) + dx;
    e.award.gold = (e.award.gold || 0) + dg;
    if (g.hp - hpBefore > 0) e.award.hp = (e.award.hp || 0) + (g.hp - hpBefore);
    store.save();
    var after = levelInfo(g.xp).level, notes = m.cleared ? ["backlog cleared"] : [];
    /* the session's whole pay so far: what its end screen and toast name */
    lastAward = { xp: e.receipt.xp, gold: e.receipt.gold, hp: e.receipt.hp, notes: notes, levelUp: after > before, level: after,
      delta: { xp: dx, gold: dg, hp: dh } };
    /* said: the session ends in the finished dialog, which names its pay */
    if (KOS.ui && !said && m.done !== false && (dx || dg || dh)) {
      KOS.ui.toast("+" + e.receipt.xp + " XP · +" + e.receipt.gold + " gold" + (notes.length ? " · " + notes.join(", ") : "") +
        (after > before ? " · LEVEL " + after + "!" : ""));
    } else if (KOS.ui && after > before) KOS.ui.toast("LEVEL " + after + "!");
    if (KOS.refreshHUD) KOS.refreshHUD();
    return lastAward;
  }

  /* ================= gold catalog ================= */
  /* Pricing rebalanced in Build 3j (the 2a numbers were flagged
     placeholders from day one). Anchor: a steady study day yields roughly
     15–30 gold (sessions 1–10 each, quiz ≥80% +10, clearing the due queue
     +20, streak milestones on top). So: a BIG lab ≈ a week of real study
     (180), a focused sim ≈ 3–4 days (100), an OS theme is the prestige
     cosmetic (140), and the small cosmetics sit at 2–3 days (70–90) so
     there is always something within reach. Existing owned items keep
     working — ids never change, only prices did. */
  var CATALOG = [
    /* functional: one-time permanent lab/sim unlocks */
    { id: "trace",            kind: "lab",   name: "Trace Lab",              price: 180, desc: "Stacks, queues, lists & trees animated with trace tables." },
    { id: "oop",              kind: "lab",   name: "OOP Sandbox",            price: 180, desc: "Drag class blocks, draw inheritance, read the C#." },
    { id: "logic-lab",        kind: "lab",   name: "Logic Lab",              price: 100, desc: "Boolean expressions with live truth tables." },
    { id: "sort-viz",         kind: "lab",   name: "Sort Visualiser",        price: 100, desc: "Bubble vs merge — watch the Big-O gap appear." },
    { id: "fsm-lab",          kind: "lab",   name: "FSM Lab",                price: 100, desc: "Feed strings through acceptor state machines." },
    { id: "fn-transform",     kind: "lab",   name: "Function Transformer",   price: 100, desc: "y = a·f(bx + c) + d with exam wording written for you." },
    { id: "trig-circle",      kind: "lab",   name: "Trig Circle",            price: 100, desc: "Unit circle explorer for the wave functions." },
    { id: "integration-area", kind: "lab",   name: "Integration Area",       price: 100, desc: "Definite integrals as signed area, live." },
    /* cosmetic: OS theme variants over the Linear Void default (Build 4.0).
       23 palettes generated from tools/theme-lab-raw.json. Their CSS is
       rebuilt as semantic-token overrides in css/themes.css (UI rebuild
       M13); until then every id renders as the default. sw = shop swatch
       preview.
       The retired kin/shinku/aoi/sumi ids fall back to the default theme in
       applyCosmetics(); owned copies simply stop being applicable. */
    /* The two FREE themes (audit G-06). Every other theme is 140 gold, which
       left a user whose device is in dark mode with a bright parchment app
       and no way out but grinding. price 0 => owns() is true without buying,
       and an unset theme follows prefers-color-scheme in CSS. */
    { id: "theme-atelier-dawn", kind: "theme", name: "Atelier Dawn", price: 0, desc: "Graphite's light twin: warm paper, near-white cards, the same accents darkened for daylight.", theme: "atelier-dawn", sw: ["#5D6BA8", "#A97F2F", "#7D9B76"] },
    { id: "theme-atelier-dusk", kind: "theme", name: "Atelier Dusk", price: 0, desc: "Graphite, the default: a graphite ground, flat cards and one crimson accent.", theme: "atelier-dusk", sw: ["#8E9BD8", "#D8AC5A", "#9DBE95"] },
    /* cosmetic: kanji seal variants (the topbar mark) */
    { id: "seal-homura", kind: "seal", name: "焔 Homura seal", price: 70, art: "app.seal.homura", desc: "Flame variant of the OS mark.", glyph: "焔" },
    { id: "seal-tsuki",  kind: "seal", name: "月 Tsuki seal",  price: 70, art: "app.seal.tsuki", desc: "Moon variant of the OS mark.", glyph: "月" },
    { id: "seal-ryuu",   kind: "seal", name: "竜 Ryū seal",    price: 70, art: "app.seal.ryuu", desc: "Dragon variant of the OS mark.", glyph: "竜" },
    { id: "seal-sakura", kind: "seal", name: "桜 Sakura seal", price: 70, art: "app.seal.sakura", desc: "Blossom variant — for the spring seasons.", glyph: "桜" },
    { id: "seal-rai",    kind: "seal", name: "雷 Rai seal",    price: 70, art: "app.seal.rai", desc: "Thunder variant of the OS mark.", glyph: "雷" },
    { id: "seal-hoshi",  kind: "seal", name: "星 Hoshi seal",  price: 70, art: "app.seal.hoshi", desc: "Star variant of the OS mark.", glyph: "星" },
    /* cosmetic: avatar frames */
    { id: "frame-gold",     kind: "frame", painted: true, retired: true, art: "app.frame.gilt", name: "Gilt ring",      price: 90, desc: "Gold, with a fine outer line and engraved studs at full size." },
    { id: "frame-crimson",  kind: "frame", painted: true, retired: true, art: "app.frame.bloom", name: "Kurenai bloom",  price: 90, desc: "Crimson petals from the brand bloom, around the HP ring." },
    { id: "frame-jade",     kind: "frame", painted: true, retired: true, art: "app.frame.jade", name: "Jade band",      price: 90, desc: "A jade band with a single bead at the top." },
    { id: "frame-amethyst", kind: "frame", painted: true, retired: true, art: "app.frame.amethyst", name: "Amethyst orbit", price: 90, desc: "A violet orbit in the IT hue, with a small moon." },
    /* cosmetic: Collection Matrix — bookshelf skins (Books' Physical tab) */
    { id: "shelf-walnut",    kind: "shelfskin", art: "app.shelf.walnut", name: "Walnut grain",     price: 80, desc: "Vertical walnut grain, a framed edge and a lit board lip." },
    { id: "shelf-lacquer",   kind: "shelfskin", art: "app.shelf.lacquer", name: "Black lacquer",    price: 80, desc: "Dark gloss with a diagonal sheen and a gold maki-e line." },
    { id: "shelf-vermilion", kind: "shelfskin", art: "app.shelf.vermilion", name: "Vermilion shrine", price: 80, desc: "Torii posts, a black lintel and shide paper — the shelf as a small shrine." },
    /* cosmetic: Collection Matrix — Shrine card border styles */
    { id: "shrine-gilded", kind: "shrinestyle", art: "app.shrinecard.gilded", name: "Gilded torii", price: 80, desc: "Double gold borders on every enshrined card." },
    { id: "shrine-ink",    kind: "shrinestyle", art: "app.shrinecard.ink", name: "Ink brush",    price: 80, desc: "Washi cards with an offset ink shadow, monochrome covers and brushed rank marks." },
    { id: "shrine-neon",   kind: "shrinestyle", art: "app.shrinecard.neon", name: "Neon shrine",  price: 80, desc: "Glowing cyan edges, pink for rank 01, and a faint grid behind the hall." },
    /* cosmetic: painted profile banners — the backdrop of the identity card
       on the Governor's Seat and the home profile band. A custom image
       upload is always free (it's your own picture); these are the painted
       house set. */
    { id: "banner-dawn",    kind: "banner", name: "Dawn over the fields", price: 60, desc: "First light on wheat and mist.", banner: "dawn",    sw: ["#E9CE9E", "#CB9D62", "#9FB0C7"] },
    { id: "banner-lantern", kind: "banner", name: "Lantern dusk",         price: 60, desc: "Paper lanterns against a violet evening.", banner: "lantern", sw: ["#54487A", "#8B6FA8", "#D9A25F"] },
    { id: "banner-tide",    kind: "banner", name: "Tide glass",           price: 60, desc: "Cold green sea-glass and foam.", banner: "tide",    sw: ["#7FA294", "#B9CDC1", "#51707F"] },
    { id: "banner-inknight", kind: "banner", name: "Ink night",           price: 60, desc: "Deep indigo with a thin gold horizon.", banner: "inknight", sw: ["#2A3050", "#4B5378", "#C09239"] },

    /* ---- the art and shop audit (roadmap 5.13, docs/app-art.md; design
       turn 34g): priced for a long grind. `art` is the picture in
       assets/app/img/ (KOS.art.src). The four CSS banners above are
       retired: owned copies keep working, never sold again (`retired`). */
    { id: "outfit-winter",  kind: "outfit", name: "Winter",      price: 4500, art: "app.skin.kurenai.winter",  outfit: "winter",  desc: "A long coat and a knitted scarf, the flower still in her hair." },
    { id: "outfit-yukata",  kind: "outfit", name: "Yukata",      price: 4500, art: "app.skin.kurenai.yukata",  outfit: "yukata",  desc: "A summer yukata for festival evenings." },
    { id: "outfit-exam",    kind: "outfit", name: "Exam season", price: 4500, art: "app.skin.kurenai.exam",    outfit: "exam",    desc: "A grey cardigan, a white shirt and her reading glasses." },
    { id: "outfit-rain",    kind: "outfit", name: "Rain",        price: 4500, art: "app.skin.kurenai.rain",    outfit: "rain",    desc: "A raincoat and a clear umbrella." },
    { id: "outfit-newyear", kind: "outfit", name: "New Year",    price: 4500, art: "app.skin.kurenai.newyear", outfit: "newyear", desc: "A furisode for the first shrine visit of the year." },
    { id: "outfit-dayoff",  kind: "outfit", name: "Day off",     price: 4500, art: "app.skin.kurenai.dayoff",  outfit: "dayoff",  desc: "A cream hoodie for a slow Sunday." },
    { id: "outfit-gala",    kind: "outfit", name: "Gala",        price: 10000, art: "app.skin.kurenai.gala",   outfit: "gala", prestige: true, desc: "The prestige gown. Months of gold, and she knows it." },
    { id: "scene-library",  kind: "scene", name: "The library",    price: 0,    art: "app.focus.library", scene: "library", desc: "Late light between the stacks. The free default." },
    { id: "scene-train",    kind: "scene", name: "The night train", price: 1800, art: "app.focus.train",   scene: "train",   desc: "A window seat and the city going by." },
    { id: "scene-shrine",   kind: "scene", name: "The shrine",     price: 1800, art: "app.focus.shrine",  scene: "shrine",  desc: "A quiet shrine path under cedar." },
    { id: "scene-cafe",     kind: "scene", name: "The café",       price: 1800, art: "app.focus.cafe",    scene: "cafe",    desc: "Rain on the glass, a cup going cold." },
    { id: "scene-rooftop",  kind: "scene", name: "The rooftop",    price: 1800, art: "app.focus.rooftop", scene: "rooftop", desc: "The city at night from the roof." },
    { id: "scene-snow",     kind: "scene", name: "First snow",     price: 1800, art: "app.focus.snow",    scene: "snow",    desc: "A warm room and snow at the window." },
    { id: "hall-lantern", kind: "hall", name: "Lantern hall",   price: 2500, art: "app.shrine.lantern", hall: "lantern", desc: "Paper lanterns down a lacquered hall." },
    { id: "hall-moon",    kind: "hall", name: "Moon hall",      price: 2500, art: "app.shrine.moon",    hall: "moon",    desc: "A moon window with an empty frame for your rank 01." },
    { id: "hall-gold",    kind: "hall", name: "Gold-leaf hall", price: 2500, art: "app.shrine.gold",    hall: "gold",    desc: "Gold leaf on the screens, lit low." },
    { id: "pbanner-dawn",     kind: "banner", painted: true, name: "Dawn",       price: 1200, art: "app.banner.dawn",     desc: "First light over mist and fields." },
    { id: "pbanner-lantern",  kind: "banner", painted: true, name: "Lantern",    price: 1200, art: "app.banner.lantern",  desc: "Paper lanterns on a violet evening." },
    { id: "pbanner-tide",     kind: "banner", painted: true, name: "Tide",       price: 1200, art: "app.banner.tide",     desc: "Sea glass and foam." },
    { id: "pbanner-inknight", kind: "banner", painted: true, name: "Ink night",  price: 1200, art: "app.banner.inknight", desc: "Deep indigo and a thin gold horizon." },
    { id: "pbanner-sakura",   kind: "banner", painted: true, name: "Sakura",     price: 1200, art: "app.banner.sakura",   desc: "Blossom over a river at dusk." },
    { id: "pbanner-snow",     kind: "banner", painted: true, name: "First snow", price: 1200, art: "app.banner.snow",     desc: "A still town under new snow." },
    { id: "finish-washi", kind: "finish", name: "Washi",  price: 800, art: "app.finish.washi", desc: "Your share card on kozo paper." },
    { id: "finish-foil",  kind: "finish", name: "Foil",   price: 800, art: "app.finish.foil",  desc: "A gold-foil edge on your share card." },
    { id: "finish-film",  kind: "finish", name: "Film",   price: 800, art: "app.finish.film",  desc: "A film-grain finish on your share card." },
    { id: "avatar-fox",      kind: "avatar", name: "Fox",      price: 500, art: "app.avatar.fox", desc: "A fox mask, red and white." },
    { id: "avatar-cat",      kind: "avatar", name: "Cat",      price: 500, art: "app.avatar.cat", desc: "A sleepy cat on a cushion." },
    { id: "avatar-crane",    kind: "avatar", name: "Crane",    price: 500, art: "app.avatar.crane", desc: "A paper crane." },
    { id: "avatar-rabbit",   kind: "avatar", name: "Moon rabbit", price: 500, art: "app.avatar.rabbit", desc: "The rabbit in the moon." },
    { id: "avatar-koi",      kind: "avatar", name: "Koi",      price: 500, art: "app.avatar.koi", desc: "A koi turning in dark water." },
    { id: "avatar-lamp",     kind: "avatar", name: "Desk lamp", price: 500, art: "app.avatar.lamp", desc: "The lamp on a late night." },
    { id: "avatar-camellia", kind: "avatar", name: "Camellia", price: 500, art: "app.avatar.camellia", desc: "One red camellia." },
    { id: "avatar-dragon",   kind: "avatar", name: "Dragon",   price: 500, art: "app.avatar.dragon", desc: "A coiled ink dragon." },
    { id: "avatar-owl",      kind: "avatar", name: "Owl",      price: 500, art: "app.avatar.owl", desc: "A night owl, naturally." },
    { id: "avatar-sakura",   kind: "avatar", name: "Sakura",   price: 500, art: "app.avatar.sakura", desc: "A blossom branch." },
    { id: "avatar-lantern",  kind: "avatar", name: "Lantern",  price: 500, art: "app.avatar.lantern", desc: "A paper lantern, lit." },
    { id: "avatar-bloom",    kind: "avatar", name: "Bloom",    price: 500, art: "app.avatar.bloom", desc: "The Kurenai bloom." },
    { id: "frame-sakura",   kind: "frame", painted: true, name: "Sakura ring",  price: 800, art: "app.frame.sakura", desc: "A painted ring of blossom." },
    { id: "frame-ice",      kind: "frame", painted: true, name: "Ice ring",     price: 800, art: "app.frame.ice", desc: "Frost crystals round your avatar." },
    { id: "frame-ember",    kind: "frame", painted: true, name: "Ember ring",   price: 800, art: "app.frame.ember", desc: "Embers drifting round the edge." },
    { id: "frame-lacquer",  kind: "frame", painted: true, name: "Lacquer ring", price: 800, art: "app.frame.lacquer", desc: "Black lacquer and a gold line." },
    { id: "frame-wisteria", kind: "frame", painted: true, name: "Wisteria",     price: 800, art: "app.frame.wisteria", desc: "Wisteria falling round the ring." },
    { id: "frame-koi",      kind: "frame", painted: true, name: "Koi ring",     price: 800, art: "app.frame.koi", desc: "Two koi chasing round." },
    { id: "shelf-paulownia", kind: "shelfskin", name: "Paulownia", price: 800, art: "app.shelf.paulownia", desc: "Pale kiri wood, the shelf of a good chest." },
    { id: "shelf-steel",     kind: "shelfskin", name: "Steel and glass", price: 800, art: "app.shelf.steel", desc: "Brushed steel and glass." },
    { id: "shelf-oak",       kind: "shelfskin", name: "Library oak", price: 800, art: "app.shelf.oak", desc: "Old oak from a reading room." },
    { id: "shelf-bamboo",    kind: "shelfskin", name: "Bamboo",    price: 800, art: "app.shelf.bamboo", desc: "Split bamboo, light and green." },
    { id: "shelf-sakura",    kind: "shelfskin", name: "Sakura wood", price: 800, art: "app.shelf.sakura", desc: "Cherry wood with a pink grain." },
    { id: "shrine-moon",     kind: "shrinestyle", name: "Moon",     price: 900, art: "app.shrinecard.moon", desc: "Silver and night blue." },
    { id: "shrine-moth",     kind: "shrinestyle", name: "Moth",     price: 900, art: "app.shrinecard.moth", desc: "Dusty wings and lamp light." },
    { id: "shrine-camellia", kind: "shrinestyle", name: "Camellia", price: 900, art: "app.shrinecard.camellia", desc: "Red camellia and dark leaves." },
    { id: "shrine-lacquer",  kind: "shrinestyle", name: "Lacquer",  price: 900, art: "app.shrinecard.lacquer", desc: "Black lacquer and maki-e gold." },
    { id: "shrine-frost",    kind: "shrinestyle", name: "Frost",    price: 900, art: "app.shrinecard.frost", desc: "Frost on glass." },
    { id: "seal-yuki",   kind: "seal", name: "雪 Yuki seal",   price: 400, art: "app.seal.yuki",   desc: "Snow variant of the OS mark.",   glyph: "雪" },
    { id: "seal-hana",   kind: "seal", name: "花 Hana seal",   price: 400, art: "app.seal.hana",   desc: "Flower variant of the OS mark.", glyph: "花" },
    { id: "seal-yume",   kind: "seal", name: "夢 Yume seal",   price: 400, art: "app.seal.yume",   desc: "Dream variant of the OS mark.",  glyph: "夢" },
    { id: "seal-katana", kind: "seal", name: "刀 Katana seal", price: 400, art: "app.seal.katana", desc: "Blade variant of the OS mark.",  glyph: "刀" },
    { id: "seal-tsuru",  kind: "seal", name: "鶴 Tsuru seal",  price: 400, art: "app.seal.tsuru",  desc: "Crane variant of the OS mark.",  glyph: "鶴" },
    { id: "seal-hikari", kind: "seal", name: "光 Hikari seal", price: 400, art: "app.seal.hikari", desc: "Light variant of the OS mark.",  glyph: "光" },
    { id: "paper-kraft",    kind: "paper", name: "Kraft",            price: 400, paper: "kraft",    desc: "Brown kraft paper, lined." },
    { id: "paper-slate",    kind: "paper", name: "Dark slate grid",  price: 400, paper: "slate",    desc: "A dark grid for late nights." },
    { id: "paper-iso",      kind: "paper", name: "Isometric dots",   price: 400, paper: "iso",      desc: "Dots on a 60° lattice, for 3D sketches." },
    { id: "paper-manuscript", kind: "paper", name: "Manuscript",     price: 400, paper: "manuscript", desc: "Genkō squares for writing Japanese." },
    { id: "paper-staff",    kind: "paper", name: "Music staff",      price: 400, paper: "staff",    desc: "Five-line staves." },
    { id: "paper-graph",    kind: "paper", name: "2 mm graph",       price: 400, paper: "graph",    desc: "Fine graph paper for plots." },
    { id: "penset-study",  kind: "penset", name: "Study set",  price: 500, penset: "study",  desc: "Ink, an amber mark and a green note." },
    { id: "penset-exam",   kind: "penset", name: "Exam set",   price: 500, penset: "exam",   desc: "Black pen, red pen and pencil." },
    { id: "penset-sketch", kind: "penset", name: "Sketch set", price: 500, penset: "sketch", desc: "Graphite, wash and highlight." },
    /* "Your own picture" (roadmap 5.14): uploading is an unlock, an area at
       a time or all of them; a picture set before keeps showing */
    { id: "upload-home",   kind: "unlock", name: "Home's hero",       price: 3000, area: "home",   desc: "Your own picture behind the greeting." },
    { id: "upload-focus",  kind: "unlock", name: "Focus stage",       price: 3000, area: "focus",  desc: "Your own picture behind the timer." },
    { id: "upload-shrine", kind: "unlock", name: "Shrine hall",       price: 3000, area: "shrine", desc: "Your own picture behind rank 01." },
    { id: "upload-banner", kind: "unlock", name: "Profile banner",    price: 3000, area: "banner", desc: "Upload your own profile banner." },
    { id: "upload-vault",  kind: "unlock", name: "Vault heroes and Seasonal", price: 3000, area: "vault", desc: "Your own banner on a vault's Spotlight and the Seasonal hero." },
    { id: "upload-all",    kind: "unlock", name: "Every area",        price: 12000, area: "all", desc: "Your own picture everywhere a picture can go (saves 3,000)." }
  ];
  /* the four CSS banners are retired (decision 5): an owned copy keeps working */
  CATALOG.forEach(function (c) { if (c.kind === "banner" && !c.painted) c.retired = true; });
  /* the CSS gradient frames are retired too (W5, SC-28, decision B6): an owned copy keeps working */
  CATALOG.forEach(function (c) { if (c.kind === "frame" && !c.painted) c.retired = true; });
  /* preset banner paints, keyed by the catalog `banner` field */
  var BANNER_CSS = {
    dawn: "background-image:radial-gradient(140% 160% at 8% 0%, rgba(233,206,158,.85), rgba(203,157,98,.55) 45%, rgba(159,176,199,.5) 100%);",
    lantern: "background-image:radial-gradient(90% 130% at 85% 10%, rgba(217,162,95,.55), transparent 55%), linear-gradient(115deg, #544878 0%, #8B6FA8 60%, #A98BB8 100%);",
    tide: "background-image:radial-gradient(120% 150% at 90% 100%, rgba(81,112,127,.6), transparent 60%), linear-gradient(110deg, #8FB0A2 0%, #B9CDC1 55%, #9FB8C4 100%);",
    inknight: "background-image:radial-gradient(140% 90% at 50% 108%, rgba(192,146,57,.5), transparent 45%), linear-gradient(160deg, #2A3050 0%, #3A4166 55%, #4B5378 100%);"
  };
  var BANNER_DARK = { lantern: true, inknight: true, tide: false, dawn: false };
  var SEAL_GLYPHS = { kurenai: "紅", "seal-homura": "焔", "seal-tsuki": "月", "seal-ryuu": "竜",
                      "seal-sakura": "桜", "seal-rai": "雷", "seal-hoshi": "星", "seal-yuki": "雪", "seal-hana": "花", "seal-yume": "夢", "seal-katana": "刀", "seal-tsuru": "鶴", "seal-hikari": "光" };

  function catalog() { return CATALOG.slice(); }
  function item(id) { return CATALOG.find(function (c) { return c.id === id; }); }
  /* a price-0 catalogue entry is owned by everyone, always — the free themes
     must not depend on a purchase record that a fresh install has never made */
  function owns(id) {
    var c = item(id);
    if (c && c.price === 0) return true;
    return G().owned.indexOf(id) !== -1;
  }
  function buy(id) {
    /* the Badge Wall re-reads this domain shortly after (roadmap 5.16) */
    if (KOS.achievements) KOS.achievements.touch("governor");
    var g = G(), it = item(id);
    if (!it) return { ok: false, msg: "Unknown item." };
    if (owns(id)) return { ok: false, msg: "Already owned." };
    if (g.gold < it.price) return { ok: false, msg: "Not enough gold — " + (it.price - g.gold) + " more needed." };
    g.gold -= it.price;
    g.owned.push(id);
    store.save();
    if (KOS.refreshHUD) KOS.refreshHUD();
    return { ok: true, msg: it.name + " unlocked." };
  }

  /* ================= feature gating ================= */
  /* Gold-gated sim ids → catalog item that unlocks them. The four tl-* trace
     structures belong to the Trace Lab purchase. Sims not listed here are
     free (HP-gated only). */
  var SIM_ITEM = {
    "logic-lab": "logic-lab", "sort-viz": "sort-viz", "fsm-lab": "fsm-lab",
    "fn-transform": "fn-transform", "trig-circle": "trig-circle",
    "integration-area": "integration-area",
    "tl-stack": "trace", "tl-queue": "trace", "tl-list": "trace", "tl-tree": "trace"
  };
  var VIEW_ITEM = { trace: "trace", oop: "oop" };

  /* Can this sim mount right now? {ok} or {ok:false, why:"gold", item}.
     HP never gates (see HP_STATE); only the one-time gold unlock does. */
  function simAccess(simId) {
    var itemId = SIM_ITEM[simId];
    if (itemId && !owns(itemId)) return { ok: false, why: "gold", item: item(itemId) };
    return { ok: true };
  }
  function viewAccess(viewId) {
    if (viewId === "sims") return { ok: true };
    var itemId = VIEW_ITEM[viewId];
    if (itemId && !owns(itemId)) return { ok: false, why: "gold", item: item(itemId) };
    return { ok: true };
  }

  /* Wrap the lab views once everything is registered (called from main.js).
     The sims view gates per-sim inside its own tabs on the gold unlock alone;
     the "hp" branch below is kept only so an old access verdict cannot throw. */
  /* a gated lab or simulation (invariant 2: gold gates labs and sims
     only). Inline in a topic's Simulations tab it is one row — the mark,
     what it is, why it is closed, and Unlock (frame 8h); as a whole page it
     is the same statement centred, with a way back. */
  function lockPanel(main, access, backLabel, opts) {
    var el = KOS.ui.el;
    opts = opts || {};
    var it = access.item, name = it.name;
    /* what the one unlock opens (SC-38): the Trace Lab opens four sims */
    var opens = Object.keys(SIM_ITEM).filter(function (k) { return SIM_ITEM[k] === it.id; });
    var also = opens.length > 1 ? " · opens all " + opens.length + " of its labs" : "";
    var why = "Locked · " + KOS.ui.num(it.price) + " gold, a one-time unlock" + also;
    var afford = G().gold >= it.price;
    function unlock() {
      var r = buy(it.id);
      KOS.ui.toast(r.ok ? it.name + " unlocked. " + KOS.ui.num(G().gold) + " gold left." : r.msg, !r.ok);
      if (r.ok) KOS.rerender();
    }
    function toShop() { if (KOS.openShop) KOS.openShop({ dept: "labs" }); else KOS.show("governor", "shop"); }
    function act(primary) {
      return afford
        ? el("button", { type: "button", class: "k-btn" + (primary ? " k-btn--primary" : ""), "data-ui": "gov.lock-unlock", "data-intent": primary ? "primary" : null,
          text: "Unlock · " + KOS.ui.num(it.price), onclick: function () {
            KOS.ui.confirm({ title: "Unlock " + name + "?", mark: "解", confirm: "Unlock · " + KOS.ui.gold(it.price),
              body: KOS.ui.gold(it.price) + " · " + KOS.ui.gold(G().gold - it.price) + " left after" + also }, unlock); } })
        : el("button", { type: "button", class: "k-btn" + (primary ? " k-btn--primary" : ""), "data-ui": "gov.lock-shop", "data-intent": primary ? "primary" : null,
          text: KOS.ui.num(it.price - G().gold) + " gold more · Labs →", onclick: toShop });
    }
    if (opts.compact) {
      main.appendChild(el("section", { class: "k-card k-lock", "data-ui": "gov.lock", "data-state": "compact", "aria-label": name + " — locked" }, [
        el("span", { class: "k-lock-mark", lang: "ja", "aria-hidden": "true", text: "錠" }),
        el("span", { class: "k-lock-txt" }, [el("b", { text: name }), el("span", { text: why })]),
        act(false)
      ]));
      return;
    }
    main.appendChild(el("section", { class: "k-card k-lock", "data-ui": "gov.lock", "aria-label": name + " — locked" }, [
      el("span", { class: "k-lock-mark", lang: "ja", "aria-hidden": "true", text: "錠" }),
      el("h1", { class: "k-lock-title", text: "Locked — " + name }),
      el("p", { class: "k-lock-why", text: name + " is a one-time unlock: " + KOS.ui.num(it.price) + " gold" + (opens.length > 1 ? ", and it opens all " + opens.length + " of its labs" : "") +
        ". Gold comes from Focus, reviews, quizzes, papers and the Collection; study never locks." }),
      el("div", { class: "k-lock-actions", "data-ui": "lab.controls" }, [
        el("button", { type: "button", class: "k-btn", text: backLabel || "← Home", onclick: function () { KOS.show("home"); } }),
        act(true),
        afford ? el("button", { type: "button", class: "k-btn k-btn--quiet", "data-ui": "gov.lock-shop", text: "See the Labs", onclick: toShop }) : null
      ].filter(Boolean))
    ]));
  }
  var gatesHooked = false;
  function installGates() {
    /* CARBON-SWEEP2-1: the labs load on first use, after boot; each time
       the bundle lands the real views are gated again. Idempotent: a
       stand-in or a view already gated is left alone. */
    if (!gatesHooked && KOS.lazy && KOS.lazy.on) {
      gatesHooked = true;
      KOS.lazy.on(function (name) { if (name === "labs") installGates(); });
    }
    /* the sims view gates each lab itself: a locked lab keeps its shape
       with the price on its stage (frame 20i, labs/sims.js) */
    ["trace", "oop"].forEach(function (v) {
      var orig = KOS.views[v];
      if (!orig || orig.lazyStandIn || orig.gated) return;
      var gated = KOS.views[v] = function (main, arg) {
        var acc = viewAccess(v);
        if (!acc.ok) {
          KOS.shell.tree("none");
          lockPanel(main, acc);
          return;
        }
        orig(main, arg);
      };
      gated.gated = true;
    });
  }

  /* ================= avatar ================= */
  /* Default library: procedural SVG seals, geometric/kanji-adjacent, crimson +
     gold, unlocking progressively by level. */
  function sealSvg(spec) {
    var K = "#6D7BB8", K2 = "#98A3D4", GD = "#C09239", INK = "#2E2A22";
    var defs = '<circle cx="32" cy="32" r="30" fill="' + INK + '" stroke="' + spec.ring + '" stroke-width="2.5"/>';
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + spec.name + '">' +
      defs + spec.art
        .replace(/\{K\}/g, K).replace(/\{K2\}/g, K2).replace(/\{G\}/g, GD).replace(/\{I\}/g, INK) +
      "</svg>";
  }
  var SEALS = [
    { id: "seal-ember", name: "Ember", minLevel: 1, ring: "#8C7CFF",
      art: '<circle cx="32" cy="32" r="17" fill="none" stroke="{K}" stroke-width="2"/>' +
           '<circle cx="32" cy="32" r="8" fill="{K}"/>' +
           '<circle cx="32" cy="32" r="23" fill="none" stroke="{G}" stroke-width="1" stroke-dasharray="2 5"/>' },
    { id: "seal-facet", name: "Facet", minLevel: 2, ring: "#35D7FF",
      art: '<polygon points="32,12 49,32 32,52 15,32" fill="none" stroke="{G}" stroke-width="2"/>' +
           '<polygon points="32,20 42,32 32,44 22,32" fill="{K}"/>' +
           '<line x1="32" y1="12" x2="32" y2="52" stroke="{G}" stroke-width="1"/>' },
    { id: "seal-torii", name: "Torii", minLevel: 3, ring: "#8C7CFF",
      art: '<path d="M15 24 h34 M18 30 h28 M22 30 v18 M42 30 v18 M13 22 q19 -6 38 0" fill="none" stroke="{K}" stroke-width="3" stroke-linecap="round"/>' +
           '<circle cx="32" cy="41" r="3.4" fill="{G}"/>' },
    { id: "seal-asanoha", name: "Asanoha", minLevel: 5, ring: "#35D7FF",
      art: '<g stroke="{K}" stroke-width="1.6" fill="none">' +
           '<polygon points="32,13 48.5,22.5 48.5,41.5 32,51 15.5,41.5 15.5,22.5"/>' +
           '<line x1="32" y1="13" x2="32" y2="51"/><line x1="15.5" y1="22.5" x2="48.5" y2="41.5"/>' +
           '<line x1="48.5" y1="22.5" x2="15.5" y2="41.5"/></g>' +
           '<circle cx="32" cy="32" r="4.5" fill="{G}"/>' },
    { id: "seal-getsuei", name: "Getsuei", minLevel: 8, ring: "#8C7CFF",
      art: '<circle cx="32" cy="32" r="18" fill="{K}"/>' +
           '<circle cx="39" cy="27" r="15" fill="{I}"/>' +
           '<circle cx="45" cy="20" r="2.4" fill="{G}"/><circle cx="20" cy="44" r="1.7" fill="{G}"/>' +
           '<circle cx="32" cy="32" r="23" fill="none" stroke="{G}" stroke-width="1" stroke-dasharray="1 6"/>' }
  ];
  function seals() { return SEALS.slice(); }
  function sealById(id) { return SEALS.find(function (s) { return s.id === id; }); }
  function sealUnlocked(s) { return level() >= s.minLevel; }

  /* Returns a DOM node for the current avatar at a given px size. */
  /* frame 22a: the returned node is the FRAME HOST — the portrait inside
     it keeps its box (and its clip), and a worn frame is drawn outside
     that box by the host's own layers, past whatever HP ring surrounds it
     (the ring says how far via --frame-out), so a frame never covers the
     arc and never changes layout. data-fsize thins it out at small sizes. */
  /* each painted frame's opening, MEASURED from its art (W5, SC-01/03/06/
     21): [diameter, centre x, centre y] as fractions of the square box the
     picture is drawn into (contain). The frame is sized so its opening meets
     the avatar's outer edge, centred on the opening, not on the picture. */
  var FRAME_HOLE = {"app.frame.amethyst": [0.77, 0.498, 0.502], "app.frame.bloom": [0.763, 0.501, 0.502], "app.frame.ember": [0.764, 0.5, 0.499],
    "app.frame.gilt": [0.775, 0.501, 0.502], "app.frame.ice": [0.745, 0.5, 0.499], "app.frame.jade": [0.772, 0.5, 0.498], "app.frame.koi": [0.732, 0.501, 0.501],
    "app.frame.lacquer": [0.745, 0.5, 0.502], "app.frame.sakura": [0.767, 0.499, 0.496], "app.frame.wisteria": [0.703, 0.505, 0.514]};
  function frameArt(fr) {
    if (!fr || !fr.painted || !fr.art) return null;
    var h = FRAME_HOLE[fr.art] || [0.66, 0.5, 0.5];
    return KOS.ui.el("img", { class: "k-avatar-frame-art", src: "assets/app/img/" + fr.art + ".webp", alt: "", "aria-hidden": "true", decoding: "async",
      style: "--fh: " + h[0] + "; --fcx: " + h[1] + "; --fcy: " + h[2] });
  }
  /* how far a painted frame reaches past its ring's box (SC-03, SC-08):
     a host that draws a large framed portrait keeps this much clear round
     it. fo is the ring's own width plus the frame's gap. */
  function frameBleed(size, fo) {
    var g = G(), tf = tried("frame"), fid = tf ? tf.id : g.avatar.frame, fr = fid && owns(fid) || tf ? item(fid) : null;
    if (!fr || !fr.painted || !fr.art) return 0;
    var h = (FRAME_HOLE[fr.art] || [0.66])[0];
    fo = fo == null ? 11 : fo;
    return Math.max(0, Math.round(((size + 2 * fo) / h - size) / 2 - fo + 2));
  }
  /* opts.frame: undefined = the worn frame, null = none, an id = that one
     (a shop or chip preview never inherits the worn frame, SC-07) */
  function avatarNode(size, opts) {
    var el = KOS.ui.el, g = G();
    var node = el("span", { class: "k-avatar", "data-ui": "gov.avatar", style: "--avatar: " + size + "px" });
    /* an avatar being tried on stands in for the worn one everywhere,
       the frame previews included (SC-33: the shop is the fitting room) */
    var ta = tried("avatar");
    var pic = ta || (g.avatar.kind === "art" && owns(g.avatar.art) ? item(g.avatar.art) : null);
    /* your own picture lives in the file store (KOS.profilePics): until it
       has been read on this device the seal stands in, then takes its place */
    var own = !ta && g.avatar.kind === "custom" ? PP().src("avatar") : null;
    if (own) {
      node.appendChild(KOS.imageCrop.image(own, { alt: "Your avatar" }, g.avatar.crop));
    } else if (pic) {
      /* a painted avatar from the shop (34g, batch 16) */
      node.appendChild(el("img", { class: "k-avatar-art", src: "assets/app/img/" + pic.art + ".webp", alt: "Your avatar: " + pic.name, decoding: "async" }));
    } else {
      var s = sealById(g.avatar.id) || SEALS[0];
      node.innerHTML += sealSvg(s);
      if (g.avatar.kind === "custom" && PP().has("avatar")) {
        PP().load("avatar").then(function (url) {
          if (!url || G().avatar.kind !== "custom") return;
          node.innerHTML = "";
          node.appendChild(KOS.imageCrop.image(url, { alt: "Your avatar" }, G().avatar.crop));
        });
      }
    }
    /* a painted frame (34p) is a picture round the disc, sized by its opening */
    var tf = tried("frame");
    var fid = opts && opts.frame !== undefined ? opts.frame : tf ? tf.id : g.avatar.frame;
    var fr = fid && item(fid);
    return el("span", { class: "k-avatar-host", "data-ui": "gov.avatar-host", "data-frame": fid || null,
      "data-fsize": size <= 44 ? "s" : size <= 76 ? "m" : "l" }, [node, frameArt(fr)].filter(Boolean));
  }

  /* the profile pictures' one reader and writer (js/core/profilepics.js) */
  function PP() {
    return KOS.profilePics || { src: function () { return null; }, has: function () { return false; },
      load: function () { return Promise.resolve(null); }, write: null, release: function () { return Promise.resolve(false); } };
  }
  /* cb runs once the picture is stored: a new upload goes into the file
     store; a reposition of the picture already set changes the crop only */
  function saveCustomAvatar(source, crop, cb) {
    var g = G();
    g.avatar.kind = "custom";
    g.avatar.crop = KOS.imageCrop.normalise(crop);
    function fin() { store.save(); if (KOS.refreshHUD) KOS.refreshHUD(); if (cb) cb(); }
    if (!source || source === PP().src("avatar")) { fin(); return; }
    if (!PP().write) { g.avatar.img = source; fin(); return; }
    store.save();
    PP().write("avatar", source).then(fin, fin);
  }
  /* "Remove profile picture": back to the seal; the picture's file goes */
  function clearAvatar() {
    var g = G(), fid = g.avatar.file;
    g.avatar.kind = "seal"; g.avatar.img = null; g.avatar.crop = null; g.avatar.file = null;
    store.save();
    if (fid) PP().release(fid);
    if (KOS.refreshHUD) KOS.refreshHUD();
  }
  function avatarCropper(source, crop, done) {
    return KOS.imageCrop.open({
      title: "Position your profile picture",
      description: "This circle is the final avatar shape. The stored source stays intact so you can reposition it later.",
      source: source || "", crop: crop, aspect: 1, shape: "circle", allowUpload: true,
      fileOptions: { maxWidth: 900, maxHeight: 900, maxBytes: 240 * 1024, quality: 0.84 },
      onSave: function (result) { saveCustomAvatar(result.source, result.crop, function () { if (done) done(null, result); }); },
      onCancel: function () { done && done(null, { cancelled: true }); }
    });
  }
  /* Backwards-compatible file entry point. The file is resized as a whole,
     then the shared cropper decides the visible circle before any save. */
  function setCustomAvatar(file, done) {
    KOS.imageCrop.prepareFile(file, { maxWidth: 900, maxHeight: 900, maxBytes: 240 * 1024, quality: 0.84 }, function (err, source) {
      if (err) { done && done(err); return; }
      avatarCropper(source, null, done);
    });
  }
  function editAvatar(done) {
    var a = G().avatar || {};
    var now = PP().src("avatar");
    if (now || !PP().has("avatar")) return avatarCropper(now || "", a.crop || null, done);
    /* the picture is still being read from the file store */
    PP().load("avatar").then(function (url) { avatarCropper(url || "", G().avatar.crop || null, done); });
  }

  /* ================= cosmetics application ================= */
  /* the theme on screen (frame 21h). Three sources, in order: a shop
     "Try on" (transient: it ends when the shop is left, never saved), then
     "Follow the system" (Atelier Dawn while the device is light, the chosen
     theme — or Graphite, if Dawn is the choice — while it is dark), then
     the chosen theme. The choice and the follow flag live in the Governor
     record, so they sync to every device; the try-on is this page only. */
  var tryOn = null, schemeWatch = null;
  function knownTheme(id) { return CATALOG.some(function (c) { return c.kind === "theme" && c.theme === id; }); }
  function systemLight() {
    try { return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches); } catch (e) { return false; }
  }
  function effectiveTheme() {
    var g = G();
    if (tryOn && knownTheme(tryOn)) return tryOn;
    var chosen = (g.theme === "kurenai" || !knownTheme(g.theme)) ? "" : g.theme;
    if (g.themeFollow) {
      if (systemLight()) return "atelier-dawn";
      return chosen === "atelier-dawn" ? "" : chosen;
    }
    return chosen;
  }
  function applyCosmetics() {
    var g = G();
    /* unknown/retired theme ids (the old kin/shinku/aoi/sumi) render as the
       default rather than a half-themed page; the attribute must live on
       <html>: derived tokens are computed at :root, so the theme's role
       overrides must land there too */
    var tid = effectiveTheme();
    if (g.themeFollow && !schemeWatch && window.matchMedia) {
      try {
        schemeWatch = window.matchMedia("(prefers-color-scheme: light)");
        (schemeWatch.addEventListener ? schemeWatch.addEventListener.bind(schemeWatch, "change") : schemeWatch.addListener.bind(schemeWatch))(applyCosmetics);
      } catch (e) { schemeWatch = null; }
    }
    document.documentElement.dataset.theme = tid;
    /* SH-42: never on <body> as well — every derived token was re-derived
       there, so a theme set on <html> alone (a preview, a test) disagreed
       with the page. An older build's copy is taken off. */
    if (document.body.hasAttribute("data-theme")) document.body.removeAttribute("data-theme");
    /* a worn pen set (34p) re-maps the pen's roles (ink.css) */
    var ps = wearing("penset"), psIt = ps && item(ps);
    if (psIt) document.documentElement.setAttribute("data-penset", psIt.penset); else document.documentElement.removeAttribute("data-penset");
    /* the worn seal is not stamped in the header (the user's call, 16
       November 2026: it crowded the brand); it shows on the portrait's
       badge and the share card. A stamp left by an older build goes. */
    var oldStamp = document.querySelector("#topbar [data-ui~='shell.brand-seal']");
    if (oldStamp) oldStamp.remove();
  }
  /* the worn seal's picture or glyph, for the Seat ring and the share card */
  function sealMark() {
    var g = G(), ts = tried("seal");
    var sid = ts ? ts.id : g.seal && g.seal !== "kurenai" && owns(g.seal) ? g.seal : null, it = sid && item(sid);
    return it ? { id: sid, name: it.name, art: it.art ? "assets/app/img/" + it.art + ".webp" : null, glyph: SEAL_GLYPHS[sid] || it.glyph || "" } : null;
  }
  function setTheme(themeId) { tryOn = null; G().theme = themeId; store.save(); applyCosmetics(); }
  function setThemeFollow(on) { G().themeFollow = !!on; store.save(); applyCosmetics(); }
  function themeFollow() { return !!G().themeFollow; }
  /* "Try on" (21h): preview a theme across the whole app without buying or
     choosing it; null ends it. KOS.show ends it when the shop is left. */
  function tryTheme(id) { tryOn = id && knownTheme(id) ? id : null; applyCosmetics(); }
  function triedTheme() { return tryOn; }
  function setSeal(sealId) { G().seal = sealId; store.save(); applyCosmetics(); }
  /* Collection Matrix cosmetics (3j): the id is read at render time by
     books.js (Physical-tab shelf) and shrine.js — null = the default look */
  function setShelfSkin(id) { G().shelfSkin = id || null; store.save(); }
  function setShrineStyle(id) { G().shrineStyle = id || null; store.save(); }
  function shelfSkin() { return G().shelfSkin || null; }

  /* ---- outfits, scenes, halls, finishes, papers, pen sets (34g) ----
     The choice syncs like the theme (g.outfit, g.scene, g.hall, g.finish,
     g.paper, g.penset: an item's own key, or null for the default). Try on
     is TRANSIENT: memory only, never saved or synced, ended on leaving the
     shop; several kinds can be tried at once. */
  var tryKinds = {};
  var WEAR = { outfit: "outfit", scene: "scene", hall: "hall", finish: "finish", paper: "paper", penset: "penset" };
  function keyOf(it) { return it[it.kind] || it.id; }
  function wearing(kind) {
    var g = G(), id = g[WEAR[kind]];
    return id && owns(id) ? id : null;
  }
  function worn(kind) {
    var t = tryKinds[kind];
    if (t) return t;
    var id = wearing(kind), it = id && item(id);
    return it ? keyOf(it) : null;
  }
  function wear(kind, id) {
    if (!WEAR[kind]) return;
    G()[WEAR[kind]] = id && owns(id) ? id : null;
    delete tryKinds[kind];
    store.save();
    applyCosmetics();
    KOS.refreshHUD && KOS.refreshHUD();
  }
  /* the profile kinds are tried on too (SC-33): the Stage is the fitting
     room — the avatar, frame and seal on its portrait, a banner, scene or
     hall as its ground, a shelf skin or Shrine card as a sample */
  var TRY_ONLY = { avatar: 1, frame: 1, seal: 1, banner: 1, shelfskin: 1, shrinestyle: 1 };
  function canTry(it) { return !!it && (it.kind === "theme" || !!WEAR[it.kind] || !!TRY_ONLY[it.kind]); }
  /* try an item on (or null to stop); a theme goes through tryTheme */
  function tryItem(id) {
    var it = item(id);
    if (!it) return;
    if (it.kind === "theme") { tryTheme(tryOn === it.theme ? null : it.theme); return; }
    if (!canTry(it)) return;
    var was = tryKinds[it.kind] === keyOf(it);
    delete tryKinds[it.kind];   /* re-added last, so the last tried ground wins */
    if (!was) tryKinds[it.kind] = keyOf(it);
    if (it.kind === "seal" || it.kind === "avatar" || it.kind === "frame") { applyCosmetics(); KOS.refreshHUD && KOS.refreshHUD(); }
  }
  function tried(kind) {
    var k = tryKinds[kind];
    return k ? CATALOG.find(function (c) { return c.kind === kind && keyOf(c) === k; }) || null : null;
  }
  /* the ground being tried: the last banner, scene or hall tried on */
  function triedGround() {
    var ks = Object.keys(tryKinds).filter(function (k) { return k === "banner" || k === "scene" || k === "hall"; });
    var it = ks.length ? tried(ks[ks.length - 1]) : null;
    return it && it.art ? it : null;
  }
  function trying() {
    var out = [];
    Object.keys(tryKinds).forEach(function (k) {
      var it = CATALOG.find(function (c) { return c.kind === k && keyOf(c) === tryKinds[k]; });
      if (it) out.push(it);
    });
    if (tryOn) { var t = CATALOG.find(function (c) { return c.kind === "theme" && c.theme === tryOn; }); if (t) out.push(t); }
    return out;
  }
  function isTrying(id) { return trying().some(function (c) { return c.id === id; }); }
  function stopTrying() { var had = Object.keys(tryKinds).length; tryKinds = {}; tryTheme(null); if (had) KOS.refreshHUD && KOS.refreshHUD(); }
  function outfit() { return worn("outfit"); }
  function scene() { return worn("scene") || "library"; }
  function hall() { return worn("hall"); }
  /* a goal pinned on the Stage (34h): not a Goals goal, no notifications */
  function pinned() { var g = G(); return g.shopPin && item(g.shopPin) && !owns(g.shopPin) ? item(g.shopPin) : null; }
  function setPinned(id) { G().shopPin = id || null; store.save(); }
  function shrineStyle() { return G().shrineStyle || null; }

  /* ---- profile banner (identity card backdrop) ----
     g.banner = null | "<preset id>" | "custom"; a custom upload lives in the
     file store and g.bannerFile names it (KOS.profilePics; g.bannerImg is an
     older device's inline upload, moved at the next start). Presets are
     painted CSS, no images. cb runs once a new upload is stored. */
  function setBanner(v, dataUrl, crop, cb) {
    var g = G();
    g.banner = v || null;
    /* A painted preset only changes what is hung now; keep a previously
       uploaded source so switching cosmetics never destroys user data. */
    if (v === "custom") {
      g.bannerCrop = KOS.imageCrop.normalise(crop || g.bannerCrop);
      if (dataUrl && dataUrl !== PP().src("banner")) {
        if (PP().write) {
          store.save();
          PP().write("banner", dataUrl).then(function () { if (cb) cb(); }, function () { if (cb) cb(); });
          return;
        }
        g.bannerImg = dataUrl;
      }
    }
    store.save();
    if (cb) cb();
  }
  /* your own banner's picture, when it can be drawn now (else null) */
  function customBannerSrc() {
    var g = G();
    return g.banner === "custom" ? PP().src("banner") : null;
  }
  /* the painted CSS for a PRESET id, independent of what is currently hung —
     the shop needs to preview a banner it doesn't own yet */
  function bannerPresetCss(id) { return BANNER_CSS[id] || null; }
  function bannerCss() {
    var g = G();
    if (!g.banner) return null;
    var own = customBannerSrc();
    if (own) {
      var c = KOS.imageCrop.value(g.bannerCrop);
      return "background-image:linear-gradient(100deg, color-mix(in srgb, var(--s1) 88%, transparent) 30%, color-mix(in srgb, var(--s1) 45%, transparent) 70%, transparent), url(" + JSON.stringify(own) + ");background-size:cover;background-position:" + c.x + "% " + c.y + "%;";
    }
    return BANNER_CSS[g.banner] || null;
  }
  function bannerIsDark() {
    var g = G();
    if (g.banner === "custom") return !!customBannerSrc();   // scrimmed — treat text as over-image
    return !!BANNER_DARK[g.banner];
  }
  function applyBanner(node, opts) {
    var g = G();
    opts = opts || {};
    if (!g.banner) return false;
    var own = customBannerSrc();
    /* your own banner not read on this device yet: nothing is hung (the
       host keeps its painted default) until it lands and the page redraws */
    if (g.banner === "custom" && !own) return false;
    if (own) {
      KOS.imageCrop.background(node, own, g.bannerCrop, {
        /* Three scrims, because the three hosts have genuinely different
           jobs. Governor Status declares banner-dark and needs a dark ink
           scrim; the default lets the artwork run free on the right, which
           suits a host whose right-hand side carries no text.

           `full` is Home's (Cat 7 Phase C · audit HOME-2): the band carries
           text at BOTH ends, and the default gradient went transparent
           exactly where the figures sat, so "SPEC POINTS" was printed
           through a kanji watermark and legibility depended on whichever
           image the user happened to upload. A readable page cannot be a
           property of someone's wallpaper. */
        overlay: opts.darkScrim
          ? "linear-gradient(100deg, rgba(16,14,10,.9) 0%, rgba(16,14,10,.67) 52%, rgba(16,14,10,.32) 100%)"
          /* Home's Graphite hero (frame 7a): the design's own scrim token */
          : opts.scrim === "hero"
          ? "var(--home-hero-scrim)"
          /* the Governor's identity stage and Avatar preview (frames 12a/12c) */
          : opts.scrim === "governor"
          ? "var(--gv-hero-scrim)"
          : opts.scrim === "full"
          ? "linear-gradient(100deg, color-mix(in srgb, var(--s1) 93%, transparent) 0%, color-mix(in srgb, var(--s1) 74%, transparent) 45%, color-mix(in srgb, var(--s1) 82%, transparent) 100%)"
          : "linear-gradient(100deg, color-mix(in srgb, var(--s1) 88%, transparent) 30%, color-mix(in srgb, var(--s1) 45%, transparent) 70%, transparent)"
      });
    } else {
      node.style.cssText += BANNER_CSS[g.banner] || "";
    }
    return true;
  }
  function bannerCropper(source, crop, done) {
    return KOS.imageCrop.open({
      title: "Position your profile banner",
      description: "The preview uses the shared hero ratio. Governor Status keeps its special profile layout while using the same focal point." + (KOS.art && !KOS.art.canUpload("banner") ? " Uploading a new picture is an unlock in the Gold Shop (Your own picture)." : ""),
      /* roadmap 5.14: a new upload is the unlock's; the picture set before stays */
      source: source || "", crop: crop, aspect: 3.2, allowUpload: !KOS.art || KOS.art.canUpload("banner"),
      fileOptions: { maxWidth: 1800, maxHeight: 1200, maxBytes: 420 * 1024, quality: 0.82 },
      onSave: function (result) { setBanner("custom", result.source, result.crop, function () { if (done) done(null, result); }); },
      onCancel: function () { done && done(null, { cancelled: true }); }
    });
  }
  /* the upload path compresses the whole source; crop metadata stays free to
     adapt that source across Home and Governor's special profile banner. */
  function setCustomBanner(fileObj, done) {
    KOS.imageCrop.prepareFile(fileObj, { maxWidth: 1800, maxHeight: 1200, maxBytes: 420 * 1024, quality: 0.82 }, function (err, source) {
      if (err) { done && done(err); return; }
      bannerCropper(source, null, done);
    });
  }
  function editBanner(done) {
    var g = G(), now = PP().src("banner");
    if (now || !PP().has("banner")) return bannerCropper(now || "", g.bannerCrop || null, done);
    PP().load("banner").then(function (url) { bannerCropper(url || "", G().bannerCrop || null, done); });
  }

  /* ================= recovery mode ================= */
  /* The fastest route from Critical back to Strained: three concrete wins
     (Graphite 7a·crit / 12a2), each measured from what already happened
     today — the session log and completed tasks, each a row that pays HP
     (AG-20: a plan tick pays none, invariant 82). The checklist is a read: it pays nothing and gates nothing (invariant 2). */
  function recoveryTasks() {
    var today = KOS.srs.todayISO();
    function dayOf(ts) {
      if (!ts) return null;
      var d = new Date(ts);
      return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    }
    var focused = KOS.sessions.forDate(today, null).some(function (e) {
      return e.type === "focus" && !(e.metrics && e.metrics.complete === false) && (e.dur || 0) >= 25 * 60;
    });
    /* AG-20: every row pays HP (a plan tick moves none, invariant 82) */
    var reviewed = KOS.sessions.forDate(today, null).some(function (e) {
      var m = e.metrics || {};
      return (e.type === "flashcards" || e.type === "due-review" || e.type === "quiz") && m.done !== false && !m.undone;
    });
    var lateReminder = KOS.reminders && KOS.reminders.all ? KOS.reminders.all().some(function (r) { return KOS.reminders.isOverdue(r); }) : false;
    var cleared = ((store.state.reminders && store.state.reminders.items) || []).some(function (r) {
      return r.done && r.due && dayOf(r.completedAt) === today && r.due < today;
    }) || ((store.state.assignments && store.state.assignments.items) || []).some(function (a) {
      var at = a.submittedAt || a.completedAt;   /* the day it was handed in, which is the day it paid */
      return at && a.due && dayOf(at) === today && a.due < today;
    });
    return [
      { label: "25-min focus session", cur: focused ? 1 : 0, target: 1,
        go: function () { KOS.show("focus"); } },
      { label: "Review your cards or take a quiz", cur: reviewed ? 1 : 0, target: 1,
        go: function () { KOS.show("due"); } },
      { label: "Clear an overdue task", cur: cleared ? 1 : 0, target: 1,
        go: function () { KOS.show(lateReminder ? "reminders" : "assignments"); } }
    ];
  }

  /* ================= identity (the one profile record) =================
     Governor Status, the Home profile band and the topbar popover all render
     from THIS — never from their own reading of state.governor. Adding a
     field here surfaces it everywhere at once, which is the whole point:
     three surfaces, one identity. */
  var STATUS_MAX = 90;

  function profile() {
    var g = G();
    var li = levelInfo(g.xp);
    var info = hpStateInfo();
    return {
      level: li.level,
      rank: (KOS.rankName ? KOS.rankName(li.level) : "Novice"),
      xpInto: li.into,
      xpNeed: li.need,
      xpPct: li.need ? Math.round(100 * li.into / li.need) : 0,
      xpToNext: Math.max(0, li.need - li.into),
      hp: g.hp,
      hpState: hpState(),
      hpLabel: info.label,
      hpDesc: info.desc,
      gold: g.gold,
      status: String(g.status || "").trim(),
      sessions: KOS.sessions ? KOS.sessions.all().length : 0
    };
  }
  /* the only writer — every surface goes through it. The profile is the
     status line alone: the longer "about" text was retired (Graphite
     review), so a stored one is left where it is and never shown. */
  function setProfileText(patch) {
    var g = G();
    patch = patch || {};
    if (patch.status !== undefined) g.status = String(patch.status || "").replace(/\s+/g, " ").trim().slice(0, STATUS_MAX);
    store.save();
    if (KOS.refreshHUD) refreshHUD();
    return profile();
  }
  /* the shared editor — the same dialog wherever the status is edited */
  function editProfileText(done) {
    var el = KOS.ui.el, p = profile();
    var statusIn = el("input", { type: "text", class: "k-input", maxlength: String(STATUS_MAX),
      placeholder: "Grinding paper 1 · back in an hour", "aria-describedby": "k-pe-count" });
    statusIn.value = p.status;
    var count = el("span", { class: "k-field-hint k-pe-count", id: "k-pe-count", text: p.status.length + " / " + STATUS_MAX });
    statusIn.addEventListener("input", function () { count.textContent = statusIn.value.length + " / " + STATUS_MAX; });
    /* the dialog reports once, however it closed: Save, Cancel, Escape
       or the scrim */
    var result = { cancelled: true };
    function save() {
      result = setProfileText({ status: statusIn.value });
      overlay.remove();
    }
    statusIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); save(); } });
    var box = el("div", { class: "k-dialog k-pe", "data-ui": "ui.dialog gov.profile-editor" }, [
      el("div", { class: "k-dialog-head" }, [
        el("span", { class: "k-dialog-mark", lang: "ja", "aria-hidden": "true", text: "言" }),
        el("h2", { class: "k-dialog-title", "data-ui": "ui.dialog-title", text: "Status" })
      ]),
      el("p", { class: "k-dialog-body", text: "One line, shown on the Governor, the Home hero and your profile card." }),
      el("label", { class: "k-field" }, [
        el("span", { class: "k-pe-label" }, [el("span", { class: "k-field-label", text: "Status" }), count]),
        statusIn
      ]),
      el("div", { class: "k-dialog-foot" }, [
        el("button", { type: "button", class: "k-btn", "data-ui": "gov.profile-clear", text: "Clear",
          onclick: function () { statusIn.value = ""; count.textContent = "0 / " + STATUS_MAX; statusIn.focus(); } }),
        el("button", { type: "button", class: "k-btn", text: "Cancel", onclick: function () { overlay.remove(); } }),
        el("button", { type: "button", class: "k-btn k-btn--primary", "data-intent": "primary", text: "Save", onclick: save })
      ])
    ]);
    var overlay = el("div", { class: "k-dialog-overlay", onclick: function (e) { if (e.target === overlay) overlay.remove(); } }, [box]);
    KOS.ui.openDialog(overlay, { initialFocus: statusIn, onClose: function () { done && done(null, result); } });
    return overlay;
  }

  /* the compact profile card — the account panel's first part. The Governor hero
     keeps its own larger geometry (invariant 26c) but reads the same
     profile() record, so the two can never disagree. */
  function profileCard(opts) {
    var el = KOS.ui.el, p = profile();
    opts = opts || {};
    var card = el("div", { class: "k-pc", "data-ui": "gov.profile-card", "data-hp": p.hpState });
    var band = el("div", { class: "k-pc-band", "data-ui": "gov.profile-band" });
    if (applyBanner(band, { scrim: "governor" })) KOS.ui.state(band, "has-banner", true);
    card.appendChild(band);
    /* the status belongs to the portrait: one identity block */
    card.appendChild(el("div", { class: "k-pc-ident", "data-ui": "gov.profile-identity-row" }, [
      el("div", { class: "k-pc-id" }, [
        el("span", { class: "k-pc-ring", style: "--hp: " + Math.max(0, Math.min(100, p.hp)) + "%" }, [avatarNode(64)]),
        el("div", { class: "k-pc-who" }, [
          el("b", { class: "k-pc-name", text: "Level " + p.level }),
          el("span", { class: "k-pc-rank", text: p.rank })
        ])
      ]),
      p.status
        ? el("p", { class: "k-pc-status", "data-ui": "gov.profile-status gov.speech", text: p.status })
        : el("button", { type: "button", class: "k-pc-status k-pc-status--empty", "data-ui": "gov.profile-status-empty",
            text: "Set a status…", onclick: edit })
    ]));
    card.appendChild(el("dl", { class: "k-pc-meters" }, [
      meter("HP", p.hp + " / 100", p.hp, "hp", p.hpLabel),
      meter("XP", p.xpInto + " / " + p.xpNeed, p.xpPct, "xp", "Level " + (p.level + 1) + " next"),
      meter("Gold", KOS.ui.gold(p.gold), null, "gold", null)
    ]));
    card.appendChild(el("div", { class: "k-pc-foot", "data-ui": "gov.profile-foot" }, [
      el("button", { type: "button", class: "k-btn k-btn--sm", "data-ui": "gov.profile-action", text: "Edit status", onclick: edit }),
      el("button", { type: "button", class: "k-btn k-btn--sm k-btn--primary", "data-intent": "primary", "data-ui": "gov.profile-action",
        text: "Open Governor →", onclick: function () {
          opts.onNavigate && opts.onNavigate();
          KOS.show("governor");
        } })
    ]));
    return card;

    /* the panel stands over a dialog, so it closes first; saving opens it again */
    function edit() { closeProfilePopover(true); editProfileText(function () { opts.onChange && opts.onChange(); }); }
    function meter(label, val, pct, kind, hint) {
      return el("div", { class: "k-pc-meter", "data-kind": kind }, [
        el("dt", { class: "k-pc-m-k", text: label }),
        el("dd", { class: "k-pc-m-v" }, [
          el("span", { class: "k-mono", text: val }),
          hint ? el("span", { class: "k-pc-m-h", text: hint }) : null
        ].filter(Boolean)),
        pct == null ? null : el("span", { class: "k-bar k-pc-bar", "aria-hidden": "true",
          style: "--p: " + Math.max(0, Math.min(100, pct)) + "%" }, [el("i")])
      ].filter(Boolean));
    }
  }

  /* ================= HUD ================= */
  /* the account panel, anchored to the account button: the profile card,
     then the day, sync with its one action, and Settings */
  var popNode = null;
  function closeProfilePopover(back) {
    if (!popNode) return;
    popNode.remove();
    popNode = null;
    document.removeEventListener("keydown", onPopKey, true);
    document.removeEventListener("mousedown", onPopOutside, true);
    var btn = document.querySelector("#hud [data-ui~='gov.hud']");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (btn && back === true) btn.focus();
  }
  /* Escape, and Tab past either end, close it and go back to its button */
  function onPopKey(e) {
    if ((e.key !== "Escape" && e.key !== "Tab") || KOS.ui.topDialog()) return;
    if (e.key === "Tab") {
      var list = [].filter.call(popNode.querySelectorAll("button, a[href], input, [tabindex='0']"), function (n) { return !n.disabled && !n.hidden; });
      var at = document.activeElement, i = list.indexOf(at);
      if (popNode.contains(at) && !(e.shiftKey ? i <= 0 : i === list.length - 1)) return;
    }
    e.preventDefault();
    e.stopPropagation();
    closeProfilePopover(true);
  }
  function onPopOutside(e) {
    if (!popNode) return;
    if (popNode.contains(e.target)) return;
    if (e.target.closest && e.target.closest("#hud [data-ui~='gov.hud']")) return;
    /* a modal opened FROM the popover (the profile editor) must not close it
       out from under itself before its own click handler runs */
    if (e.target.closest && e.target.closest("[data-ui~='ui.dialog-overlay']")) return;
    closeProfilePopover();
  }
  function openProfilePopover() {
    var at = popNode && popNode.contains(document.activeElement) ? document.activeElement.getAttribute("data-ui") : null;
    closeProfilePopover();
    var el = KOS.ui.el;
    popNode = el("div", { class: "k-menu-panel k-profile-pop", "data-ui": "gov.profile-pop", role: "dialog", "aria-label": "Your account", tabindex: "-1" });
    popNode.appendChild(profileCard({
      onNavigate: closeProfilePopover,
      onChange: function () { openProfilePopover(); }
    }));
    var sync = KOS.cloudRow && KOS.cloudRow(closeProfilePopover);
    popNode.appendChild(el("div", { class: "k-acct", "data-ui": "shell.account-rows" }, [
      sync,
      el("button", { type: "button", class: "k-menu-item", "data-ui": "shell.account-settings", onclick: function () {
        closeProfilePopover();
        var to = KOS.sectionLanding("settings");
        KOS.show(to[0], to[1]);
      } }, [el("span", { class: "k-menu-item-mark", lang: "ja", "aria-hidden": "true", text: "設" }), el("span", { class: "k-menu-item-label", text: "Settings" }),
        el("span", { class: "k-acct-day", text: new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) })])
    ].filter(Boolean)));
    document.body.appendChild(popNode);
    var btn = document.querySelector("#hud [data-ui~='gov.hud']");
    if (btn) {
      btn.setAttribute("aria-expanded", "true");
      /* anchor to whichever corner the chip actually sits in: at the foot of
         the rail it opens upward and to the right, in a topbar it drops down
         and to the left. Measured, not assumed, so a moved chip still works. */
      var r = btn.getBoundingClientRect();
      var ph = popNode.offsetHeight || 420;
      var pw = popNode.offsetWidth || 320;
      var vh = window.innerHeight, vw = window.innerWidth;
      var openUp = r.top > vh / 2;
      var top = openUp ? Math.max(8, r.top - ph - 8) : Math.min(vh - ph - 8, r.bottom + 8);
      popNode.style.setProperty("--pop-top", Math.round(Math.max(8, top)) + "px");
      if (r.left < vw / 2) popNode.style.setProperty("--pop-left", Math.round(Math.min(r.left, vw - pw - 8)) + "px");
      else popNode.style.setProperty("--pop-right", Math.max(8, Math.round(vw - r.right)) + "px");
    }
    document.addEventListener("keydown", onPopKey, true);
    document.addEventListener("mousedown", onPopOutside, true);
    /* the keyboard goes in with it, and stays put through a repaint */
    if (!KOS.ui.topDialog()) ((at && popNode.querySelector('[data-ui="' + at + '"]')) || popNode).focus({ preventScroll: true });
    return popNode;
  }

  function refreshHUD() {
    var holder = document.getElementById("hud");
    if (!holder) return;
    var el = KOS.ui.el, g = G();
    var li = levelInfo(g.xp);
    var state = hpState();
    holder.innerHTML = "";
    var wasOpen = !!popNode;
    /* the account button: the avatar inside an HP ring (teal while
       healthy, amber strained, crimson critical), level, state and gold */
    var btn = el("button", { type: "button", class: "k-profile", "data-ui": "gov.hud", "data-hp": state,
      "aria-haspopup": "dialog", "aria-expanded": "false",
      title: "Behavioural Governor — HP " + g.hp + " · Level " + li.level + " · " + KOS.ui.num(g.gold) + " gold",
      "aria-label": "Your account — Level " + li.level + ", " + hpStateInfo().label + ", " + KOS.ui.num(g.gold) + " gold" + (holder.dataset.note ? ". " + holder.dataset.note : ""),
      onclick: function () { if (popNode) closeProfilePopover(); else openProfilePopover(); } }, [
      el("span", { class: "k-profile-ring", style: "--hp: " + Math.max(0, Math.min(100, g.hp)) + "%" }, [avatarNode(32)]),
      el("span", { class: "k-profile-txt" }, [
        el("span", { class: "k-profile-name", "data-ui": "gov.hud-profile-name", text: "Level " + li.level }),
        el("span", { class: "k-profile-meta", "data-ui": "gov.hud-profile-meta" }, [
          el("span", { class: "k-profile-state", text: hpStateInfo().label }),
          el("span", { class: "k-profile-gold", "data-ui": "gov.hud-gold", text: "◆ " + KOS.ui.num(g.gold) })
        ])
      ])
    ]);
    holder.appendChild(btn);
    /* a HUD repaint mid-popover (a purchase, an XP award) must not orphan the
       open card against a button node that no longer exists */
    if (wasOpen) { btn.setAttribute("aria-expanded", "true"); }
  }
  KOS.refreshHUD = refreshHUD;
  window.addEventListener("kos-state-replaced", function () { KOS.governor.applyCosmetics(); refreshHUD(); });

  /* test/dev helper: own every catalog item (used by the smoke suites so the
     lab steps run against a fresh store) */
  function debugUnlockAll() {
    var g = G();
    CATALOG.forEach(function (c) { if (g.owned.indexOf(c.id) === -1) g.owned.push(c.id); });
    g.hp = 100;
    store.save();
  }

  KOS.governor = {
    hpState: hpState,
    hpStateInfo: hpStateInfo,
    closeAccount: closeProfilePopover,
    tick: tick,
    onSession: onSession, onUpsert: onUpsert, sessionPrice: sessionPrice,
    /* Build 6.5: the focus deal, quotable without paying it */
    focusAward: focusAward,
    routineAward: routineAward,
    focusRule: focusRule,
    FOCUS_BLOCK: FOCUS_BLOCK,
    lastAward: function () { return lastAward; },
    levelInfo: levelInfo,
    level: level,
    drainHp: drainHp,
    catalog: catalog,
    item: item,
    owns: owns,
    buy: buy,
    simAccess: simAccess,
    viewAccess: viewAccess,
    installGates: installGates,
    lockPanel: lockPanel,
    SIM_ITEM: SIM_ITEM,
    seals: seals,
    sealById: sealById, sealMark: sealMark, frameArt: frameArt, FRAME_HOLE: FRAME_HOLE, frameBleed: frameBleed,
    sealSvg: sealSvg,
    sealUnlocked: sealUnlocked,
    avatarNode: avatarNode,
    setCustomAvatar: setCustomAvatar,
    editAvatar: editAvatar,
    applyCosmetics: applyCosmetics,
    setTheme: setTheme,
    setThemeFollow: setThemeFollow,
    themeFollow: themeFollow,
    tryTheme: tryTheme,
    triedTheme: triedTheme,
    effectiveTheme: effectiveTheme,
    setSeal: setSeal,
    setShelfSkin: setShelfSkin,
    setShrineStyle: setShrineStyle,
    shelfSkin: shelfSkin,
    wear: wear,
    wearing: wearing,
    tryItem: tryItem,
    canTry: canTry,
    tried: tried,
    triedGround: triedGround,
    trying: trying,
    isTrying: isTrying,
    stopTrying: stopTrying,
    outfit: outfit,
    scene: scene,
    hall: hall,
    pinned: pinned,
    setPinned: setPinned,
    shrineStyle: shrineStyle,
    setBanner: setBanner, customBannerSrc: customBannerSrc, clearAvatar: clearAvatar,
    setCustomBanner: setCustomBanner,
    editBanner: editBanner,
    applyBanner: applyBanner,
    bannerCss: bannerCss,
    bannerPresetCss: bannerPresetCss,
    bannerIsDark: bannerIsDark,
    recoveryTasks: recoveryTasks,
    profile: profile,
    setProfileText: setProfileText,
    editProfileText: editProfileText,
    profileCard: profileCard,
    openProfilePopover: openProfilePopover,
    closeProfilePopover: closeProfilePopover,
    STATUS_MAX: STATUS_MAX,
    refreshHUD: refreshHUD,
    debugUnlockAll: debugUnlockAll,
    BACKLOG_LIMIT: BACKLOG_LIMIT
  };
})();
