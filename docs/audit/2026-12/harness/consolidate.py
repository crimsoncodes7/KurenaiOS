#!/usr/bin/env python3
"""Build the consolidated findings for the 2026-12 audit (Phase 2).

    python3 -I docs/audit/2026-12/harness/consolidate.py

Reads docs/audit/2026-12/findings/: for each area the final <area>.json
({summary, coverage, findings}) written when its auditor finished; an area
with only <area>.jsonl (the auditor was stopped, findings saved as it went)
uses those lines and is marked PARTIAL. Each finding carries its own id
(the area prefix, numbered on from November's last id, so ids are unique
across both audits). Carbon's verdicts, when filed, are read from
carbon/verdicts-<batch>.json ({id: {verdict, severity?, note}}) and shown
beside each finding. Writes FINDINGS.md, findings.json and findings.csv
next to the findings folder."""
import csv, glob, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(HERE)
FD = os.path.join(BASE, "findings")

AREAS = [
    ("productivity", "PR", "Focus, Reminders, Routines, Daily Review, Calendar, Pacing", 1),
    ("exams-files-ink", "EX", "Exams hub, Files, ink/Pencil surfaces", 1),
    ("study-core", "ST", "Study desks, topic page, Review, Assignments, the Error Log", 1),
    ("sync-disruption", "SY", "Background redraws / cloud sync disrupting work", 1),
    ("data-integrity", "DI", "Reliability and data integrity (store, merge, sync, IndexedDB, integrations)", 1),
    ("architecture-perf", "AP", "Architecture, maintainability, performance, loading, docs drift", 1),
    ("money-goals", "MG", "Money; Goals pages only", 2),
    ("goals", "GO", "Goals: every goal type's measurement, editor, notices, joins", 2),
    ("ja-mind", "JM", "Japanese study space", 2),
    ("mind", "MI", "Mind study space", 2),
    ("code-space", "CO", "Code study space", 2),
    ("content-cs-it", "CC", "A-Level CS and OCR IT content quality", 3),
    ("content-maths", "CM", "A-Level Maths content quality", 3),
    ("home-reports", "HR", "Home and Reports", 3),
    ("shell", "SH", "App shell, navigation, search, toasts, dialogs", 3),
    ("assistant-archive", "AA", "Assistant, notifications, Archive (data, backups, storage, connections)", 3),
    ("collection", "CL", "Collection vaults, Shrine, Wishlist, Sync", 4),
    ("creatives", "CR", "Creatives study space", 4),
    ("achievements-governor", "AG", "Badge Wall and the Governor's Seat", 4),
    ("shop-cosmetics", "SC", "Gold Shop, cosmetics, themes", 4),
    ("a11y-hci", "AX", "Cross-cutting accessibility and HCI", 4),
]
SEV = {"P0": 0, "P1": 1, "P2": 2, "P3": 3}


def read_jsonl(path):
    out = {}
    for line in open(path):
        line = line.strip()
        if not line:
            continue
        try:
            f = json.loads(line)
        except Exception:
            continue
        out[f.get("id") or f.get("title")] = f   # a later line for the same id replaces the earlier one
    return list(out.values())


def load(area):
    st, summary, cov, fs = _load(area)
    # the copy pass (the user's own data, slot 7) writes <area>.copy.jsonl, ids <prefix>-90 upward
    cp = os.path.join(FD, area + ".copy.jsonl")
    if os.path.exists(cp):
        have = set(f.get("id") for f in fs)
        fs = fs + [dict(f, copyPass=True) for f in read_jsonl(cp) if f.get("id") not in have]
    return st, summary, cov, fs


def _load(area):
    final, part = os.path.join(FD, area + ".json"), os.path.join(FD, area + ".jsonl")
    if os.path.exists(final):
        o = json.load(open(final))
        return "complete", o.get("summary", ""), o.get("coverage", ""), o.get("findings", [])
    if os.path.exists(part):
        return "partial", "", "", read_jsonl(part)
    return "not run", "", "", []


def verdicts():
    v = {}
    for p in sorted(glob.glob(os.path.join(BASE, "carbon", "verdicts-*.json"))):
        v.update(json.load(open(p)))
    return v


