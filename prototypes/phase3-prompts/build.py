"""Builds the Study and Productivity prompt page: src/*.md -> out/index.html (each prompt = 0-rules.md + its page) with out/shots/.
   python3 build.py <folder holding the page readers' screenshots>"""
import sys, os, re, html, shutil, json
H = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]; O = H + "/out"
P = json.load(open(H + "/src/prompts.json"))
rules = open(H + "/src/0-rules.md").read().strip()
shutil.rmtree(O, ignore_errors=True); os.makedirs(O + "/shots"); os.makedirs(O + "/text")
cards = ""; nav = ""
for i, p in enumerate(P, 1):
    body = open(f"{H}/src/{p['file']}").read().strip(); text = rules + "\n\n\n" + body
    open(f"{O}/text/{i}-{p['id']}.txt", "w").write(text)
    pics = ""
    for n, (f, cap) in enumerate(p["shots"], 1):
        t = f"shots/{i}-{n}-{os.path.basename(f).replace('.', '-', 1)}"; shutil.copy(f"{S}/{f}", f"{O}/{t}")
        pics += f'<figure><img src="{t}" alt="{html.escape(cap)}" loading="lazy"><figcaption>{html.escape(cap)}</figcaption></figure>'
    nav += f'<a href="#{p["id"]}">{i}. {html.escape(p["name"])}</a>'
    cards += f'''<section id="{p['id']}"><div class="top"><div><h2>{i}. {html.escape(p['name'])}</h2><p>{html.escape(p['why'])}</p></div>
<button type="button" id="copy-{i}" data-t="t{i}">Copy prompt {i}</button></div>
<h3>Attach these {len(p['shots'])} pictures</h3><div class="pics">{pics}</div>
<details><summary>Read the prompt</summary><pre id="t{i}">{html.escape(text)}</pre></details></section>'''
T = open(H + "/src/page.html").read()
open(O + "/index.html", "w").write(T.replace("{{NAV}}", nav).replace("{{CARDS}}", cards))
print(len(P), "prompts;", [len(open(f"{O}/text/{f}").read().split()) for f in sorted(os.listdir(O + "/text"))], "words")
