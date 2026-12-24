/* Kurenai OS — data/content/code-d6a.js
   Code · deepening module D6, Tooling, Git and collaboration · Part A · Git
   with other people, D6.1–D6.5 (docs/code-plan.md §3.2), done in a terminal
   and in Rider.

   The commit graph (D6.1), merges and conflicts (D6.2), rebase (D6.3),
   undoing, the reflog and bisect (D6.4), GitHub flow (D6.5). Rider form
   (smoke75); COMMAND cards. The C# stays inside units 1 to 6.

   Every command was run with Git 2.54 in scratch repositories with fixed
   names and dates, so every hash and message here is real; a remote's
   address is the only thing changed. The GitHub steps were checked against
   docs.github.com on 24 December 2026.                                     */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function run(id, cap, src) { return { run: { id: id, cap: cap, src: src, stdin: "" } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  var short = function (s) { s = String(s).replace(/^(Type the |Name the |Which |Write the )/, "").replace(/[.?…]$/, ""); return s.length > 52 ? s.slice(0, 50) + "…" : s; };

  /* a history picture: commits {id: [x, y, [parents], colour, label]}, names
     [[text, x, y, commit, colour]] (a branch or HEAD, an arrow to its
     commit), notes [[text, x, y, colour]]; each arrow goes from a commit to
     its parent, as Git stores it */
  function hist(w, h, commits, names, notes, cap) {
    var items = [];
    Object.keys(commits).forEach(function (id) {
      var c = commits[id];
      items.push({ node: id, at: [c[0], c[1]], t: c[4] || id, shape: "round", w: 78, h: 30, c: c[3] || "text2" });
    });
    Object.keys(commits).forEach(function (id) { commits[id][2].forEach(function (p) { items.push({ edge: [id, p], dir: true, c: commits[id][3] || "text2" }); }); });
    names.forEach(function (n, i) {
      items.push({ node: "n" + i, at: [n[1], n[2]], t: n[0], shape: "pill", w: Math.max(56, 18 + n[0].length * 8), h: 24, c: n[4] || "accent" });
      items.push({ edge: ["n" + i, n[3]], dir: true, c: n[4] || "accent" });
    });
    (notes || []).forEach(function (t) { items.push({ text: [t[1], t[2]], t: t[0], c: t[3] || "muted" }); });
    return { fig: { w: w, h: h, items: items, cap: cap } };
  }

  /* ================================================================
     D6.1 History is a graph
     ================================================================ */
  K.add({ concepts: {
    "commit-graph": { name: "The commit graph", lesson: "D6.1", about: "commits, parents, branches as names, HEAD, HEAD~1 and HEAD^2, what a..b holds" },
    "git-log": { name: "Reading a history", lesson: "D6.1", about: "log --graph --all, show, blame, -S, --author, ahead and behind, fetch" }
  } });

  lesson("D6.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Working alone, a history is a line: one commit after another. B.5 needed no more than that.",
        "Then Ben joins you. He commits on Tuesday evening, and so do you. Git's log starts to draw sticks, and its messages use new words."
      ] },
      txt("one evening, two people", "$ git status\nOn branch main\nYour branch and 'origin/main' have diverged,\nand have 1 and 1 different commits each, respectively.\n\n$ git switch 94e5c09\nfatal: a branch is expected, got commit '94e5c09'\nhint: If you want to detach HEAD at the commit, try again with the --detach option."),
      { ul: [
        "People get past such messages by trying commands until one works. That is how work gets lost.",
        "Behind all of them is one small idea: **a history is a graph**. Learn to see it, and merging, rebasing and rescuing (the next three lessons) are each a change you can draw.",
        "Nothing in this lesson changes a file or loses a commit. It is all looking."
      ] },
      page("Core idea"),
      "*Quiz night* is a small program that prints the scores at a pub quiz. Aya and Ben both work on it. Ask for its whole history, drawn:",
      txt("git log --oneline --graph --all", "* 58b934b (ties) Write down the tie rule\n*   0cafb6a (HEAD -> main) Merge branch 'joker'\n|\\  \n| * b777953 (joker) Double a round when the joker is played\n* | a44af4c Show the leader first\n|/  \n* 94e5c09 Say what the program is for\n* 50ddf74 Print each team's points"),
      hist(570, 230, {
        "50ddf74": [45, 110, []], "94e5c09": [145, 110, ["50ddf74"]], "a44af4c": [255, 60, ["94e5c09"], "good"], "b777953": [255, 160, ["94e5c09"], "accent2"],
        "0cafb6a": [375, 110, ["a44af4c", "b777953"]], "58b934b": [490, 110, ["0cafb6a"], "accent3"]
      }, [["joker", 255, 210, "b777953", "accent2"], ["main", 375, 60, "0cafb6a", "good"], ["ties", 490, 60, "58b934b", "accent3"], ["HEAD", 375, 18, "n1", "accent"]],
      [["older", 45, 200], ["newer", 490, 200]],
      "The same history as a graph. Every arrow points back, from a commit to its parent. main, joker and ties are names; HEAD says which name you are on."),
      { ul: [
        "A **commit** is a snapshot of every file, who made it and when, a message, and the ids of its **parents**: the commits it came from.",
        "The first commit has no parent. Most have one. A **merge commit** has two.",
        "The arrows point **backwards**. A commit knows its parents and never its children, which did not exist when it was made.",
        "A **branch** is a name for one commit. That is all it is: not a folder, not a copy, not a list of commits.",
        "**HEAD** is where you are. Usually it holds a branch's name."
      ] },
      { h: "Watch what a new commit does" },
      { ol: [
        "Git makes the commit, with the commit you are on as its parent.",
        "It moves the branch that HEAD names, so that it points at the new one.",
        "Nothing else changes. No old commit moves, and no other branch."
      ] },
      page("Rules"),
      { h: "Open one up" },
      txt("git cat-file -p HEAD: the merge commit, exactly as it is stored", "tree 176d92f642211a5ee21e4b50c9cd944ff2ceb5f6\nparent a44af4c91aef6bf4605b9911f8a27cfd8a616149\nparent b7779530a132dc55c728e69a917a3d718523dae2\nauthor Aya Sato <aya@example.com> 1772568000 +0000\ncommitter Aya Sato <aya@example.com> 1772568000 +0000\n\nMerge branch 'joker'"),
      { ul: [
        "The **id** is a hash of this text, with its length in front: 40 hexadecimal digits. The first seven are usually enough to name it.",
        "So a commit **cannot change**. Another message, date or parent is another text, and so another id: a new commit. Remember this for D6.3.",
        "`tree` is the snapshot: a list of the files and the hash of each one's contents.",
        "Your own ids will differ from the ones here, even for the same files: your name and the time are part of the text."
      ] },
      { h: "Ways to say which commit" },
      { table: { head: ["You write", "It means", "In the picture"], rows: [
        ["`0cafb6a`", "the commit with that id", "the merge"],
        ["`main`, `HEAD`", "where that name points now", "the merge"],
        ["`HEAD~1`", "the parent", "`a44af4c`"],
        ["`HEAD~2`", "the parent's parent", "`94e5c09`"],
        ["`HEAD^2`", "the **second** parent of a merge", "`b777953`"],
        ["`origin/main`", "where `main` was on the remote, when you last asked", "—"]
      ] } },
      { ul: [
        "`~` counts steps back, always through the **first** parent: the branch you were on when you merged.",
        "`^2` chooses between parents. Without a merge, there is no second one."
      ] },
      { h: "What a branch \"has\"" },
      "A branch has every commit you can **reach** from it by following parents. So `git log joker` shows three commits, and `git log main` shows five.",
      { table: { head: ["You write", "You get"], rows: [
        ["`git log main..ties`", "commits that `ties` can reach and `main` cannot: just `58b934b`"],
        ["`git log ties..main`", "nothing: `ties` already has all of `main`"],
        ["`git diff main ties`", "how the files differ between the two snapshots"],
        ["`git merge-base main joker`", "the newest commit that both have"]
      ] } },
      { h: "Ask the graph in C#" },
      "A graph you can walk is a dictionary: each id, and its parents. Here is `git log`'s first job.",
      run("d6a-walk", "Every commit a name can reach", C`Dictionary<string, string[]> parents = new()
{
    ["50ddf74"] = [],
    ["94e5c09"] = ["50ddf74"],
    ["a44af4c"] = ["94e5c09"],
    ["b777953"] = ["94e5c09"],
    ["0cafb6a"] = ["a44af4c", "b777953"],
    ["58b934b"] = ["0cafb6a"],
};

Show("joker", "b777953");
Show("main", "0cafb6a");

void Show(string branch, string start)
{
    List<string> seen = [];
    Walk(start, seen);
    Console.WriteLine($"{branch}: {seen.Count} commits, {string.Join(" ", seen)}");
}

void Walk(string id, List<string> seen)
{
    if (seen.Contains(id)) return;          // reached before, by the other parent
    seen.Add(id);
    foreach (string parent in parents[id]) Walk(parent, seen);
}`),
      { ul: [
        "Both sides of the merge lead back to `94e5c09`. The `Contains` line is why it is counted once.",
        "Try `Show(\"ties\", \"58b934b\")`. Then delete a branch in your head: no commit disappears, only a place to start from."
      ] },
      page("Variations"),
      { h: "One commit, one file, one line" },
      txt("git show a44af4c: what did this commit change?", "commit a44af4c91aef6bf4605b9911f8a27cfd8a616149\nAuthor: Ben Okoro <ben@example.com>\nDate:   Tue Mar 3 19:30:00 2026 +0000\n\n    Show the leader first\n\ndiff --git a/Program.cs b/Program.cs\nindex 38c543c..2d3a653 100644\n--- a/Program.cs\n+++ b/Program.cs\n@@ -5,5 +5,5 @@ Dictionary<string, int> totals = new()\n     [\"Bears\"] = 18,\n };\n \n-foreach (var (team, points) in totals)\n+foreach (var (team, points) in totals.OrderByDescending(t => t.Value))\n     Console.WriteLine($\"{team,-6} {points}\");"),
      { ul: [
        "`-` is the line as it was, `+` as it became. `@@ -5,5 +5,5 @@` says where: five lines from line 5, before and after.",
        "Git stores the two snapshots, not this. It works the difference out when you ask."
      ] },
      txt("git blame -s Program.cs: which commit wrote each line? (cut)", "^50ddf74 6) };\n^50ddf74 7) \na44af4c9 8) foreach (var (team, points) in totals.OrderByDescending(t => t.Value))\n^50ddf74 9)     Console.WriteLine($\"{team,-6} {points}\");"),
      { ul: [
        "Then `git show` that id, and read **why**. `^` marks the first commit of the history. Without `-s` you see names and dates too.",
        "The word is unkind. Use it to find a reason, not a person."
      ] },
      { h: "Search the history" },
      { table: { head: ["Question", "Command"], rows: [
        ["What happened to this file?", "`git log --oneline -- README.md`"],
        ["Which commit brought in, or took out, this text?", "`git log --oneline -S OrderByDescending`"],
        ["What has Ben done since March?", "`git log --oneline --author=Ben --since=2026-03-01`"],
        ["Which messages mention the joker?", "`git log --oneline -i --grep=joker`"],
        ["How big was each commit?", "`git log --stat`"],
        ["What did a file say back then?", "`git show 94e5c09:Program.cs`"],
        ["Which branches have this commit?", "`git branch --contains b777953`"]
      ] } },
      { h: "You, and the remote" },
      "`origin/main` is **your** note of where `main` was on the server. Only `git fetch`, `git pull` and `git push` update it, so `git status` can be out of date. Ask first:",
      txt("git fetch, then look", "$ git fetch\nFrom github.com:aya/quiz-night\n   0cafb6a..b4c438d  main       -> origin/main\n\n$ git status -sb\n## main...origin/main [ahead 1, behind 1]\n\n$ git log --oneline --graph --all\n* afed189 (HEAD -> main) Say how long a round is\n| * b4c438d (origin/main, origin/HEAD) Leave room for longer names\n|/  \n*   0cafb6a Merge branch 'joker'"),
      { ul: [
        "**Ahead 1**: you have a commit the remote has not. **Behind 1**: it has one you have not. Both at once is **diverged**: the line has forked.",
        "`git fetch` never touches your files or your branches. It is always safe.",
        "`git log ..@{u}` lists what is waiting for you: `@{u}` means the remote branch yours follows. In PowerShell, put it in quotes: `'..@{u}'`.",
        "Two ways to join a fork again: a merge (D6.2) or a rebase (D6.3)."
      ] },
      { h: "Visit an old commit" },
      txt("look around, then come back", "$ git switch --detach 94e5c09\nHEAD is now at 94e5c09 Say what the program is for\n\n$ git status\nHEAD detached at 94e5c09\nnothing to commit, working tree clean\n\n$ git switch main\nPrevious HEAD position was 94e5c09 Say what the program is for\nSwitched to branch 'main'"),
      "HEAD now holds an id and not a branch's name. That is a **detached HEAD**. It sounds bad and is not: build it, run it, look. Just do not commit there (Pitfalls).",
      { h: "In Rider" },
      { ul: [
        "**Git** tool window → **Log**: the same graph. Click a commit for its files, and a file for its change.",
        "Right-click a line's number → **Annotate with Git Blame**. Right-click a file → **Git → Show History**.",
        "The search box above the log takes a branch, a user, a date and a path."
      ] },
      { h: "A history to play with" },
      sh("a history to play with: commits with no files in them", "git init -b main maps\ncd maps\ngit commit --allow-empty -m \"A\"\ngit commit --allow-empty -m \"B\"\ngit switch -c idea\ngit commit --allow-empty -m \"C\"\ngit switch main\ngit commit --allow-empty -m \"D\"\ngit merge idea -m \"E\"\ngit switch -c next\ngit commit --allow-empty -m \"F\""),
      "Practise, below, asks you to draw this one. It is a graph and nothing else, so you cannot spoil anything.",
      page("Under the hood"),
      { h: "Names are tiny" },
      txt("inside the .git folder", "$ cat .git/HEAD\nref: refs/heads/main\n\n$ cat .git/refs/heads/main\n0cafb6a6f00401ac8c9af7c7480682ca6f635199"),
      { ul: [
        "A branch is one line in one file. That is why making one takes no time, however big the project is.",
        "Git may pack many names into one file, or keep them another way. So look, but never edit; `git rev-parse main` always gives the id."
      ] },
      { h: "Snapshots are cheap" },
      txt("the trees of two commits: git cat-file -p '94e5c09^{tree}', then HEAD's", "100644 blob cd42ee34e873b4ddf17cdeeed2e6c0d4e094c62b\t.gitignore\n100644 blob 38c543c6f7ea36f1c5bed18b9d5ffa234c1f12c3\tProgram.cs\n100644 blob 502b5c20695a6f834bdc0ced0ceb7f6cccb84384\tREADME.md\n100644 blob da829488dc599e62b041e4099da51920df5a9ca8\tquiz-night.csproj\n\n100644 blob cd42ee34e873b4ddf17cdeeed2e6c0d4e094c62b\t.gitignore\n100644 blob 213a9528fb5fab292b5f972131335594f784e147\tJoker.cs\n100644 blob 2d3a653698f7880936bf1ab8e9b40e628c174b92\tProgram.cs\n100644 blob 502b5c20695a6f834bdc0ced0ceb7f6cccb84384\tREADME.md\n100644 blob da829488dc599e62b041e4099da51920df5a9ca8\tquiz-night.csproj"),
      { ul: [
        "A **blob** is a file's contents, stored under the hash of those contents. `README.md` has the same hash in both, so it is stored once and named twice.",
        "One changed letter gives another hash. That is how Git knows at once which files differ.",
        "A commit's text holds its tree's hash and its parents' ids. So an id fixes the whole history behind it: nobody can change an old commit and keep the later ids."
      ] },
      page("Pitfalls"),
      { h: "The terminal is stuck, and shows (END) or a colon" },
      "Nothing is stuck. A long log opens in a **pager**. Space goes on, `/word` searches, and **`q` quits**. For a short answer: `git log --oneline -10`.",
      { h: "A commit made on a detached HEAD" },
      txt("Git warns you, once, as you leave", "$ git commit -am \"Try something\"\n[detached HEAD 85f5b7c] Try something\n 1 file changed, 1 insertion(+)\n\n$ git switch main\nWarning: you are leaving 1 commit behind, not connected to\nany of your branches:\n\n  85f5b7c Try something\n\nIf you want to keep it by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> 85f5b7c\n\nSwitched to branch 'main'"),
      "The commit exists, but no name reaches it, so no log shows it. Do what the message says. If the message has gone, D6.4 finds the id again. Better: `git switch -c try-something` **before** the first commit.",
      { h: "Going back further than there is" },
      txt("a typing slip, or a history that is too short", "$ git log HEAD~9\nfatal: ambiguous argument 'HEAD~9': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'"),
      "*Unknown revision* means: that name leads to no commit here. Check the spelling, then `git fetch`: a colleague's new branch is not on your machine until you ask for it.",
      { h: "\"My commit is not in the log\"" },
      "`git log` starts at HEAD and goes back. A commit on another branch is not behind you, so it is not shown. Add `--all`, or name the branch.",
      { h: "Delete a branch with work on it" },
      txt("-d refuses while the branch has commits that yours has not", "$ git branch -d ties\nerror: the branch 'ties' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ties'"),
      "Read this as a question, not as an obstacle. Look with `git log main..ties` first. `-D` deletes the name whatever it says.",
      page("Choosing"),
      { table: { head: ["You want to know", "Use"], rows: [
        ["where am I, what is unsaved?", "`git status`"],
        ["how do the branches lie?", "`git log --oneline --graph --all`"],
        ["what did one commit do?", "`git show <id>`"],
        ["why is this line here?", "`git blame <file>`, then `git show`"],
        ["when did this text come or go?", "`git log -S <text>`"],
        ["what would a merge bring in?", "`git log main..branch`"],
        ["what has the team pushed?", "`git fetch`, then `git log ..@{u}`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.5 commits and branches; B.6 push and pull; 3.7 recursion walks the graph above.",
        "**Next:** D6.2 joins two lines of work. D6.3 makes new commits out of old ones, and needs *a commit cannot change*. D6.4 finds commits that no name reaches.",
        "**A level:** this is a directed graph with no cycles (AQA 4.2.4), kept as adjacency lists, and its names come from hashing (4.2.6). Unit 12 walks graphs in earnest."
      ] },
      page("Good practice"),
      { ul: [
        "Before any command you are unsure of, draw the graph: `git log --oneline --graph --all -20`. Afterwards, draw it again.",
        "Give the long command a short name, once: `git config --global alias.lg \"log --oneline --graph --all\"`. Then it is `git lg`.",
        "Fetch before you judge. *Up to date with origin/main* means up to date with the last time you asked.",
        "Write messages for the person who runs `git blame` in two years: what changed, and why."
      ] },
      page("Practise"),
      { ul: [
        "**Make the `maps` history** from Variations. Draw it on paper first, with its three branches and HEAD. Then check with `git log --oneline --graph --all`.",
        "**Predict, then run:** `git log --format=%s main~1`, `git log --format=%s main^2`, `git log --format=%s main..next`. (Answers: D B A; C B A; F.)",
        "**Find one:** in a project of yours, ask `git blame` about a line you do not remember writing, and `git show` its commit. Did the message help?"
      ] },
      page("Quick reference"),
      sh("looking", "git status -sb                        # branch, ahead and behind\ngit log --oneline --graph --all       # the whole graph\ngit log main..name                    # what name has and main has not\ngit log -S text        git log -- file\ngit show id            git show id:file\ngit blame file\ngit fetch                             # ask the remote; changes no file\ngit switch --detach id                # visit; git switch main comes back"),
      { ul: [
        "A commit: a snapshot, its parents, a message. It never changes.",
        "A branch: a name that points at one commit. HEAD: where you are.",
        "`~2` two steps back; `^2` the second parent of a merge."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["detached HEAD", "you are on a commit, not on a branch"],
        ["have diverged", "you and the remote each have commits the other lacks"],
        ["unknown revision or path", "that name leads to no commit here"],
        ["not fully merged", "it has commits that the branch you are on has not"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Dictionary<string, string[]> parents = new()
{
    ["A"] = [],
    ["B"] = ["A"],
    ["C"] = ["B"],
    ["D"] = ["B"],
    ["E"] = ["D", "C"],
};

string at = "E";
while (parents[at].Length > 0) at = parents[at][0];
Console.WriteLine(at);

Console.WriteLine(parents["E"][1]);`, why: "Following the first parent each time goes E, D, B, A. The second line is E^2, the branch that was merged in.", concepts: ["commit-graph"] },
        { id: "p2", src: C`Dictionary<string, string> branches = new() { ["main"] = "B", ["idea"] = "B" };
string head = "idea";

branches[head] = "C";       // a commit moves the branch HEAD names
branches[head] = "D";       // and another
head = "main";              // git switch main
branches[head] = "E";

Console.WriteLine($"{branches["main"]} {branches["idea"]}");`, why: "Only the branch that HEAD names moves. Switching moves HEAD, and leaves both branches where they are.", concepts: ["commit-graph"] },
        { id: "p3", src: C`// one line of a file, as each commit left it, oldest first
string[] ids   = ["A", "B", "C", "D"];
string[] lines = ["Print", "Print Sort", "Sort Print", "Print"];

int before = 0;
for (int i = 0; i < ids.Length; i++)
{
    int now = lines[i].Split("Sort").Length - 1;      // how often does Sort stand there?
    if (now != before) Console.Write(ids[i] + " ");   // git log -S Sort
    before = now;
}`, why: "git log -S lists the commits that changed how often the text appears: B brought Sort in and D took it out. C only moved it.", concepts: ["git-log"] }
      ]
    },
    flashcards: [
      ["What is a Git branch, exactly?", "A name that points at one commit. A new commit on it moves the name along."],
      ["Which way do the arrows in Git's history point?", "Back: each commit holds the ids of its parents. It never knows its children."],
      ["Why can a commit never be changed?", "Its id is a hash of its contents, message, date and parents. Change any of them and it is another commit."],
      ["What is HEAD in Git?", "Where you are: normally the name of a branch, and through it a commit."],
      ["What do HEAD~2 and HEAD^2 mean?", "~2 is two steps back through first parents. ^2 is the second parent of a merge commit."],
      ["What does git log main..ties list?", "The commits that ties can reach and main cannot."],
      ["What does git fetch change on your machine?", "Only your notes of the remote, such as origin/main. No file and no branch of yours."],
      ["What does \"detached HEAD\" mean?", "You are on a commit and not on a branch. Looking is fine; make a branch before you commit."],
      ["Which command tells you when a piece of text entered the code?", "git log -S text: the commits that changed how often the text appears."]
    ],
    quiz: [
      { q: "`git status` says *up to date with 'origin/main'*. Ben pushed five minutes ago. Why is his commit not mentioned?", opts: ["his push must have failed on the way", "`origin/main` is a note from your last fetch", "`git status` leaves out other people's work", "his commit is waiting for you to accept it"], ans: 1, why: "Your machine only learns where the remote is when you fetch, pull or push." },
      { q: "You are on `main` and make a commit. What moves?", opts: ["`main`, to the new commit", "every branch, by one commit", "`main` and `origin/main` together", "the old commit, under the new one"], ans: 0, why: "Only the branch HEAD names moves; the remote's note waits for a push, and old commits never move." },
      { q: "`git branch -D ties` was run by mistake. What was removed?", opts: ["the commits that only `ties` had", "the files that `ties` had changed", "the name `ties`, and nothing else yet", "the last commit of `ties`"], ans: 2, why: "A branch is a name. Its commits are still stored for a while, and D6.4 shows how to find them." },
      { q: "`HEAD` is a merge of `joker` into `main`. Which command shows the newest commit of `joker`?", opts: ["`git show HEAD~2`", "`git show HEAD^2`", "`git show HEAD~1`", "`git show joker~1`"], ans: 1, why: "The second parent is the branch that came in; ~1 and ~2 follow the first parent, along main." },
      { q: "You edit the message of an old commit. Its id changes. Why must the ids of all later commits change too?", opts: ["Git gives out ids in the order of their dates", "each one contains its parent's id, and so its hash changes", "the files in them have to be saved again", "ids are drawn again whenever a branch moves"], ans: 1, why: "A new parent id is a new text to hash, and so on up to the newest commit." }
    ]
  });

  K.add({ cards: {
    "d6a-graph": { title: "Name a commit", lesson: "D6.1", concepts: ["commit-graph"], kind: "command",
      vary: function (r) {
        var b = pick(r, ["joker", "ties", "faster-search"]), n = pick(r, [2, 3, 4]);
        var words = { 2: "two", 3: "three", 4: "four" }[n];
        var q = pick(r, [
          ["Write the name for the commit " + words + " steps back from HEAD, through first parents.", "HEAD~" + n, ["^(HEAD|@)~" + n + "$", "^(HEAD|@)(\\^){" + n + "}$"]],
          ["HEAD is a merge commit. Write the name for its second parent.", "HEAD^2", ["^(HEAD|@)\\^2$"]],
          ["Type the command that lists, one line each, the commits " + b + " has and main has not.", "git log --oneline main.." + b, ["^git log --oneline main\\.\\." + b + "$", "^git log main\\.\\." + b + " --oneline$"]],
          ["You have to visit the commit 94e5c09, without a branch. Type the command.", "git switch --detach 94e5c09", ["^git switch (--detach|-d) 94e5c09$", "^git checkout (--detach )?94e5c09$"]],
          ["Type the command that deletes the branch " + b + ", but only if its commits are merged already.", "git branch -d " + b, ["^git branch (-d|--delete) " + b + "$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(b).join("a branch")), params: [b, n], answer: q[1], accept: q[2], hint: "~n steps back · ^2 the other parent · main..name · switch --detach · branch with a small letter." };
      } },
    "d6a-log": { title: "Ask the history", lesson: "D6.1", concepts: ["git-log"], kind: "command",
      vary: function (r) {
        var f = pick(r, ["Program.cs", "README.md", "Joker.cs"]), w = pick(r, ["OrderByDescending", "Joker", "ToUpper"]);
        var q = pick(r, [
          ["Type the command that draws every branch as a graph, one line for each commit.", "git log --oneline --graph --all", ["^git log(?=.* --oneline( |$))(?=.* --graph( |$))(?=.* --all( |$))( --(oneline|graph|all|decorate)){3,4}$"]],
          ["Which commit wrote each line of " + f + "? Type the command.", "git blame " + f, ["^git (blame|annotate) " + f.replace(".", "\\.") + "$"]],
          ["Type the command that lists, one line each, the commits that brought the text " + w + " in or took it out.", "git log --oneline -S " + w, ["^git log --oneline -S ?[\"']?" + w + "[\"']?$", "^git log -S ?[\"']?" + w + "[\"']? --oneline$"]],
          ["Type the command that shows " + f + " as it was in the commit 94e5c09.", "git show 94e5c09:" + f, ["^git show 94e5c09:(\\./)?" + f.replace(".", "\\.") + "$"]],
          ["Ask the remote what is new, without changing a file or a branch of yours. Type the command.", "git fetch", ["^git fetch( origin)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(f).join("a file").split(w).join("a word")), params: [f, w], answer: q[1], accept: q[2], hint: "log --oneline --graph --all · blame · log -S · show id:file · fetch." };
      } }
  } });

  /* ================================================================
     D6.2 Merges and conflicts
     ================================================================ */
  K.add({ concepts: {
    "three-way-merge": { name: "The three-way merge", lesson: "D6.2", about: "the merge base, ours and theirs, fast-forward or a merge commit, what a clean merge does not promise" },
    "merge-conflicts": { name: "Settling a conflict", lesson: "D6.2", about: "markers, zdiff3, keeping both changes, add and commit, --abort, taking one side whole" }
  } });

  lesson("D6.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Quiz night prints `Foxes  24`. On one evening, two people improve the same line.",
        "**Aya**, on a branch called `words`, adds the word *points*. **Ben**, on `main`, makes room for longer team names.",
        "Both changes are good. Somebody has to put them together."
      ] },
      txt("git merge words", "Auto-merging Program.cs\nCONFLICT (content): Merge conflict in Program.cs\nAutomatic merge failed; fix conflicts and then commit the result."),
      { ul: [
        "It says *failed*, and people hurry: they keep their own side, and the other person's work is gone without a word.",
        "B.5 showed the markers. This lesson shows **why** Git stops, how to keep both changes, and the worse case: a merge that does not stop and should have."
      ] },
      page("Core idea"),
      "To join two branches Git looks at **three** versions, not two: yours, theirs, and the **merge base**, the newest commit that both came from.",
      hist(560, 215, {
        "0cafb6a": [120, 110, [], "muted", "base"], "ours": [280, 60, ["0cafb6a"], "good", "ours"], "theirs": [280, 160, ["0cafb6a"], "accent2", "theirs"], "m": [440, 110, ["ours", "theirs"], "accent", "merge"]
      }, [["main", 440, 55, "m", "good"], ["words", 280, 202, "theirs", "accent2"]],
      [["you were here", 280, 30]],
      "Git compares each side with the base. main moves on to the merge commit; words stays where it was."),
      { table: { head: ["This line, in the base", "ours", "theirs", "Result"], rows: [
        ["`A`", "`A`", "`A`", "`A`"],
        ["`A`", "`B`", "`A`", "`B`: only we changed it"],
        ["`A`", "`A`", "`C`", "`C`: only they changed it"],
        ["`A`", "`B`", "`B`", "`B`: we agree"],
        ["`A`", "`B`", "`C`", "**conflict**: Git cannot know"]
      ] } },
      { ul: [
        "Without the base, `B` against `A` could mean *we added it* or *they took it out*. With it, there is no doubt.",
        "**Ours** is the branch you are on. **Theirs** is the one you named.",
        "So a conflict is not an error. It is the one row of the table where a person has to decide."
      ] },
      { h: "The rule, in C#" },
      run("d6b-three", "A merge, one line at a time", C`string[] theBase = ["Owls 21", "Foxes 24", "Bears 18", "Print the scores"];
string[] ours    = ["Owls 21", "Foxes 24", "Bears 19", "Print the leader first"];
string[] theirs  = ["Owls 29", "Foxes 24", "Bears 18", "Print the scores in bold"];

for (int i = 0; i < theBase.Length; i++)
    Console.WriteLine(Merge(theBase[i], ours[i], theirs[i]));

string Merge(string b, string o, string t)
{
    if (o == t) return o;               // the same on both sides
    if (o == b) return t;               // only they changed it
    if (t == b) return o;               // only we changed it
    return $"CONFLICT: '{o}' or '{t}'?";
}`),
      "Real Git first lines the files up, so that added and removed lines are found too. The rule for each piece is this one.",
      page("Rules"),
      { h: "Read a conflict with its base" },
      sh("ask once, on each machine: show the base in every conflict", "git config --global merge.conflictStyle zdiff3"),
      txt("Program.cs, now", "foreach (var (team, points) in totals.OrderByDescending(t => t.Value))\n<<<<<<< HEAD\n    Console.WriteLine($\"{team,-8} {points}\");\n||||||| 0cafb6a\n    Console.WriteLine($\"{team,-6} {points}\");\n=======\n    Console.WriteLine($\"{team,-6} {points} points\");\n>>>>>>> words"),
      { table: { head: ["Between", "You read"], rows: [
        ["`<<<<<<< HEAD` and `|||||||`", "ours"],
        ["`|||||||` and `=======`", "the base (only with `zdiff3`, Git 2.35 or later; older: `diff3`)"],
        ["`=======` and `>>>>>>> words`", "theirs"]
      ] } },
      { ul: [
        "Now ask two questions. *What did **we** change?* 6 became 8. *What did **they** change?* The word *points* was added.",
        "The answer is the line with **both** changes. It is on neither side, so no button marked *ours* or *theirs* can give it to you."
      ] },
      { h: "Settle it" },
      { ol: [
        "Edit the file until it is the program you want. Take out every marker line.",
        "**Build and run it.** Git only knows text.",
        "`git add Program.cs`: this is how you say *settled*.",
        "`git commit`. Git has a message ready."
      ] },
      txt("the line, the run, the commit", "    Console.WriteLine($\"{team,-8} {points} points\");\n\n$ dotnet run\nFoxes    24 points\nOwls     21 points\nBears    18 points\n\n$ git add Program.cs\n$ git commit --no-edit\n[main faae64f] Merge branch 'words'"),
      { ul: [
        "`git status` tells you at every moment which files are left and what to type next. In a conflict, read it often.",
        "**Not today?** `git merge --abort` puts everything back as it was before. So start a merge with nothing uncommitted: then there is nothing to lose."
      ] },
      { h: "Neighbours count too" },
      txt("we changed the Bears, they changed the Foxes: different lines, and still a conflict", "<<<<<<< ours\n    [\"Foxes\"] = 24,\n    [\"Bears\"] = 19,\n||||||| base\n    [\"Foxes\"] = 24,\n    [\"Bears\"] = 18,\n=======\n    [\"Foxes\"] = 25,\n    [\"Bears\"] = 18,\n>>>>>>> theirs"),
      "Changes that touch, with no unchanged line between them, are one piece to Git. Here again the right answer (Foxes 25, Bears 19) is on neither side, and only the base shows who did what.",
      page("Variations"),
      { h: "When there is nothing to join: fast-forward" },
      txt("main has not moved since faq was started", "$ git merge faq\nUpdating faae64f..9320462\nFast-forward\n README.md | 1 +\n 1 file changed, 1 insertion(+)"),
      { ul: [
        "`main` lies on the way to `faq`, so Git only moves the name along. No new commit, and no conflict is possible.",
        "`git merge --no-ff faq` makes a merge commit all the same. The history then shows that these commits belong together.",
        "`git merge --ff-only faq` is the opposite: move along, or stop and change nothing."
      ] },
      { h: "A list both sides added to" },
      txt("the commonest conflict of all", "    [\"Bears\"] = 18,\n<<<<<<< HEAD\n    [\"Hares\"] = 17,\n=======\n    [\"Otters\"] = 20,\n>>>>>>> otters\n};"),
      { ul: [
        "Usually you want both. Take out the marker lines and build. (With `zdiff3` there is a fourth, `|||||||`, with nothing under it: the base had neither line.)",
        "A project file does the same when two people each add a package: keep both `<PackageReference>` lines, then `dotnet build`."
      ] },
      { h: "Changed here, deleted there" },
      txt("there are no markers to find", "CONFLICT (modify/delete): Joker.cs deleted in drop and modified in HEAD.  Version HEAD of Joker.cs left in tree."),
      "Decide between two whole files: `git add Joker.cs` keeps it, `git rm Joker.cs` lets it go. First ask why it was deleted. Perhaps the code moved, and your change has to move with it.",
      { h: "One side, whole" },
      sh("for a file nobody writes by hand, such as a generated one", "git restore --ours report.txt        # or --theirs\ngit add report.txt"),
      "This drops everything the other side did in that file, and also the parts that did not clash. For code, it is almost never what you want.",
      { h: "Start one file again" },
      sh("you made a mess of it: put the markers back, with the base", "git checkout --conflict=zdiff3 Program.cs"),
      { h: "git pull is a merge" },
      { ul: [
        "`git pull` is `git fetch`, then a join with `origin/main`. So it can stop with a conflict too, and you settle it in the same way.",
        "When the two have diverged (D6.1), today's Git wants to know how to join them, and changes nothing until you say:"
      ] },
      txt("the last line of a long hint", "$ git pull\nhint: You have divergent branches and need to specify how to reconcile them.\n…\nfatal: Need to specify how to reconcile divergent branches."),
      "`git pull --no-rebase` merges. `git pull --rebase` puts your commits after theirs: the next lesson. `git config --global pull.rebase false` (or `true`) settles the question for good.",
      { h: "In Rider" },
      { ul: [
        "A conflict opens the **Conflicts** window. **Merge…** (or **Resolve Manually**) shows three panes: yours on the left, theirs on the right, the result in the middle.",
        "The middle starts as the **base**. Bring in both sides' changes with the arrows, then edit the middle by hand where they clash.",
        "**Accept Yours** and **Accept Theirs** are *one side, whole*. Be as careful with them as with the command."
      ] },
      page("Under the hood"),
      { ul: [
        "While a merge is stopped, Git's **staging area** holds three copies of each clashing file: 1 is the base, 2 is ours, 3 is theirs.",
        "`git show :1:Program.cs` prints the base's whole file. `git diff :1:Program.cs :3:Program.cs` shows exactly what **they** did. `git add` replaces the three by one, and that is what *settled* means."
      ] },
      txt("git diff :1:Program.cs :3:Program.cs", "-    Console.WriteLine($\"{team,-6} {points}\");\n+    Console.WriteLine($\"{team,-6} {points} points\");"),
      { ul: [
        "A merge commit stores the joined snapshot and its two parents. It does not store who won each line.",
        "Git remembers the join by its parents: merge `words` again and it answers `Already up to date.`"
      ] },
      page("Pitfalls"),
      { h: "It merged. It does not build" },
      "Ben renames `Joker.Score` to `Joker.Points`. On her branch, Aya writes a new line that calls `Joker.Score`. Different files, different lines.",
      txt("no conflict, and a broken main", "$ git merge bonus\nMerge made by the 'ort' strategy.\n Program.cs | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)\n\n$ dotnet build\nProgram.cs(3,27): error CS0117: 'Joker' does not contain a definition for 'Score'"),
      { ul: [
        "Each side was right alone. Together they are wrong, and the lines never touched, so Git had nothing to ask.",
        "*Merge made* means that the **text** fitted. **Build and test after every merge**, the clean ones too."
      ] },
      { h: "It merged. It builds. It is wrong" },
      "A joker should double a round, and does not. Aya mends it inside `Joker.Score`. Ben mends it where the method is called.",
      cs("both, after a clean merge", C`public static int Score(int points, bool played) => played ? points * 2 : points;   // Aya's

["Owls"] = 13 + 2 * Joker.Score(8, played: true),                                   // Ben's`),
      txt("29 on each branch; 45 on main", "Owls   45\nFoxes  24\nBears  18"),
      "No tool but a **test** can see this. It is the best argument for a check that runs on every push (D6.8), and for saying *I am on it* before two people mend one bug (D6.5).",
      { h: "A marker left in the file" },
      txt("dotnet build", "Program.cs(9,1): error CS8300: Merge conflict marker encountered"),
      "In a `.cs` file the compiler finds it. In a README or a JSON file nobody does. `git diff --check` lists markers that are left, in every kind of file. Run it **before** `git add`: afterwards it says nothing, and you need `git diff --cached --check`.",
      { h: "Committing too soon" },
      txt("Git will not make the commit while a file is unsettled", "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict."),
      "But `git add .` marks **everything** as settled, markers and all. Add each file by name, once you have read it.",
      { h: "Uncommitted work in the way" },
      txt("nothing was merged, and nothing was lost", "error: Your local changes to the following files would be overwritten by merge:\n\tREADME.md\nPlease commit your changes or stash them before you merge.\nAborting"),
      "Commit first. (`git stash` is in D6.4.)",
      page("Choosing"),
      { table: { head: ["Situation", "Do"], rows: [
        ["your branch is finished", "`git switch main`, `git pull`, `git merge name`"],
        ["`main` moved on while you worked", "merge `main` into **your branch**, settle things there, test, then finish"],
        ["the two changes both make sense", "write the line that does both"],
        ["the two changes contradict each other", "ask the other person. This is not a Git question"],
        ["a generated file clashes", "take one side, then generate it again"],
        ["you are lost", "`git merge --abort`, coffee, once more"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.5 the markers; D6.1 parents, reach and the merge base; 2.8 guards, and 3.2 methods that return early.",
        "**Next:** D6.3 rebase meets the same conflicts one commit at a time. D6.4 undoes a merge.",
        "**Later:** D6.8 builds and tests every merge for you."
      ] },
      page("Good practice"),
      { ul: [
        "**Small and often.** Bring `main` into your branch every day or two. Conflicts grow with the time between two merges.",
        "Never settle a conflict in code you do not understand. `git log --merge` lists the commits, from both sides, that touch the clashing files; their messages say why.",
        "Reformatting a whole file clashes with everybody. Do it alone, in its own commit, when no branch is waiting (D6.7).",
        "Lists that everyone adds to clash less when they are kept in alphabetical order: new lines then seldom meet at the end."
      ] },
      page("Practise"),
      { ul: [
        "**Make one.** In a copy of any project of yours, change one line on a branch, change the same line on `main`, and merge. Settle it with both changes. Then do it again and use `--abort`.",
        "**Read one.** Run `git config merge.conflictStyle zdiff3` there and make a third conflict. Say aloud what each side did before you type.",
        "**Break one.** Rename a method on `main` and call the old name on a branch, in two files. Merge, and see Git say nothing."
      ] },
      page("Quick reference"),
      sh("a merge, start to end", "git status                      # nothing uncommitted\ngit switch main\ngit merge name\ngit status                      # which files are unsettled?\n# edit · take out the markers · build · run the tests\ngit add Program.cs              # settled\ngit commit                      # or: git merge --abort"),
      { ul: [
        "Three versions: the base, ours (where you are), theirs (what you named).",
        "One side changed: Git takes it. Both changed the same place: you decide.",
        "A clean merge is a merge of text. Build and test it."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["CONFLICT (content)", "both sides changed the same place; look for markers"],
        ["CONFLICT (modify/delete)", "keep the file (`git add`) or not (`git rm`)"],
        ["Fast-forward", "nothing to join; the name moved along"],
        ["Already up to date", "you have those commits"],
        ["CS8300", "a marker is still in the code"],
        ["Need to specify how to reconcile", "say `--no-rebase` or `--rebase` to `git pull`"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Console.WriteLine(Merge("width 6", "width 8", "width 6"));
Console.WriteLine(Merge("width 6", "width 8", "width 8"));
Console.WriteLine(Merge("width 6", "width 8", "width 7"));

string Merge(string b, string o, string t) =>
    o == t ? o : o == b ? t : t == b ? o : "conflict";`, why: "Only we changed it, then both made the same change, then both changed it in different ways.", concepts: ["three-way-merge"] }
      ],
      fill: [
        { id: "f1", q: "Take the side that changed. If both changed, and not in the same way, say so.", src: C`Console.WriteLine(Merge("Foxes 24", "Foxes 24", "Foxes 25"));
Console.WriteLine(Merge("Bears 18", "Bears 19", "Bears 18"));

string Merge(string b, string o, string t)
{
    if (o == t) return o;
    if (o == b) return @@;
    if (t == b) return @@;
    return "conflict";
}`, answer: ["t", "o"], out: "Foxes 25\nBears 19", why: "If ours equals the base, we did nothing, so their version is the news, and the other way round.", concepts: ["three-way-merge"] },
        { id: "f2", q: "A conflict to settle. The base prints {team,-6} {points}. Ours prints {team,-8} {points}. Theirs prints {team,-6} {points} points. Fill the gap with the text that keeps both changes.", src: C`string team = "Foxes";
int points = 24;
Console.WriteLine($"@@");`, answer: "{team,-8} {points} points", out: "Foxes    24 points", why: "We made the name wider and they added a word. The settled line does both, and stands on neither side.", concepts: ["merge-conflicts"] }
      ]
    },
    flashcards: [
      ["Which three versions does a Git merge compare?", "The merge base (the newest commit both sides share), ours and theirs."],
      ["When does Git report a conflict?", "When both sides changed the same place, or lines that touch, in different ways since the merge base."],
      ["In git merge, which side is \"ours\"?", "The branch you are on. \"Theirs\" is the branch you named."],
      ["What is a fast-forward merge?", "Your branch had no commits of its own, so Git just moves its name along. No merge commit."],
      ["How do you tell Git that a conflict in a file is settled?", "git add the file, once its markers are gone and it builds. Then commit."],
      ["How do you get out of a merge you do not want to finish?", "git merge --abort: everything is as it was before the merge."],
      ["What does merge.conflictStyle zdiff3 add to a conflict?", "The base's version, between the two sides, so you can see what each side changed."],
      ["A merge had no conflicts. What do you still not know?", "Whether it builds and is right. Git fits text together; two good changes can still break each other."],
      ["After a merge, the build says it met a merge conflict marker. What was missed?", "A marker line is still in the C# file. Settle that conflict and delete its marker lines."]
    ],
    quiz: [
      { q: "The base says `{team,-6} {points}`. Ours says `{team,-8} {points}`, theirs says `{team,-6} {points} pts`. What should the settled line be?", opts: ["`{team,-8} {points}`", "`{team,-6} {points} pts`", "`{team,-8} {points} pts`", "`{team,-6} {points}`"], ans: 2, why: "We changed the width and they added a word; only this line holds both changes." },
      { q: "Ben deletes a line that you did not touch. You edit another part of the file. What happens to the line in the merge?", opts: ["it comes back, since your copy has it", "it goes, since only Ben changed it", "Git reports a modify/delete conflict", "it stays, marked as a comment"], ans: 1, why: "Your line equals the base, so you did nothing to it and Ben's change is taken." },
      { q: "A merge finished with no conflict, and `main` no longer builds. What is the most likely reason?", opts: ["Git damaged a file while it joined them", "the two sides changed one line each time", "someone forgot `git add` before the commit", "one side renamed what the other side now calls"], ans: 3, why: "The two changes are in different places, so the text fits, but the meaning does not." },
      { q: "In the middle of a conflict you type `git add .` and `git commit`. What do you risk?", opts: ["files with markers still in them are committed", "Git refuses, and undoes the whole merge", "their side is dropped from every file", "the branch you merged is deleted"], ans: 0, why: "Adding a file is how you say it is settled, and Git believes you." },
      { q: "`git merge faq` prints *Fast-forward*. What did it do?", opts: ["made a merge commit with two parents", "copied the commits of `faq` onto `main`", "moved `main` to the commit `faq` points at", "skipped the commits that would conflict"], ans: 2, why: "The branch had no commits of its own since faq began, so moving the name is enough." }
    ]
  });

  K.add({ cards: {
    "d6a-threeway": { title: "Which line wins?", lesson: "D6.2", concepts: ["three-way-merge"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["24", "25", "27"], ["6", "8", "9"], ["10", "12", "15"]]), b = p[0], x = p[1], y = p[2];
        var q = pick(r, [
          ["One line of a file. Base: " + b + ". Ours: " + b + ". Theirs: " + x + ". What is in the merged file?", x, ["^" + x + "$"]],
          ["One line of a file. Base: " + b + ". Ours: " + y + ". Theirs: " + b + ". What is in the merged file?", y, ["^" + y + "$"]],
          ["One line of a file. Base: " + b + ". Ours: " + x + ". Theirs: " + y + ". What does Git do? (One word.)", "conflict", ["^(a |report a |it's a )?conflicts?$"]],
          ["main has no new commits since the branch faq began. What kind of merge is git merge faq?", "fast-forward", ["^(a )?fast[- ]forward( merge)?$"]],
          ["You are on main and type git merge words. Which branch is \"theirs\"?", "words", ["^words$"]]
        ]);
        return { prompt: q[0], label: short(q[0].indexOf("One line") === 0 ? "One line, three versions" : q[0].indexOf("theirs") > 0 ? "Ours and theirs" : "The kind of merge"), params: [b, x, y], answer: q[1], accept: q[2], ci: true, hint: "If one side equals the base, the other side is the news. If the branch you are on has nothing new, the name just moves along." };
      } },
    "d6a-conflict": { title: "Settle a conflict", lesson: "D6.2", concepts: ["merge-conflicts"], kind: "command",
      vary: function (r) {
        var f = pick(r, ["Program.cs", "Joker.cs", "README.md"]), fe = f.replace(".", "\\."), b = pick(r, ["words", "bonus", "faq"]);
        var q = pick(r, [
          ["You merged " + b + " and it conflicts. Put everything back as it was before the merge. Type the command.", "git merge --abort", ["^git merge --abort$"]],
          ["You have settled " + f + " by hand. Type the command that tells Git so.", "git add " + f, ["^git add (\\./)?" + fe + "$"]],
          ["Type the command that lists conflict markers left in your files.", "git diff --check", ["^git diff --check$"]],
          ["Bring " + b + " into the branch you are on, with a merge commit even if a fast-forward would do. Type the command.", "git merge --no-ff " + b, ["^git merge --no-ff( --no-edit)? " + b + "$"]],
          ["In a stopped merge, take their whole version of " + f + ". Type the command.", "git restore --theirs " + f, ["^git (restore|checkout) --theirs (-- )?" + fe + "$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(f).join("a file").split(b).join("a branch")), params: [f, b], answer: q[1], accept: q[2], hint: "merge --abort · add means settled · diff --check · --no-ff · restore --ours or --theirs." };
      } }
  } });

  /* ================================================================
     D6.3 Rebase, and tidy commits
     ================================================================ */
  K.add({ concepts: {
    "rebase": { name: "Rebase", lesson: "D6.3", about: "your commits made again on a new base, new ids, --continue and --abort, when never to" },
    "tidy-commits": { name: "Tidy commits", lesson: "D6.3", about: "amend, fixup and autosquash, rebase -i, a push that replaces: --force-with-lease" }
  } });

  lesson("D6.3", {
    notes: [
      page("The problem it solves"),
      "Aya's branch teaches Quiz night to add up a team's rounds. It works. Tomorrow Ben reads it, and this is what he will see:",
      txt("git log --oneline main..", "d74b8e5 readme\n8170b22 oops\n7627675 wip\nfdd2247 Add up a team's rounds"),
      { ul: [
        "*wip*, *oops*, *readme*: true at the time, and no use to anyone else.",
        "Worse, the program in `fdd2247` is wrong and `8170b22` mends it. Ben would find a bug that is already gone. In a year, `git blame` will answer *oops*.",
        "And `main` has moved on since she began. She wants her work to start from **today's** `main`.",
        "**Rebase** does both: it makes your commits again, somewhere else, or tidier. It is also the one everyday command that can harm other people's work, so the rule about **when** comes with it."
      ] },
      page("Core idea"),
      txt("before: two commits each", "* 651e5a1 (main) Say how teams are ordered\n* 31f7516 Leave room for longer names\n| * 3daca52 (HEAD -> rounds) Use the rounds for the Owls\n| * 2d01e87 Add up a team's rounds\n|/  \n*   0cafb6a Merge branch 'joker'"),
      txt("on rounds: git rebase main", "Successfully rebased and updated refs/heads/rounds.\n\n* 4d8f1c2 (HEAD -> rounds) Use the rounds for the Owls\n* 6d49b50 Add up a team's rounds\n* 651e5a1 (main) Say how teams are ordered\n* 31f7516 Leave room for longer names\n*   0cafb6a Merge branch 'joker'"),
      hist(580, 215, {
        "0cafb6a": [45, 60, [], "muted"], "31f7516": [150, 60, ["0cafb6a"], "good"], "651e5a1": [255, 60, ["31f7516"], "good"],
        "6d49b50": [385, 60, ["651e5a1"], "accent2"], "4d8f1c2": [500, 60, ["6d49b50"], "accent2"],
        "2d01e87": [150, 150, ["0cafb6a"], "muted"], "3daca52": [255, 150, ["2d01e87"], "muted"]
      }, [["main", 255, 15, "651e5a1", "good"], ["rounds", 500, 15, "4d8f1c2", "accent2"]],
      [["the old two: still stored, no longer named", 205, 195], ["the same changes, new commits", 442, 105]],
      "Rebase copies. The two new commits hold the same changes, on top of main; the name rounds moves to the copy."),
      { ul: [
        "Git takes each of your commits, works out what it **changed**, and makes that change again on top of `main`, one by one.",
        "The result has **new ids**. It must: a commit's id is made from its parent's too (D6.1), and the parent is another one now.",
        "Now `main` can be brought up to `rounds` with a **fast-forward** (D6.2). The history is one line, as if Aya had started this morning."
      ] },
      { h: "Why the ids change: a toy" },
      run("d6c-ids", "An id made from the message and the parent's id", C`string[] mine = ["Add up a team's rounds", "Use the rounds for the Owls"];

Console.WriteLine("on the old main: " + Replay(mine, 4821));
Console.WriteLine("on the new main: " + Replay(mine, 7093));

string Replay(string[] messages, int parent)
{
    List<int> ids = [];
    foreach (string message in messages)
    {
        parent = Id(message, parent);       // each one becomes the next one's parent
        ids.Add(parent);
    }
    return string.Join(" -> ", ids);
}

int Id(string message, int parent)
{
    int id = parent;
    foreach (char c in message) id = (id * 31 + c) % 10000;
    return id;
}`),
      "The messages are the same, and so is their order. Only the starting point differs, and every id after it.",
      page("Rules"),
      call("key", "The one rule", [
        "**Rebase only commits that nobody else has built on.** On your own branch, before review: as often as you like. On `main`, or on a branch two people work on: never."
      ]),
      { ul: [
        "The reason is not manners. Your rebase makes **new** commits. Ben still has the old ones, and his work sits on them. Pitfalls shows what that looks like.",
        "Start with nothing uncommitted. Git refuses otherwise."
      ] },
      { h: "A conflict on the way" },
      "Rebase makes your commits one at a time, so it may stop at any of them.",
      txt("git rebase main", "CONFLICT (content): Merge conflict in Program.cs\nerror: could not apply 5d5d4f3... Say what the number is\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: \"git add/rm <conflicted_files>\", then run \"git rebase --continue\".\nhint: You can instead skip this commit: run \"git rebase --skip\".\nhint: To abort and get back to the state before \"git rebase\", run \"git rebase --abort\"."),
      { ol: [
        "Settle the file as in D6.2: both changes, no markers. Build.",
        "`git add Program.cs`",
        "`git rebase --continue`, and **not** `git commit`. Git goes on with the next commit."
      ] },
      txt("in a rebase, ours and theirs change places", "<<<<<<< HEAD\n    Console.WriteLine($\"{team,-8} {points}\");\n||||||| parent of 5d5d4f3 (Say what the number is)\n    Console.WriteLine($\"{team,-6} {points}\");\n=======\n    Console.WriteLine($\"{team,-6} {points} points\");\n>>>>>>> 5d5d4f3 (Say what the number is)"),
      { ul: [
        "Git stands on `main` and brings **your** commit to it. So the upper part, *ours*, is `main`, and *theirs* is your own work. Read the label after `>>>>>>>`: it names your commit.",
        "`git rebase --abort` puts the branch back exactly as it was, at any point."
      ] },
      page("Variations"),
      { h: "The last commit: amend" },
      sh("a forgotten file, or a better message", "git add Rounds.cs\ngit commit --amend --no-edit            # put it into the last commit\ngit commit --amend -m \"Use the rounds for the Owls\""),
      "This also makes a new commit in the old one's place. The one rule holds here too.",
      { h: "An older commit: fixup" },
      txt("the bug is in fdd2247; the mend belongs in it, not after it", "$ git add Rounds.cs\n$ git commit --fixup fdd2247\n[rounds 2bf8fae] fixup! Add up a team's rounds\n\n$ git rebase --autosquash main\nSuccessfully rebased and updated refs/heads/rounds.\n\n$ git log --oneline main..\n4dcadb4 wip\n3230f75 Add up a team's rounds"),
      "`--fixup` writes a commit that says where it belongs. `--autosquash` puts it there. (Before Git 2.44 this needs `-i` as well: `git rebase -i --autosquash main`.)",
      { h: "Everything: rebase -i" },
      "`git rebase -i main` opens a list of your commits, **oldest first**, and waits. It is a plan: edit it, save it, close it.",
      txt("Git's plan, and Aya's", "pick fdd2247 # Add up a team's rounds\npick 7627675 # wip\npick 8170b22 # oops\npick d74b8e5 # readme\n\npick fdd2247 # Add up a team's rounds\nfixup 8170b22 # oops\nreword 7627675 # wip\nreword d74b8e5 # readme"),
      { table: { head: ["Word", "What happens to the commit"], rows: [
        ["`pick`", "kept as it is"],
        ["`reword`", "kept; Git stops and asks for a better message"],
        ["`fixup`", "melted into the one **above**; its message is dropped"],
        ["`squash`", "melted into the one above; you join the two messages"],
        ["`edit`", "Git stops there, so you can change it or split it"],
        ["`drop`, or no line at all", "**gone**"]
      ] } },
      txt("the same work, and a story Ben can read", "$ git log --oneline main..\n61516f2 Say how many rounds a quiz has\n0fd7375 Use the rounds for the Owls\nb7ece18 Add up a team's rounds\n\n$ git diff ORIG_HEAD --stat\n(nothing: not one character of the files is different)"),
      { ul: [
        "Moving a line moves the commit. `oops` went up, next to the commit it mends.",
        "`ORIG_HEAD` is where your branch was before the rebase. An empty `git diff ORIG_HEAD` proves that you tidied the story and not the code. (After a rebase onto a **newer** `main`, that diff shows main's changes, of course.)",
        "Older versions of Git leave out the `#`. Git opens your editor for this: in the nano editor save with Ctrl+O and leave with Ctrl+X, in vim type `:wq`. Rider needs neither."
      ] },
      { h: "Does every step build?" },
      sh("run a command after each commit; stop at the first that fails", "git rebase -x \"dotnet build\" main"),
      { h: "Your pull, without a merge" },
      "`git pull --rebase` fetches, then puts **your** unpushed commits after everybody else's. That is safe by the rule: nobody has them yet. It saves the history a merge commit for every pull.",
      { h: "Only some commits" },
      { ul: [
        "`git cherry-pick 80a9ce4` copies **one** commit onto the branch you are on: a mend made on a branch that `main` needs today.",
        "`git rebase --onto main rounds sums` takes what `sums` has beyond `rounds`, and puts just that on `main`: for a branch that was started from the wrong place."
      ] },
      { h: "In Rider" },
      { ul: [
        "**Git → Rebase…** for the plain one. In the **Log**, right-click your oldest untidy commit → **Interactively Rebase from Here…**: the plan, with buttons, and drag to reorder.",
        "In the Commit window, **Amend**. In the Log's menu, **Fixup** and **Squash Into** write the marked commits for you."
      ] },
      page("Under the hood"),
      { ul: [
        "The old commits are still in the repository; only the name moved. D6.4 brings them back.",
        "For each commit Git makes a three-way merge (D6.2). The base is that commit's **parent**. That is why the middle part above said *parent of 5d5d4f3*.",
        "While this runs, HEAD is detached (D6.1). The branch's name moves once, at the end, when everything has worked. So a rebase that stops has changed nothing you cannot leave.",
        "A commit keeps two people and two dates: the **author** wrote the change, the **committer** made this commit. A rebase keeps the first and renews the second."
      ] },
      txt("git log -1 --format='%h%n author %an %ad%n commit %cn %cd'", "4d8f1c2\n author Aya Sato Tue Mar 10 18:10:00 2026 +0000\n commit Aya Sato Tue Mar 10 19:00:00 2026 +0000"),
      page("Pitfalls"),
      { h: "Rebased, although Ben had it" },
      "Aya had pushed `rounds`, and Ben had put a commit of his own on it. She rebases, and pushes over the old branch. Ben pulls:",
      txt("every one of Aya's commits, twice", "*   6f87c64 (HEAD -> rounds) Merge remote-tracking branch 'refs/remotes/origin/rounds' into rounds\n|\\  \n| * 9e51b8e (origin/rounds) Use the rounds for the Owls\n| * d753b6f Add up a team's rounds\n| * 651e5a1 (origin/main, origin/HEAD, main) Say how teams are ordered\n| * 31f7516 Leave room for longer names\n* | 84166cd Write down the round names\n* | 3daca52 Use the rounds for the Owls\n* | 2d01e87 Add up a team's rounds\n|/  \n*   0cafb6a Merge branch 'joker'"),
      { ul: [
        "To Git, `3daca52` and `9e51b8e` are simply two commits. If Aya had also changed them, Ben would now have conflicts with a past that no longer exists.",
        "**His way out:** back to before the merge, then `git rebase origin/rounds`. Git sees which changes are there already (`skipped previously applied commit 3daca52`) and moves only his own.",
        "**The real cure:** she tells him first, or merges `main` into `rounds` and does not rebase at all."
      ] },
      { h: "The push after a rebase" },
      txt("GitHub has the old commits, you have the new ones", " ! [rejected]        rounds -> rounds (non-fast-forward)\nerror: failed to push some refs to 'github.com:aya/quiz-night.git'\nhint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use 'git pull' before pushing again."),
      { ul: [
        "**Do not follow this hint** after a rebase. A pull would bring the old commits back, beside the new ones.",
        "On your **own** branch, replace it: `git push --force-with-lease`.",
        "Never plain `--force`. It replaces whatever is there, also a commit Ben pushed a minute ago. *With lease* means: only if the branch is still as I last saw it."
      ] },
      txt("Ben had pushed; the lease saved his commit", " ! [rejected]        rounds -> rounds (stale info)"),
      "But *as I last saw it* means your last **fetch**, and Rider can fetch by itself. `git push --force-with-lease --force-if-includes` is stricter: it also refuses if what you fetched was never part of your branch.",
      { h: "git commit in the middle of a rebase" },
      "Out of habit you type `git commit`, not `git rebase --continue`. That is allowed, but you are not finished. `git status` says *interactive rebase in progress* and what is left. Then `--continue`.",
      { h: "The same conflict, commit after commit" },
      { ul: [
        "Five commits that all change one line can stop five times. Either join them first (`rebase -i`, against where you started), or give up and **merge**: one conflict, once.",
        "`git config --global rerere.enabled true` makes Git remember how you settled a conflict and do the same when it meets it again."
      ] },
      page("Choosing"),
      { table: { head: ["", "Merge", "Rebase"], rows: [
        ["the history says", "what happened, forks and all", "a clean story, in one line"],
        ["the old commits", "stay as they are", "are replaced by copies"],
        ["conflicts", "all at once", "one commit at a time"],
        ["on a branch others use", "**yes**", "**never**"],
        ["on your own, before review", "fine", "fine, and tidier"]
      ] } },
      { ul: [
        "Teams choose one and write it down. A usual choice: **rebase your own branch, merge into main**.",
        "If you are not sure, merge. Nobody ever lost work through a merge commit too many."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** D6.1 ids and parents; D6.2 conflicts, ours and theirs.",
        "**Next:** D6.4 undoes a rebase that went wrong. D6.5's *Squash and merge* button is `fixup` for a whole branch."
      ] },
      page("Good practice"),
      { ul: [
        "One commit, one idea, and the program builds at each. Test: can you say it in one line without *and*?",
        "Commit as untidily as you like while you work. Tidy **once**, just before you ask for a review.",
        "A message's first line completes *this commit will…*: *Add up a team's rounds*. Keep it to about 50 characters. Then an empty line, and **why**, if the change does not say so itself.",
        "Once somebody has reviewed your commits, add new ones. They want to read only what is new."
      ] },
      page("Practise"),
      { ul: [
        "**Move it.** In a practice repository: two commits on a branch, one on `main`, then `git rebase main`. Draw the graph before and after, ids included.",
        "**Tidy it.** Make four commits as untidy as Aya's. With `git rebase -i main`, turn them into two. Prove with `git diff ORIG_HEAD` that no file changed.",
        "**Stop it.** Make the rebase conflict, look at `git status`, and `--abort`. Is everything as before?"
      ] },
      page("Quick reference"),
      sh("yours alone: tidy freely", "git commit --amend --no-edit          # add to the last commit\ngit commit --fixup id                 # belongs in an older one\ngit rebase --autosquash main          # put the fixups in place\ngit rebase -i main                    # the whole plan by hand\ngit rebase main                       # start from today's main\ngit add file && git rebase --continue # after a conflict\ngit rebase --abort                    # as if nothing had happened\ngit push --force-with-lease           # replace your own pushed branch\ngit cherry-pick id                    # copy one commit here"),
      { ul: [
        "Rebase makes copies with new ids. The old ones lose their name.",
        "Only commits nobody else has built on.",
        "In a rebase, *ours* is the branch you move onto."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["could not apply 5d5d4f3", "a conflict in that commit: settle, add, `--continue`"],
        ["interactive rebase in progress", "you are in the middle of one"],
        ["non-fast-forward, after a rebase", "`--force-with-lease`, if the branch is yours alone"],
        ["stale info", "somebody pushed since you last fetched: look first"],
        ["skipped previously applied commit", "that change is there already"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`List<string> plan = ["pick Add rounds", "fixup oops", "pick Use rounds", "drop try it in red", "fixup typo"];
List<string> history = [];

foreach (string line in plan)
{
    string word = line.Split(' ')[0];
    if (word == "pick") history.Add(line.Substring(5));
    if (word == "fixup") history[^1] += "*";        // melted into the one above
}
Console.WriteLine(string.Join(", ", history));`, why: "Two picks make two commits. Each fixup goes into the last commit that was kept, and drop leaves nothing.", concepts: ["tidy-commits"] },
        { id: "p2", src: C`string onto = "main";
List<string> branch = ["C", "D"];
List<string> old = new(branch);

for (int i = 0; i < branch.Count; i++)
{
    branch[i] = branch[i] + "'";        // the same change, a new commit
    Console.WriteLine($"{branch[i]} has the parent {(i == 0 ? onto : branch[i - 1])}");
}
Console.WriteLine(string.Join(" ", old));`, why: "The first copy sits on main and the second on the first copy. The old commits still exist, unchanged.", concepts: ["rebase"] }
      ]
    },
    flashcards: [
      ["What does git rebase main do to your branch?", "Makes each of your commits again on top of main, with new ids, and moves the branch's name to the copies."],
      ["When must you not rebase commits?", "When somebody else has built on them. Their work sits on the old commits, which your rebase replaces."],
      ["You settled a conflict in a rebase. What do you type next?", "git add the file, then git rebase --continue. Not git commit."],
      ["In a rebase, which side of a conflict is \"ours\"?", "The branch you are moving onto, such as main. Your own commit is \"theirs\"."],
      ["What does fixup do in git rebase -i?", "Melts the commit into the one above it and drops its message."],
      ["How do you add a forgotten file to the last commit?", "git add it, then git commit --amend --no-edit. If it is not pushed yet, or the branch is yours alone."],
      ["Why --force-with-lease and not --force?", "It replaces the remote branch only if that is still as you last saw it, so a colleague's new commit survives."],
      ["What does git commit --fixup id prepare?", "A commit marked as belonging to an older one. git rebase --autosquash then puts it there."],
      ["What does git cherry-pick do?", "Copies one commit's change onto the branch you are on, as a new commit."]
    ],
    quiz: [
      { q: "After `git rebase main`, `git push` is rejected as *non-fast-forward*. Only you use this branch. What now?", opts: ["`git pull`, as the hint says, then push", "`git push --force-with-lease`", "delete the repository and clone again", "`git rebase main` once more"], ans: 1, why: "The remote still has the old commits; a pull would bring them back beside the copies." },
      { q: "Which of these is safe to rebase?", opts: ["`main`, on a day when nobody is working", "a shared branch, if you push it quickly", "your branch, which nobody else has built on", "any branch that has no conflicts"], ans: 2, why: "Copies are harmless as long as no one's work stands on the originals." },
      { q: "In `git rebase -i`, you change `pick 8170b22 oops` to `fixup` and leave it where it is, third of four. Where does its change go?", opts: ["into the second commit, just above it", "into the first commit of the list", "into the fourth commit, just below it", "nowhere, as fixup removes the change"], ans: 0, why: "It melts into the line above, so move the line first if it mends another commit." },
      { q: "Why does a rebased commit get a new id, though its change is the same?", opts: ["Git numbers the commits of a branch again", "the message always has a mark added", "the files in it are stored again", "its parent is part of what the id is made from"], ans: 3, why: "The id is a hash of the whole commit, and the parent's id is written in it." },
      { q: "You want `main`'s newest commits in a branch that Ben also commits to. Use…", opts: ["`git rebase main`, then a forced push", "`git merge main`, then an ordinary push", "`git cherry-pick main`, once a day", "`git commit --amend` with main's files"], ans: 1, why: "A merge adds a commit and replaces none, so Ben's work still stands on something real." }
    ]
  });

  K.add({ cards: {
    "d6a-rebase": { title: "Move your work", lesson: "D6.3", concepts: ["rebase"], kind: "command",
      vary: function (r) {
        var b = pick(r, ["rounds", "words", "faster-search"]), id = pick(r, ["80a9ce4", "7627675", "c7e56c1"]);
        var q = pick(r, [
          ["You are on " + b + ". Make its commits again on top of main. Type the command.", "git rebase main", ["^git rebase main$"]],
          ["A rebase stopped at a conflict; you settled it and added the file. Type the next command.", "git rebase --continue", ["^git rebase --continue$"]],
          ["Leave a rebase in the middle, with the branch as it was before. Type the command.", "git rebase --abort", ["^git rebase --abort$"]],
          ["Copy only the commit " + id + " onto the branch you are on. Type the command.", "git cherry-pick " + id, ["^git cherry-pick " + id + "$"]],
          ["Fetch, and put your unpushed commits after everybody else's, with no merge commit. Type the one command.", "git pull --rebase", ["^git pull (--rebase|-r)( origin main)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(b).join("a branch").split(id).join("one id")), params: [b, id], answer: q[1], accept: q[2], hint: "rebase main · --continue · --abort · cherry-pick id · pull --rebase." };
      } },
    "d6a-tidy": { title: "Tidy before review", lesson: "D6.3", concepts: ["tidy-commits"], kind: "command",
      vary: function (r) {
        var id = pick(r, ["fdd2247", "3230f75", "b7ece18"]);
        var q = pick(r, [
          ["You staged a forgotten file. Put it into the last commit and keep its message. Type the command.", "git commit --amend --no-edit", ["^git commit --amend --no-edit$", "^git commit --no-edit --amend$"]],
          ["You staged a mend for the older commit " + id + ". Commit it, marked as belonging there. Type the command.", "git commit --fixup " + id, ["^git commit --fixup[ =]" + id + "$"]],
          ["Open the plan of all your commits since main, to reorder, join and rename them. Type the command.", "git rebase -i main", ["^git rebase (-i|--interactive) main$"]],
          ["In the plan of an interactive rebase: which word melts a commit into the one above and drops its message?", "fixup", ["^(f|fixup)$"]],
          ["You rebased your own branch, which was pushed already. Replace it on the remote, but not if somebody else has pushed. Type the command.", "git push --force-with-lease", ["^git push --force-with-lease( --force-if-includes)?( origin( [\\w-]+)?)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(id).join("one id")), params: [id], answer: q[1], accept: q[2], hint: "commit --amend · commit --fixup id · rebase -i · pick, reword, fixup, squash, drop · a push with a lease." };
      } }
  } });

  /* ================================================================
     D6.4 Undoing, rescuing and finding the bad commit
     ================================================================ */
  K.add({ concepts: {
    "git-undo": { name: "Taking a change back", lesson: "D6.4", about: "restore, reset, revert and stash: files, the staging area, a commit, a pushed commit" },
    "git-rescue": { name: "Rescuing lost work", lesson: "D6.4", about: "the reflog, HEAD@{1}, ORIG_HEAD, a deleted branch, what cannot come back" },
    "git-bisect": { name: "Finding the bad commit", lesson: "D6.4", about: "bisect by hand and bisect run, exit codes, a check that stays outside" }
  } });

  lesson("D6.4", {
    notes: [
      page("The problem it solves"),
      "Quiz night, on a Friday:",
      txt("dotnet run: the Owls had 7, 6 and 8. That is 21", "Quiz night\nFoxes    15 points\nHares    15 points\nOwls     14 points\nBears    13 points"),
      { ul: [
        "It was right last week. Since then there are seven commits by two people, and none of them says *break the scores*.",
        "Three questions: **which** commit did it, how do you take back **that one** and keep the rest, and what if you undo too much?",
        "Undoing scares people more than anything else in Git. Mostly because five commands sound alike. Ask first **where** the change is, and each has its place.",
        "And there is a safety net under nearly all of it: what was once **committed** is very hard to lose."
      ] },
      page("Core idea"),
      { fig: { w: 570, h: 150, items: [
        { node: "W", at: [80, 75], t: "your files", shape: "box", w: 110, h: 44, c: "accent3" },
        { node: "S", at: [285, 75], t: "staging area", shape: "box", w: 120, h: 44, c: "accent2" },
        { node: "C", at: [490, 75], t: "commits", shape: "box", w: 110, h: 44, c: "good" },
        { edge: ["W", "S"], dir: true, bend: 34, label: "git add" }, { edge: ["S", "C"], dir: true, bend: 34, label: "git commit" },
        { edge: ["S", "W"], dir: true, bend: 34, label: "git restore", c: "accent" }, { edge: ["C", "S"], dir: true, bend: 34, label: "git restore --staged", c: "accent" }
      ], cap: "A change goes to the right, one step at a time. To undo, find out how far it has come and take it back from there." } },
      { table: { head: ["The change is", "You want", "Command", "Can it lose work?"], rows: [
        ["in a file, not staged", "it gone", "`git restore Program.cs`", "**yes**, for good"],
        ["staged", "it not staged, but still in the file", "`git restore --staged Program.cs`", "no"],
        ["in your last commit, not pushed", "to do the commit again", "`git reset --soft HEAD~1`", "no"],
        ["in a commit that others have", "it undone", "`git revert <id>`", "no"],
        ["in a commit that no branch has any more", "it back", "`git reflog`, then a branch", "no: this is the rescue"]
      ] } },
      { ul: [
        "`git status` says where a change is, and also names the command that takes it one step back. Read it before you undo.",
        "Only the first row destroys anything. Those lines were never given to Git, so Git cannot give them back."
      ] },
      page("Rules"),
      { h: "revert: undo in public" },
      "Ben finds the bad commit (Variations shows how). It is `2f68765`, seven days old, and everybody has it. So he does not remove it. He adds its opposite:",
      txt("git revert 2f68765", "$ git revert --no-edit 2f68765\n[main 97a6fcb] Revert \"Describe Rounds.Total\"\n 1 file changed, 1 insertion(+), 2 deletions(-)\n\n$ git log --oneline -3\n97a6fcb Revert \"Describe Rounds.Total\"\nbf44ce2 Say how long a round is\n6c8405a Print a heading\n\n$ dotnet run\nQuiz night\nFoxes    24 points\nOwls     21 points\nHares    19 points\nBears    18 points"),
      { ul: [
        "`revert` makes a **new** commit that changes everything back. The old one stays, and so does everything after it.",
        "Nobody's history is replaced, so it is always safe on a shared branch. An ordinary `git push` sends it.",
        "Without `--no-edit` Git opens the message. Use that: write **why** it had to go.",
        "It can conflict, when later commits changed the same lines. Then: settle, add, `git revert --continue`, or `--abort`."
      ] },
      { h: "reset: move your branch back" },
      "`git reset` does something else. It moves the **name** of your branch to an older commit. The three forms differ in what they do with the changes that came after.",
      { table: { head: ["`git reset … HEAD~1`", "The commit", "Its changes are then"], rows: [
        ["`--soft`", "off the branch", "still **staged**: one `git commit` away"],
        ["`--mixed` (or nothing)", "off the branch", "in your files, not staged"],
        ["`--hard`", "off the branch", "**gone from your files**, with every other change to a file Git knows"]
      ] } },
      { ul: [
        "Reset takes commits off a branch, so D6.3's rule holds: only commits that nobody else has.",
        "`--soft` is the friendly one: you committed too early, or in three pieces, and want to make the commit again.",
        "Before `--hard`, look at `git status`. What it lists as staged or modified is what you will never see again. *Untracked* files stay where they are."
      ] },
      page("Variations"),
      { h: "The rescue: reflog" },
      "You deleted the wrong branch. Or a rebase went wrong, or a `reset --hard`. The commits are there. Only the name is missing, and Git writes down every place HEAD has been:",
      txt("a deleted branch, brought back", "$ git branch -D heading\nDeleted branch heading (was dd87412).\n\n$ git reflog -4\nbf44ce2 HEAD@{0}: checkout: moving from heading to main\ndd87412 HEAD@{1}: commit: Ask teams to bring a pen\nbf44ce2 HEAD@{2}: checkout: moving from main to heading\nbf44ce2 HEAD@{3}: reset: moving to HEAD~1\n\n$ git branch heading dd87412\n$ git log --oneline -1 heading\ndd87412 Ask teams to bring a pen"),
      { ul: [
        "Read it from the top: the newest is first, and each line says what you did. Find the last moment when all was well, and give that id a name.",
        "`git branch rescued <id>` is always a safe first move. It changes nothing, and then you can look in peace.",
        "`HEAD@{1}` means *where I was one step ago*. In PowerShell put it in quotes: `'HEAD@{1}'`.",
        "After a merge, a rebase or a reset, `git reset --hard ORIG_HEAD` takes the branch back to just before it. (If you have not started another since.)"
      ] },
      { h: "Put it aside for ten minutes: stash" },
      txt("Ben needs a mend on main, and your files are half done", "$ git stash -u -m \"April heading\"\nSaved working directory and index state On main: April heading\n\n$ git stash list\nstash@{0}: On main: April heading\n\n… switch, mend, commit, switch back …\n\n$ git stash pop"),
      { ul: [
        "`-u` takes new files along too. Without it they stay where they are.",
        "`pop` can conflict. Then the stash is **kept**, and you settle the files as in D6.2.",
        "It is for minutes, not for weeks. For anything longer make a branch and a commit called *wip*: that has a name, and it can be pushed."
      ] },
      { h: "One file, as it was" },
      sh("bring an old version into your files, then look at it and commit it", "git restore --source=94e5c09 README.md"),
      { h: "Which commit broke it? bisect" },
      "Seven suspects. Trying each would do, but you know something: it was good, then bad, and it stayed bad. So try the **middle** one and drop half.",
      txt("the bad end first, then one that was good", "$ git bisect start HEAD 02b73b7\nBisecting: 3 revisions left to test after this (roughly 2 steps)\n[657daea5de2254cded2f92f1c6c50310f285bac4] Add the Hares\n\n(run the program: 21, right)\n$ git bisect good\nBisecting: 1 revision left to test after this (roughly 1 step)\n[b5dc0c8dff38fb675aabab09641329f91b11a969] Add the phone rule\n\n(run it: 14, wrong)\n$ git bisect bad\nBisecting: 0 revisions left to test after this (roughly 0 steps)\n[2f6876571310f23c23865b7286c39897854a73c9] Describe Rounds.Total\n\n(run it: 14, wrong)\n$ git bisect bad\n2f6876571310f23c23865b7286c39897854a73c9 is the first bad commit"),
      { ul: [
        "Three tries for seven commits. A thousand commits need about ten.",
        "Git checks out each one for you: HEAD is detached while it works. **`git bisect reset`** brings you home. Do not forget it.",
        "One commit will not build, or cannot be judged? `git bisect skip`."
      ] },
      txt("git show 2f68765 (the change): a comment, and one thing more", "+    /// <summary>The points of every round, added up.</summary>\n     public static int Total(List<int> rounds)\n     {\n         int total = 0;\n-        foreach (int points in rounds) total += points;\n+        for (int i = 1; i < rounds.Count; i++) total += rounds[i];"),
      "The message says *Describe*. Nobody would have looked there. The loop starts at 1, so the first round is never counted.",
      { h: "Let the machine try" },
      "`git bisect run` does the whole search, if a command can say *good* or *bad*. A program says so with its **exit code**: 0 is good, 1 is bad.",
      cs("../check/Program.cs: a tiny project beside the repository, not in it", C`int total = Rounds.Total([7, 6, 8]);
Console.WriteLine($"expected 21, got {total}");
return total == 21 ? 0 : 1;        // the exit code`),
      { code: { lang: "xml", cap: "../check/check.csproj: it compiles the repository's own file", src: "<Project Sdk=\"Microsoft.NET.Sdk\">\n  <PropertyGroup>\n    <OutputType>Exe</OutputType>\n    <TargetFramework>net10.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n  <ItemGroup>\n    <Compile Include=\"../quiz-night/Rounds.cs\" />\n  </ItemGroup>\n</Project>" } },
      txt("three builds, no typing", "$ git bisect start HEAD 02b73b7\n$ git bisect run dotnet run --project ../check\nrunning 'dotnet' 'run' '--project' '../check'\nexpected 21, got 21\nBisecting: 1 revision left to test after this (roughly 1 step)\n[b5dc0c8dff38fb675aabab09641329f91b11a969] Add the phone rule\nrunning 'dotnet' 'run' '--project' '../check'\nexpected 21, got 14\nBisecting: 0 revisions left to test after this (roughly 0 steps)\n[2f6876571310f23c23865b7286c39897854a73c9] Describe Rounds.Total\nrunning 'dotnet' 'run' '--project' '../check'\nexpected 21, got 14\n2f6876571310f23c23865b7286c39897854a73c9 is the first bad commit"),
      { ul: [
        "The check lives **outside** the repository. Git goes back in time, and a check inside would vanish at the commits that did not have it yet.",
        "With a test project (unit 10) the command is `dotnet test --filter` and the one test's name. It must be a test that is already there in the old commits."
      ] },
      { h: "In Rider" },
      { ul: [
        "Click a coloured mark beside a line → **Rollback Lines**. Right-click a file → **Git → Rollback…**: `restore`.",
        "In the **Log**: **Revert Commit**; **Reset Current Branch to Here…**, which asks *Soft, Mixed, Hard or Keep*.",
        "Rider keeps its own diary of your files, without Git: right-click → **Local History → Show History**. It can bring back what no command above can."
      ] },
      page("Under the hood"),
      { h: "The search, in C#" },
      run("d6d-bisect", "Halving a history", C`string[] commits = ["rounds in the README", "the word points", "the Hares", "Describe Rounds.Total",
                    "the phone rule", "a heading", "ten questions"];
int firstBad = 3;                       // what we are looking for
int tries = 0;

int low = 0, high = commits.Length - 1; // the last one is known to be bad
while (low < high)
{
    int middle = (low + high - 1) / 2;
    bool bad = middle >= firstBad;      // here you would build and look
    tries++;
    Console.WriteLine($"try {tries}: {commits[middle]} is {(bad ? "bad" : "good")}");
    if (bad) high = middle;
    else low = middle + 1;
}
Console.WriteLine($"first bad: {commits[low]}");`),
      { ul: [
        "This is binary search, on a list that is *good, good, good, bad, bad…*. It works only because it changes **once**.",
        "A real history has forks. Git chooses the commit that divides what is left most evenly."
      ] },
      { h: "Why the rescue works" },
      { ul: [
        "No command deletes a commit. They move names. Now and then Git cleans up commits that nothing reaches (`git gc`), and the reflog counts as reaching.",
        "By default an entry lasts 90 days, or 30 when its commit is on no branch. So there is time, but not for ever.",
        "The reflog is **yours**. It is in your `.git` folder only; it is never pushed, and a fresh clone starts empty."
      ] },
      page("Pitfalls"),
      { h: "reset --hard on work that was never committed" },
      { ul: [
        "This is the real loss. The reflog lists commits, and there was none.",
        "If you had at least **staged** it, the contents are stored: `git fsck --lost-found` writes them, without their names, to `.git/lost-found/other`. Otherwise Rider's Local History is the last hope.",
        "The cure costs nothing: **commit before anything you are unsure of**. A bad commit can be undone. An uncommitted change cannot."
      ] },
      { h: "reset on a pushed commit" },
      "Your push is refused (*non-fast-forward*). You force it, and D6.3's twin histories begin. A pushed mistake is taken back with `revert`, in public. It is not a disgrace; it is a record.",
      { h: "Reverting a merge" },
      txt("Git does not know which side to go back to", "$ git revert 8214cdd\nerror: commit 8214cdde3938edfea8bae1a8b2cc132b3d53d29e is a merge but no -m option was given.\nfatal: revert failed\n\n$ git revert -m 1 8214cdd\n[main 323e6b4] Revert \"Merge branch 'bonus'\""),
      { ul: [
        "`-m 1` means: back to the **first** parent, the branch you merged into.",
        "Then the trap. Mend `bonus`, merge it again, and its old commits do **not** come back: they are in main's history already, so only the new ones are merged. Even `git merge bonus` with nothing new says `Already up to date.`",
        "**The way out:** revert the revert first (`git revert 323e6b4`), then merge the mended branch."
      ] },
      { h: "One wrong answer to bisect" },
      "Say *bad* at a commit that was good, and Git accuses an innocent one, just as surely:",
      txt("one answer later", "657daea5de2254cded2f92f1c6c50310f285bac4 is the first bad commit\n    Add the Hares"),
      "So look at the commit it names: **can** this change do that? If not, `git bisect reset` and begin again. The same happens with `bisect run` when a commit does not build, since a failed build is not 0 either. A script can end with exit code **125** there, which means *skip this one*. A check that crashes with an exception stops the whole search (its code is not between 0 and 127): catch it, and return 1.",
      { h: "git clean" },
      txt("new files that Git never knew: ask with -n first", "$ git clean -n\nWould remove notes.txt"),
      "`git clean -f` then deletes them, past the recycle bin and past Git. `restore` and `reset --hard` leave such files alone.",
      { h: "A secret in a commit" },
      "Neither revert nor reset takes it back. It is in the history, and in everybody's copy. **Change the password or key first** (B.6). Cleaning the history comes second.",
      page("Choosing"),
      { table: { head: ["What went wrong", "Do"], rows: [
        ["a bad edit, not committed", "`git restore <file>`"],
        ["staged the wrong file", "`git restore --staged <file>`"],
        ["wrong message, forgotten file, not pushed", "`git commit --amend` (D6.3)"],
        ["committed on `main`, meant a new branch", "`git branch idea`, then `git reset --hard HEAD~1`, then `git switch idea`"],
        ["a pushed commit is bad", "`git revert <id>`"],
        ["a branch deleted, a rebase spoilt", "`git reflog`, `git branch rescued <id>`"],
        ["it broke, and nobody knows when", "`git bisect`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.5 `restore` and `revert`; D6.1 names and reach; D6.3 rebase, and which commits are yours to replace.",
        "**Later:** 12.3 teaches binary search itself. D5.9 looks for a bug inside **one** version; bisect looks among many.",
        "**Next:** D6.5: catch it before it is on `main`."
      ] },
      page("Good practice"),
      { ul: [
        "Small commits that build. Bisect then ends at ten lines, not at a thousand, and a revert takes back one thing.",
        "Undo in this order: look (`git status`, `git log --graph`), name (`git branch before`), then act.",
        "When a bug is found by bisect, write the test that would have caught it, in the same commit as the mend.",
        "In the message of a revert, name the reason. Otherwise somebody brings the bug back next month."
      ] },
      page("Practise"),
      { ul: [
        "**Lose it and find it.** On a branch, make two commits. Switch to `main`, delete the branch with `-D`, and bring it back with the reflog. Then do the same after a `git reset --hard HEAD~2`.",
        "**Three resets.** Make a commit; try `--soft`, `--mixed` and `--hard` on it, and after each one look at `git status`. Bring the commit back in between with `git reset --hard ORIG_HEAD`.",
        "**Hunt.** Ask a friend (or yourself, a week ago) to hide a small bug in one of ten commits. Find it with `git bisect`, and count your tries."
      ] },
      page("Quick reference"),
      sh("undo, rescue, find", "git restore file              # throw away an edit (for good)\ngit restore --staged file     # take it out of the next commit\ngit reset --soft HEAD~1       # undo the commit, keep the work staged\ngit revert id                 # undo a pushed commit with a new one\ngit revert -m 1 id            # … a merge\ngit stash -u    git stash pop # aside, and back\ngit reflog                    # where have I been?\ngit branch rescued id         # hold on to it\ngit bisect start HEAD good-id\ngit bisect good | bad | skip | run command | reset"),
      { ul: [
        "Yours alone: reset. Shared: revert.",
        "Committed work can be found again. Uncommitted work cannot.",
        "Exit code 0 is good, 1 is bad, 125 is *cannot say*."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["is a merge but no -m option was given", "say `-m 1`: back to the branch you merged into"],
        ["could not revert", "later commits changed the same lines: a conflict"],
        ["is the first bad commit", "found; now `git bisect reset`"],
        ["(was dd87412)", "the id of the branch you just deleted: keep it"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`List<string> branch = ["A", "B", "C"];
string staged = "", files = "";

string last = branch[^1];
branch.RemoveAt(branch.Count - 1);      // git reset HEAD~1, with one of:
string mode = "--mixed";
if (mode == "--soft") staged = last;
if (mode == "--mixed") files = last;

Console.WriteLine($"branch {string.Join("", branch)}");
Console.WriteLine($"staged '{staged}', in the files only '{files}'");`, why: "All three forms take C off the branch. Mixed leaves its change in your files, not staged; soft would leave it staged; hard would leave neither.", concepts: ["git-undo"] },
        { id: "p2", src: C`int left = 1000, tries = 0;
while (left > 1)
{
    left = (left + 1) / 2;      // the larger half, to be on the safe side
    tries++;
}
Console.WriteLine(tries);`, why: "1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1: ten halvings, where trying each could take a thousand.", concepts: ["git-bisect"] }
      ],
      fill: [
        { id: "f1", q: "HEAD has been in these places, the newest first, as the reflog prints them. A reset --hard threw commit C away. Fill the gap with the number of the entry to go back to.", src: C`string[] reflog = ["A reset: moving to HEAD~2", "C commit: third", "B commit: second", "A commit: first"];
int back = @@;
Console.WriteLine($"git reset --hard HEAD@{{{back}}} brings back {reflog[back][0]}");`, answer: "1", out: "git reset --hard HEAD@{1} brings back C", why: "HEAD@{0} is now, after the reset. One step ago you were on C, and B is behind it.", concepts: ["git-rescue"] }
      ]
    },
    flashcards: [
      ["How do you undo a commit that others already have?", "git revert id: a new commit that changes everything back. The history stays as it is."],
      ["What do git reset --soft, --mixed and --hard do with the undone changes?", "Soft keeps them staged, mixed keeps them in the files only, hard throws them away."],
      ["You deleted a branch by mistake. How do you get it back?", "Find its last commit's id in git reflog, then git branch name id."],
      ["What does the reflog hold, and whose is it?", "Every place your HEAD has been, newest first. It is on your machine only and never pushed."],
      ["Which lost work can Git not bring back?", "Changes that were never committed or staged. Git never had them."],
      ["What does git bisect do?", "Finds the first bad commit by halving: you say good or bad for the middle one each time."],
      ["What does git bisect run need from its command?", "An exit code: 0 for good, 1 for bad, 125 to skip a commit that cannot be judged."],
      ["How do you end a bisect and get back to your branch?", "git bisect reset."],
      ["You reverted a merge. Why does merging the mended branch again bring only half back?", "Its old commits are in the history already. Revert the revert first, then merge."]
    ],
    quiz: [
      { q: "A bad commit was pushed to `main` yesterday, and two people have built on it. Undo it with…", opts: ["`git reset --hard HEAD~3`, then a forced push", "`git revert <id>`, then an ordinary push", "`git rebase -i`, with `drop` for that commit", "`git restore --staged .`, then a commit"], ans: 1, why: "Revert adds an opposite commit, so nobody's work loses the ground it stands on." },
      { q: "You typed `git reset --hard HEAD~2` and wanted `HEAD~1`. What now?", opts: ["the second commit is lost, so write it again", "`git pull` brings your local commits back", "`git stash pop` puts the change back", "`git reset --hard 'HEAD@{1}'`, then once more, right"], ans: 3, why: "The commits still exist, and the reflog knows where you were a step ago." },
      { q: "`git bisect` names a commit that only corrects a word in the README. The program gives wrong totals. What is most likely?", opts: ["a commit was judged wrongly on the way", "the README is compiled into the program", "bisect names the commit before the bad one", "the bug was in the very first commit"], ans: 0, why: "Bisect believes every answer, so one wrong good or bad leads to an innocent commit." },
      { q: "Why is the check for `git bisect run` kept outside the repository?", opts: ["Git refuses to run files that it tracks", "it would slow each checkout down", "old commits would not have it, or have an old one", "its exit code would always be 0"], ans: 2, why: "Each step puts the files back to that commit, and files made later are not there." },
      { q: "You ran `git reset --hard`. Which of these can `git reflog` lead you back to?", opts: ["an edit you had saved but not staged", "a commit the reset took off your branch", "a new file you had never added", "a paragraph you had typed but not saved"], ans: 1, why: "The reflog lists commits; what was never committed is not in it." }
    ]
  });

  K.add({ cards: {
    "d6a-undo": { title: "Take it back", lesson: "D6.4", concepts: ["git-undo"], kind: "command",
      vary: function (r) {
        var f = pick(r, ["Program.cs", "Rounds.cs", "README.md"]), fe = f.replace(".", "\\."), id = pick(r, ["2f68765", "b5dc0c8", "6c8405a"]);
        var q = pick(r, [
          ["You staged " + f + " by mistake. Take it out of the next commit and keep the edit. Type the command.", "git restore --staged " + f, ["^git restore (--staged|-S) " + fe + "$", "^git reset (HEAD )?(-- )?" + fe + "$"]],
          ["Throw away the unstaged edit in " + f + ". Type the command.", "git restore " + f, ["^git restore " + fe + "$", "^git checkout -- " + fe + "$"]],
          ["Commit " + id + " is on the shared main and must go. Type the command.", "git revert " + id, ["^git revert( --no-edit| -e| --edit)? " + id + "$"]],
          ["Undo your last commit, which is not pushed, and leave its changes staged. Type the command.", "git reset --soft HEAD~1", ["^git reset --soft (HEAD|@)(~1?|\\^)$"]],
          ["Put your changes aside, new files as well. Type the command.", "git stash -u", ["^git stash( push)? (-u|--include-untracked)$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(f).join("a file").split(id).join("one id")), params: [f, id], answer: q[1], accept: q[2], hint: "restore · restore --staged · reset --soft · revert for what is shared · stash -u." };
      } },
    "d6a-rescue": { title: "Bring it back", lesson: "D6.4", concepts: ["git-rescue"], kind: "command",
      vary: function (r) {
        var b = pick(r, ["heading", "bonus", "rounds"]), id = pick(r, ["dd87412", "4c46eff", "6e9b831"]);
        var q = pick(r, [
          ["Type the command that lists every place HEAD has been, newest first.", "git reflog", ["^git reflog( show)?( HEAD)?$"]],
          ["The deleted branch " + b + " ended at " + id + ". Make it again, without switching to it. Type the command.", "git branch " + b + " " + id, ["^git branch " + b + " " + id + "$"]],
          ["Write the name for the commit HEAD was on one step ago, as the reflog counts.", "HEAD@{1}", ["^['\"]?(HEAD)?@\\{1\\}['\"]?$"]],
          ["Which name does Git keep for where your branch was just before a merge, a rebase or a reset?", "ORIG_HEAD", ["^ORIG_HEAD$"]],
          ["A merge you just made was a mistake, and nothing is pushed. Put the branch back to where it was, with the name Git keeps for that. Type the command.", "git reset --hard ORIG_HEAD", ["^git reset --hard ORIG_HEAD$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(b).join("one").split(id).join("an id")), params: [b, id], answer: q[1], accept: q[2], hint: "reflog · branch name id · HEAD@{n} · ORIG_HEAD · reset --hard." };
      } },
    "d6a-bisect": { title: "Halve your way to it", lesson: "D6.4", concepts: ["git-bisect"], kind: "command",
      vary: function (r) {
        var id = pick(r, ["02b73b7", "5178bab", "651e5a1"]);
        var q = pick(r, [
          ["HEAD is bad and " + id + " was good. Start the search with one command.", "git bisect start HEAD " + id, ["^git bisect start HEAD " + id + "$"]],
          ["In a bisect: you ran the program at this commit and it is right. Type the command.", "git bisect good", ["^git bisect good$"]],
          ["The bisect is over. Go back to the branch you came from. Type the command.", "git bisect reset", ["^git bisect reset$"]],
          ["In a bisect: this commit does not build, so you cannot judge it. Type the command.", "git bisect skip", ["^git bisect skip$"]],
          ["For git bisect run: with which exit code does a command say that a commit is good?", "0", ["^0$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(id).join("an id")), params: [id], answer: q[1], accept: q[2], hint: "bisect start bad good · good · bad · skip · reset · 0 means that all is well." };
      } }
  } });

  /* ================================================================
     D6.5 GitHub flow: issues, pull requests and reviews
     ================================================================ */
  K.add({ concepts: {
    "pull-requests": { name: "Issues and pull requests", lesson: "D6.5", about: "issue, branch, push, pull request, checks, merge; Closes #12; what a pull request shows; three ways to merge" },
    "code-review": { name: "Reviewing a change", lesson: "D6.5", about: "read, run, try a case; comments that help; approve or request changes; answering a review" }
  } });

  lesson("D6.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D6.4 ended with a commit called *Describe Rounds.Total* that quietly stopped counting the first round. It was on `main` for days before anybody noticed.",
        "Nobody but Ben had read it. There was no moment at which somebody should have.",
        "And Aya had found the same bug on Thursday. She said so in a chat, where it scrolled away.",
        "**GitHub flow** gives every change the same short road: **write down the problem, work on a branch, ask for it to be read, then merge**.",
        "It needs nothing new from Git. The issue, the pull request and the review are GitHub's, built around the branches you know. (Other sites have the same under other names: GitLab calls it a *merge request*.)",
        "It is worth it alone too. The best reader of your code is you, a day later, looking at the change and nothing else."
      ] },
      page("Core idea"),
      { fig: { w: 580, h: 135, items: [
        { node: "I", at: [55, 50], t: "issue", shape: "round", w: 82, h: 36, c: "muted" },
        { node: "B", at: [165, 50], t: "branch", shape: "round", w: 82, h: 36, c: "accent2" },
        { node: "P", at: [285, 50], t: "pull request", shape: "round", w: 106, h: 36, c: "accent" },
        { node: "R", at: [410, 50], t: "review", shape: "round", w: 82, h: 36, c: "accent" },
        { node: "M", at: [525, 50], t: "main", shape: "round", w: 82, h: 36, c: "good" },
        { edge: ["I", "B"], dir: true }, { edge: ["B", "P"], dir: true }, { edge: ["P", "R"], dir: true }, { edge: ["R", "M"], dir: true },
        { edge: ["R", "B"], dir: true, bend: 78, label: "more commits, same branch" }
      ], cap: "A change's road to main. A review usually sends it round once more, and that is what it is for." } },
      { ol: [
        "**Issue.** Somebody writes down what is wrong, or what is wanted. It gets a number, `#12`.",
        "**Branch.** One branch for one issue, from today's `main`.",
        "**Pull request** (PR). You push the branch and ask: *please pull this into main*. The page shows the change, and a place to talk about it.",
        "**Review.** Somebody reads and runs it, and comments. You answer with more commits; pushing them brings the page up to date.",
        "**Merge.** The branch goes into `main`, the issue closes itself, and the branch is deleted."
      ] },
      txt("the Git part of it, from start to pull request", "$ git switch main\n$ git pull\n$ git switch -c total-first-round\n   … mend it, build, run …\n$ git commit -am \"Count the first round in Rounds.Total\"\n[total-first-round 3b38a81] Count the first round in Rounds.Total\n 1 file changed, 1 insertion(+), 1 deletion(-)\n\n$ git push -u origin total-first-round\nTo github.com:aya/quiz-night.git\n * [new branch]      total-first-round -> total-first-round\nbranch 'total-first-round' set up to track 'origin/total-first-round'."),
      "Then on github.com: a banner offers **Compare & pull request**. Check the *base* (`main`) and the *compare* branch (yours), write the description, press **Create pull request**.",
      page("Rules"),
      { h: "An issue someone can act on" },
      txt("issue #12", "Totals leave out the first round\n\nWhat I did     dotnet run, with the Owls' rounds 7, 6, 8\nWhat I saw     Owls 14 points\nWhat I expected   Owls 21 points\nSince          some time after 1 April; it was right at 02b73b7"),
      { ul: [
        "The title names the **problem**. The rest lets a stranger see it on their own machine: what you did, what you saw, what you expected.",
        "One issue, one problem. For a wish: who needs it, and how you will know that it is done.",
        "**Assign** the issue to yourself when you start. That is how two people do not mend one bug twice (D6.2)."
      ] },
      { h: "A pull request someone can read" },
      txt("pull request #15", "Count the first round in Rounds.Total\n\nThe loop started at 1, so the first round was never added.\nIt now uses foreach, as before 2f68765.\n\nTried: 7, 6, 8 gives 21; one round gives that round; no rounds gives 0.\n\nCloses #12"),
      { ul: [
        "**What, why, and how you know.** The how is in the change itself.",
        "`Closes #12` (or *fixes*, *resolves*) links the issue, and closes it when the pull request is merged into the default branch.",
        "Several issues: say the word each time. `Closes #12, closes #13`. In *Closes #12 and #13* only the first is closed.",
        "Issues and pull requests share one row of numbers, so `#15` always means one thing."
      ] },
      { h: "What the page compares" },
      txt("main got a new commit after the branch was made. Two dots, then three", "$ git diff --stat main pr-15\n README.md | 1 -\n Rounds.cs | 2 +-\n 2 files changed, 1 insertion(+), 2 deletions(-)\n\n$ git diff --stat main...pr-15\n Rounds.cs | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)"),
      { ul: [
        "The first compares the two snapshots. It seems to say that the branch deletes a line of the README, but `main` only added it later.",
        "With **three** dots Git compares the branch with the **merge base** (D6.2): what did this branch do? *Files changed* on a pull request shows that too.",
        "So before you ask anyone else, read it as they will: `git diff main...HEAD`."
      ] },
      { h: "Three merge buttons" },
      { table: { head: ["Button", "What `main` gets", "Good when"], rows: [
        ["**Create a merge commit**", "all your commits, and a merge commit with two parents", "each commit is worth keeping"],
        ["**Squash and merge**", "**one new commit** with everything in it", "the branch is one idea in many small steps"],
        ["**Rebase and merge**", "copies of your commits, in a line, with new ids", "the commits are already tidy"]
      ] } },
      "A project chooses which of the three it allows. After the merge press **Delete branch**: its work is on `main`, and the pull request keeps the conversation.",
      page("Variations"),
      { h: "How to review" },
      { ol: [
        "**Read the description and the issue.** What should this do?",
        "**Is it the right change?** If not, say so now, before anything about names.",
        "**Get it, build it, run it.** (Below.)",
        "**Try the case nobody mentioned:** nothing, one, two the same, a very long one.",
        "**Then the lines:** is it clear? Is there a test? Is anything missing that should have changed as well?",
        "**Say it kindly, and decide.**"
      ] },
      txt("their change on your machine: number 15, in a branch you name", "$ git fetch origin pull/15/head:pr-15\nFrom github.com:aya/quiz-night\n * [new ref]         refs/pull/15/head -> pr-15\n\n$ git switch pr-15\n$ dotnet run\nQuiz night\nFoxes    24 points\nOwls     21 points\nHares    19 points\nBears    18 points"),
      { h: "A change to review" },
      "Ben's next pull request says: *Name the winner*. It builds and it works. Read it before you run it. Which two questions would you ask?",
      run("d6e-winner", "Review this", C`Dictionary<string, int> april = new() { ["Foxes"] = 24, ["Owls"] = 21, ["Bears"] = 18 };
Dictionary<string, int> may = new() { ["Foxes"] = 22, ["Owls"] = 22, ["Bears"] = 18 };
Dictionary<string, int> notStarted = new() { ["Foxes"] = 0, ["Owls"] = 0 };

Console.WriteLine($"April: {Winner(april)}");
Console.WriteLine($"May: {Winner(may)}");
Console.WriteLine($"Not started: '{Winner(notStarted)}'");

string Winner(Dictionary<string, int> totals)
{
    string best = "";
    int most = 0;
    foreach (var (team, points) in totals)
        if (points > most) { most = points; best = team; }
    return best;
}`),
      { ul: [
        "In May two teams have 22, and only one is named. Before the first round nobody is, and the page says nothing at all.",
        "The compiler is happy, and April looked right. A reader who asks *what if two are equal?* finds it in a minute."
      ] },
      { h: "Comments that help" },
      { table: { head: ["Little help", "Help"], rows: [
        ["*This is wrong.*", "*With Foxes 22 and Owls 22 this names only one team. Should a tie name both?*"],
        ["*Why would you do it like that?*", "*I expected the README to change too, since it lists what the program prints. Did I miss it?*"],
        ["*Bad name.*", "*Small thing, your choice: `topScore` would tell me more than `most`.*"],
        ["*Looks good!* (after two minutes, on 600 lines)", "*I ran it with a tie and with no teams; both are right. I did not look at the README part.*"]
      ] } },
      { ul: [
        "Speak about the **code**, not the person. Name a case, not a feeling.",
        "Say how much it matters: *must*, *question*, *small thing*. Otherwise every comment weighs the same.",
        "Say what is good, when it is. People repeat what was noticed.",
        "If the machine can say it (spaces, unused lines), let the machine say it: D6.7."
      ] },
      { h: "Suggest the exact words" },
      txt("in a comment on a line of the change: GitHub draws a button under this", "With minus points this would find nobody. A rule of the quiz allows them:\n\n```suggestion\n    int most = int.MinValue;\n```"),
      "**Commit suggestion** puts it on the branch as a commit. That commit is on GitHub and not on your machine, so `git pull` before you go on.",
      { h: "Your decision" },
      { table: { head: ["Submit the review as", "When"], rows: [
        ["**Comment**", "questions and thoughts, no verdict"],
        ["**Approve**", "you would be content to see this on `main`, small things and all"],
        ["**Request changes**", "it must not be merged like this, and you have said why"]
      ] } },
      { ul: [
        "Press **Start a review** at your first comment: your comments then wait, and go out together. Until you submit, only you see them.",
        "You cannot approve your own pull request."
      ] },
      { h: "When you are the one being reviewed" },
      { ul: [
        "Answer every comment: with a commit, or with a reason. *Done in `c49993c`* is enough.",
        "Add commits; do not rebase what they have read (D6.3). Then ask for another look with **re-request review**.",
        "A good idea that does not belong here becomes a new issue. Say its number, and move on.",
        "It is about the code. Everybody's gets comments, and most of them make you better."
      ] },
      { h: "Not ready yet" },
      "**Create draft pull request** shows the work early and asks nobody to approve. It cannot be merged until you mark it as ready for review. Good for *am I on the right road?*",
      { h: "Guard main" },
      { ul: [
        "**Settings → Branches** (or **Rules**): a rule for `main` can demand a pull request, an approval and green checks (D6.8), and it blocks forced pushes. A rule under **Branches** lets the owner past, and that is you: tick *Do not allow bypassing the above settings*.",
        "Free accounts get this for **public** repositories; private ones need a paid plan. In a private one the rule is a promise you keep yourselves.",
        "A file `.github/pull_request_template.md` on `main` fills every new description with your questions: *What? Why? How did you try it? Closes #*"
      ] },
      { h: "Somebody else's project" },
      "You may not push to a stranger's repository. So you make a **fork**, your own copy on GitHub, push your branch there, and open the pull request from it. D6.10 walks through a first one.",
      { h: "Without leaving the editor" },
      { ul: [
        "Rider: **Git → GitHub → Create Pull Request…**, and the **Pull Requests** tool window to read, comment and check out.",
        "GitHub's own command line, `gh` (a separate install): `gh pr create`, `gh pr checkout 15`, `gh pr view --web`."
      ] },
      page("Under the hood"),
      { ul: [
        "A pull request is not a copy of your work. It is a **page about a branch**. Push to the branch, and the page changes.",
        "GitHub keeps a name for its newest commit: `refs/pull/15/head`. That is what the `fetch` above asked for, and it is there even when the branch is not.",
        "**Squash and merge** joins your commits into one new commit whose only parent is `main`'s last. It has a new id, so Git does not know that your branch is in there:"
      ] },
      txt("on your machine, after the merge", "$ git switch main\n$ git pull\n$ git fetch --prune\n - [deleted]         (none)     -> origin/total-first-round\n$ git branch -d total-first-round\nerror: the branch 'total-first-round' is not fully merged"),
      { ul: [
        "`--prune` forgets remote branches that are gone. `-d` then refuses, though the work **is** on `main`.",
        "You saw *Merged* on the page, so `git branch -D total-first-round` is right here. It is one of the few times."
      ] },
      page("Pitfalls"),
      { h: "A thousand lines" },
      "Ten lines get ten comments; a thousand get *looks good*. Aim for something that can be read in a quarter of an hour. Put renames and reformatting in a pull request of their own: they hide the one line that matters.",
      { h: "Two things in one" },
      "*Name the winner, and tidy the README, and update .NET.* If the third goes wrong, the revert takes the first with it. One branch, one reason.",
      { h: "Working on after a squash" },
      "You keep committing to the branch that was squashed. The next pull request lists the old commits again, and if you touch the same lines it conflicts with their own copy on `main`. After a merge start afresh: `git switch main`, `git pull`, `git switch -c next-thing`.",
      { h: "The branch grows old" },
      { ul: [
        "`This branch has conflicts that must be resolved`: `main` moved. Merge `main` into your branch on your machine, settle it there, build, push (D6.2). Then the page is green again.",
        "Better, open pull requests that live a day or two, and not a month."
      ] },
      { h: "The issue did not close" },
      "Closing words count in the **description** or in a commit message, and only for a pull request into the **default** branch. In a comment further down they do nothing.",
      { h: "Approving what you did not read" },
      "Your approval tells everyone else that they need not look. If you read only half, say which half.",
      { h: "A secret, or somebody's data, in a pull request" },
      "A public pull request is public at once, screenshots included, and deleting the branch does not take it back. Look through `git diff main...HEAD` before the first push. If it did happen: change the secret first (B.6, D6.4).",
      page("Choosing"),
      { table: { head: ["Situation", "Do"], rows: [
        ["a slip in the README of your own project", "straight to `main` is fine"],
        ["anything that could break the program", "a branch and a pull request, alone or not"],
        ["you want to know if the idea is good", "an issue, or a draft: before the work"],
        ["many small commits, one idea", "Squash and merge"],
        ["a comment thread longer than five answers", "talk, then write down what you agreed"],
        ["a merged change turns out bad", "the **Revert** button on its page: a new pull request with a `git revert`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.6 remotes; D6.1 `main..branch`; D6.2 conflicts and the merge base; D6.3 tidy commits **before** the review; D6.4 revert.",
        "**Next:** D6.7 lets tools make the small remarks. D6.8 builds and tests each pull request by itself. D6.10 sends one to a stranger.",
        "**The project:** *Publish a NuGet package* goes out by this road, one pull request at a time."
      ] },
      page("Good practice"),
      { ul: [
        "Review yourself first. Open your own *Files changed* and read it from the top: you will find something, nearly every time.",
        "Review others the same day. A waiting pull request grows conflicts, and its author has gone on to other things.",
        "Name the branch after the work: `total-first-round`, not `ben-2`.",
        "Leave `main` in a state that builds, always. Everybody starts from there."
      ] },
      page("Practise"),
      { ul: [
        "**The whole road, alone.** In a private repository of your own: open an issue, make a branch, push it, open a pull request with `Closes #` and its number, read *Files changed*, merge it, delete the branch. Did the issue close?",
        "**A review.** Go back to *Review this*. Write the two comments you would leave, each with a case in it. Then write the version you would approve.",
        "**Read one.** Look at a merged pull request in a project you use. What did the reviewers ask? What did you learn about the code that the code does not say?"
      ] },
      page("Quick reference"),
      sh("the road, in commands", "git switch main && git pull\ngit switch -c total-first-round\n# work · build · commit\ngit diff main...HEAD                    # what a reviewer will see\ngit push -u origin total-first-round    # then: Compare & pull request\n# review → more commits → git push\n# merged, branch deleted on GitHub:\ngit switch main && git pull && git fetch --prune\ngit branch -d total-first-round         # -D after a squash\n\ngit fetch origin pull/15/head:pr-15     # somebody else's, to try"),
      { ul: [
        "Issue: what I did, saw, expected. Pull request: what, why, how I know, `Closes #12`.",
        "Review: right change? run it, try an odd case, then the lines.",
        "One branch, one reason, a quarter of an hour to read."
      ] },
      { table: { head: ["You see", "Means"], rows: [
        ["This branch has conflicts that must be resolved", "merge `main` into your branch, settle, push"],
        ["Changes requested", "somebody said it must not go in like this"],
        ["Draft", "shown, not offered yet"],
        ["not fully merged, after a squash", "the commit on `main` has another id; `-D` is right"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string text = "Fixes #12 and #13, closes #20. See #4.";
List<string> closing = ["close", "closes", "closed", "fix", "fixes", "fixed", "resolve", "resolves", "resolved"];

string[] words = text.ToLower().Split([' ', ',', '.'], StringSplitOptions.RemoveEmptyEntries);
for (int i = 1; i < words.Length; i++)
    if (words[i].StartsWith('#') && closing.Contains(words[i - 1]))
        Console.Write(words[i] + " ");`, why: "The word has to stand before each number. #13 follows and, #4 follows see, so both stay open.", concepts: ["pull-requests"] }
      ],
      bug: [
        { id: "b1", q: "A reviewer asks: what if two teams have the same points? The pull request should name them all. Find the line.", src: C`Dictionary<string, int> may = new() { ["Foxes"] = 22, ["Owls"] = 22, ["Bears"] = 18 };
Console.WriteLine(Winners(may));

string Winners(Dictionary<string, int> totals)
{
    int most = int.MinValue;
    foreach (int points in totals.Values)
        if (points > most) most = points;

    foreach (var (team, points) in totals)
        if (points == most) return team;
    return "nobody";
}`, out: "Foxes and Owls", fixedText: "prints Foxes and Owls", why: "return leaves the method at the first team with the top score. Collect the names in a list, then join them.", concepts: ["code-review"] }
      ]
    },
    flashcards: [
      ["What are the steps of GitHub flow?", "Issue, branch, push, pull request, review, merge into main, delete the branch."],
      ["What does \"Closes #12\" in a pull request's description do?", "Links issue 12, and closes it when the pull request is merged into the default branch."],
      ["What three things does a good bug report say?", "What you did, what you saw, and what you expected, so that someone else can see it too."],
      ["What does git diff main...branch show?", "What the branch did since it left main: a comparison with the merge base, as a pull request shows it."],
      ["What does Squash and merge put on main?", "One new commit with all of the branch's changes. The branch's own commits do not come along."],
      ["How do you try pull request 15 on your own machine?", "git fetch origin pull/15/head:pr-15, then git switch pr-15, build and run."],
      ["What makes a review comment helpful?", "It names a case and what happens, says how much it matters, and speaks about the code."],
      ["When do you choose Request changes in a review?", "When the change must not be merged as it is, and you have said why."],
      ["Reviewers have read your commits. How do you answer their comments?", "With new commits, not a rebase, so that they need to read only what is new."]
    ],
    quiz: [
      { q: "`git diff main feature` shows a deleted line that you never touched. `git diff main...feature` does not. Why?", opts: ["the line was added to `main` after you branched", "three dots leave out every deleted line", "somebody deleted it on your branch", "the first command compares with the remote"], ans: 0, why: "Two snapshots differ in both directions; three dots look only at what your branch did." },
      { q: "A pull request says *Fixes #12 and #13*. It is merged into `main`. Which issues close?", opts: ["both of them", "only #12", "only #13", "none, as the word is *closes*"], ans: 1, why: "Every number needs a closing word of its own in front of it." },
      { q: "Which comment helps the author most?", opts: ["*Are you sure about this loop?*", "*I would have written this in another way.*", "*This method is hard to follow, please improve.*", "*With no teams this returns an empty name. Is that meant?*"], ans: 3, why: "It names an input, what happens and a question, so the author can act on it." },
      { q: "Your branch was squashed into `main`. `git branch -d` says *not fully merged*. What is going on?", opts: ["the merge failed, so open the pull request again", "`main` was not pulled, so the work is missing", "`main` has the work in a commit with another id", "someone pushed to your branch after the merge"], ans: 2, why: "Squash makes one new commit, and Git looks for your own commits by their ids." },
      { q: "In review you are asked for a big extra feature. It is a good idea. What now?", opts: ["add it, so that the review can end", "open an issue for it, and link it in your answer", "close the pull request and begin again", "ignore the comment until the merge"], ans: 1, why: "The change stays small enough to read, and the idea is not lost." }
    ]
  });

  K.add({ cards: {
    "d6a-pr": { title: "The road to main", lesson: "D6.5", concepts: ["pull-requests"], kind: "command",
      vary: function (r) {
        var b = pick(r, ["total-first-round", "name-the-winner", "tie-rule"]), n = pick(r, [15, 27, 42]);
        var q = pick(r, [
          ["Push the new branch " + b + " to origin and remember where it goes. Type the command.", "git push -u origin " + b, ["^git push (-u|--set-upstream) origin " + b + "$"]],
          ["Type the command that shows what " + b + " did since it left main, as its pull request does.", "git diff main..." + b, ["^git diff (origin/)?main\\.\\.\\." + b + "$"]],
          ["Get pull request " + n + " from origin into a new local branch pr-" + n + ". Type the command.", "git fetch origin pull/" + n + "/head:pr-" + n, ["^git fetch origin (refs/)?pull/" + n + "/head:pr-" + n + "$"]],
          ["Write the words in a pull request's description that close issue " + n + " when it is merged.", "Closes #" + n, ["^([Cc]lose[sd]?|[Ff]ix(es|ed)?|[Rr]esolve[sd]?):? #" + n + "\\.?$"]],
          ["Which merge button puts a whole branch on main as one new commit?", "Squash and merge", ["^[Ss]quash( and |[- ]?)?([Mm]erge)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(b).join("a branch").split("pr-" + n).join("one").split(String(n)).join("a number")), params: [b, n], answer: q[1], accept: q[2], hint: "push -u origin branch · diff main...branch · fetch origin pull/n/head:name · Closes #n · one of three buttons." };
      } },
    "d6a-review": { title: "Give a review", lesson: "D6.5", concepts: ["code-review"], kind: "command",
      vary: function (r) {
        var c = pick(r, ["a tie", "an empty list", "a very long name"]);
        var q = pick(r, [
          ["You ran the change with " + c + ", and it must not be merged like this. Which of the three verdicts do you give?", "Request changes", ["^[Rr]equest(ed)? changes$"]],
          ["You have two questions and no verdict yet. Which of the three verdicts do you give?", "Comment", ["^[Cc]omment$"]],
          ["You tried " + c + ", read it all, and would be content to see it on main. Which of the three verdicts do you give?", "Approve", ["^[Aa]pproved?$"]],
          ["In a review comment, which word follows the three backticks, so that GitHub offers your lines as a commit?", "suggestion", ["^(```)?suggestion$"]],
          ["What kind of pull request shows your work early and cannot be merged yet? (One word.)", "draft", ["^[Dd]raft( pull request)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(c).join("a case")), params: [c], answer: q[1], accept: q[2], hint: "Comment · Approve · Request changes; a block that suggests; a request that is not ready." };
      } }
  } });

})();