def fixed():
    p = os.path.join(BASE, "fixed.json")
    if not os.path.exists(p):
        return {}
    return {k: v for k, v in json.load(open(p)).items() if not k.startswith("_")}


def carbon_group(vid):
    """CARBON-<b>-<n> -> batch b; CARBON-<b>-pre-<n> -> batch b's pre-hunt; CARBON-SWEEP<k>-<n> -> sweep k"""
    parts = vid.split("-")
    if parts[1].upper().startswith("SWEEP"):
        k = parts[1][5:] or "?"
        return ("carbon-sweep%s" % k, "S" + k, "Horizontal Sweep %s (Carbon)" % k)
    b = int(parts[1])
    if len(parts) > 2 and parts[2].lower() == "pre":
        return ("carbon-%d-pre" % b, b, "Batch %d pre-hunt (Carbon, before the batch's auditors)" % b)
    return ("carbon-%d" % b, b, "Found by Carbon in batch %d (omission hunt)" % b)


def val(x):
    return x if isinstance(x, str) else json.dumps(x, ensure_ascii=False)


def main():
    V = verdicts()
    FX = fixed()
    rows, table = [], []
    # Carbon's NEW findings (the omission hunt and sweeps) form their own row per batch
    extra, groups = {}, {}
    for vid, v in V.items():
        if v.get("verdict") == "NEW" and isinstance(v.get("finding"), dict):
            f = dict(v["finding"]); f.setdefault("id", vid)
            g = carbon_group(vid)
            groups[g[0]] = g
            extra.setdefault(g[0], []).append(f)
    areas = list(AREAS) + [(g[0], "CARBON", g[2], g[1]) for g in sorted(groups.values(), key=lambda g: ((0, g[1]) if isinstance(g[1], int) else (1, 0), g[0]))]
    for area, pre, label, batch in areas:
        if area.startswith("carbon-"):
            st, summary, cov, fs = "complete", "", "", extra[area]
        else:
            st, summary, cov, fs = load(area)
        mine = []
        for f in fs:
            f = dict(f, area=area, batch=batch, areaStatus=st)
            if f.get("id") in FX:
                f["fixed"] = FX[f["id"]]
            cv = V.get(f.get("id"))
            if cv and cv.get("verdict") != "NEW":
                f["carbon"] = cv
                if cv.get("verdict") == "RECLASSIFY" and cv.get("severity") in SEV:
                    f["auditSeverity"] = f.get("severity"); f["severity"] = cv["severity"]
                if cv.get("verdict") == "REJECTED":
                    f["rejected"] = True
            mine.append(f)
        mine.sort(key=lambda f: (bool(f.get("rejected")), SEV.get(f.get("severity"), 9), f.get("id", "")))
        c = {k: 0 for k in SEV}
        for f in mine:
            if not f.get("rejected") and f.get("severity") in c:
                c[f["severity"]] += 1
        rows.extend(mine)
        nfix = sum(1 for f in mine if not f.get("rejected") and (f.get("fixed") or {}).get("status") == "fixed")
        table.append((pre, label, batch, st, c, [f for f in mine if not f.get("rejected")], summary, cov, mine, nfix))

    md = ["# KurenaiOS audit, December 2026 (Phase 2): consolidated findings\n",
          "Generated by `harness/consolidate.py` from `findings/`. Do not hand-edit; re-run the script.\n",
          "Audited: Batch 1 on `fa4264d0` (sw kos-qol-4); from Batch 2 on `0c93408a` (sw kos-qol-5, Batch 1's"
          " hotfixes). November's audit ran on `4c3fc33`; Phase 1 is `f479433b..fa4264d0`. See README.md.\n",
          "Status: **complete** = the auditor finished and re-checked its P0/P1s; **partial** = stopped part-way"
          " (its findings are real but coverage is not); **not run** = not audited yet (no findings does NOT mean"
          " it passed). Counts follow Carbon's verdicts where filed (`carbon/verdicts-<batch>.json`): a"
          " RECLASSIFY takes its new severity, a REJECTED finding (a duplicate) is listed but not counted. **Fixed**"
          " counts the findings closed on main (`fixed.json`); a partly fixed one stays open.\n",
          "| ID | Area | Batch | Status | P0 | P1 | P2 | P3 | Total | Fixed |", "|---|---|---|---|---|---|---|---|---|---|"]
    tot = {k: 0 for k in SEV}
    tfix = 0
    for pre, label, batch, st, c, mine, _, _, _, nfix in table:
        md.append(f"| {pre} | {label} | {batch} | {st} | {c['P0']} | {c['P1']} | {c['P2']} | {c['P3']} | {len(mine)} | {nfix} |")
        tfix += nfix
        for k in SEV:
            tot[k] += c[k]
    md.append(f"| | **All** | | | {tot['P0']} | {tot['P1']} | {tot['P2']} | {tot['P3']} | {sum(tot.values())} | {tfix} |\n")
    md.append("## Every P0 and P1\n")
    for f in rows:
        if f.get("severity") in ("P0", "P1") and not f.get("rejected"):
            cv = f" · Carbon: {f['carbon'].get('verdict')}" if f.get("carbon") else ""
            reg = f" · regression of {f['regressionOf']}" if f.get("regressionOf") else ""
            fx = f" · **{f['fixed']['status'].upper()}** on `{f['fixed'].get('on')}` ({f['fixed'].get('release')})" if f.get("fixed") else ""
            md.append(f"- **{f.get('id')}** [{f.get('severity')}] {f.get('title')}{reg}{cv}{fx}")
    md.append("")
    for pre, label, batch, st, c, _, summary, cov, mine, _ in table:
        if st == "not run":
            continue
        md.append(f"## {pre} · {label} ({st})\n")
        if summary:
            md.append(val(summary) + "\n")
        if cov:
            md.append("**Coverage.** " + val(cov) + "\n")
        for f in mine:
            tag = " — REJECTED by Carbon" if f.get("rejected") else (f" (audited {f['auditSeverity']}, Carbon RECLASSIFY)" if f.get("auditSeverity") else "")
            if f.get("fixed"):
                tag += f" — {f['fixed']['status'].upper()} in {f['fixed'].get('release')}"
            md.append(f"### {f.get('id')} [{f.get('severity')}] {f.get('title')}{tag}\n")
            for k, lab in (("detail", "What"), ("rootCause", "Root cause"), ("evidence", "Evidence"), ("fix", "Fix"),
                           ("devices", "Devices"), ("accounts", "Accounts"), ("regressionOf", "Regression of"),
                           ("phase1", "Phase 1 change")):
                if f.get(k):
                    md.append(f"- **{lab}:** {val(f[k])}")
            if f.get("carbon"):
                md.append(f"- **Carbon:** {val(f['carbon'])}")
            if f.get("fixed"):
                md.append(f"- **Fixed:** {val(f['fixed'])}")
            md.append("")
    open(os.path.join(BASE, "FINDINGS.md"), "w").write("\n".join(md) + "\n")
    json.dump(rows, open(os.path.join(BASE, "findings.json"), "w"), indent=1, ensure_ascii=False)
    keys = ["id", "area", "batch", "severity", "category", "title", "rootCause", "evidence", "devices", "accounts",
            "regressionOf", "phase1", "effort"]
    unknown = sorted(set(FX) - set(f.get("id") for f in rows))
    with open(os.path.join(BASE, "findings.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(keys + ["carbon", "fixed"])
        for f in rows:
            w.writerow([f.get(k) if isinstance(f.get(k), (str, int, type(None))) else val(f.get(k)) for k in keys]
                       + [(f.get("carbon") or {}).get("verdict", ""), (f.get("fixed") or {}).get("status", "")])
    print("consolidate: %d findings; P0 %d, P1 %d, P2 %d, P3 %d; fixed %d" % (len(rows), tot["P0"], tot["P1"], tot["P2"], tot["P3"], tfix))
    if unknown:
        print("fixed.json names findings not filed yet: " + ", ".join(unknown))


if __name__ == "__main__":
    main()
