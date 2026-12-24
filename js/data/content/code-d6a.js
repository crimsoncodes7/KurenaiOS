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
        "The **id** is a hash of exactly this text: 40 hexadecimal digits. The first seven are usually enough to name it.",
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
      txt("-d refuses when commits would be left with no name", "$ git branch -d ties\nerror: the branch 'ties' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ties'"),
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
        "**A level:** this is a directed graph with no cycles (AQA 4.2.5), kept as adjacency lists, and its names come from hashing (4.2.6). Unit 12 walks graphs in earnest."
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
        ["not fully merged", "deleting this name would leave commits unnamed"]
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

Console.WriteLine(parents["E"][1]);`, why: "Following the first parent each time goes E, D, B, A. The second line is E^2, the branch that was merged in." },
        { id: "p2", src: C`Dictionary<string, string> branches = new() { ["main"] = "B", ["idea"] = "B" };
string head = "idea";

branches[head] = "C";       // a commit moves the branch HEAD names
branches[head] = "D";       // and another
head = "main";              // git switch main
branches[head] = "E";

Console.WriteLine($"{branches["main"]} {branches["idea"]}");`, why: "Only the branch that HEAD names moves. Switching moves HEAD, and leaves both branches where they are." }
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
          ["Write the name for the commit " + words + " steps back from HEAD, through first parents.", "HEAD~" + n, ["^(HEAD|@)~" + n + "$"]],
          ["HEAD is a merge commit. Write the name for its second parent.", "HEAD^2", ["^(HEAD|@)\\^2$"]],
          ["Type the command that lists, one line each, the commits " + b + " has and main has not.", "git log --oneline main.." + b, ["^git log --oneline main\\.\\." + b + "$", "^git log main\\.\\." + b + " --oneline$"]],
          ["You have to visit the commit 94e5c09, without a branch. Type the command.", "git switch --detach 94e5c09", ["^git switch (--detach|-d) 94e5c09$", "^git checkout 94e5c09$"]],
          ["Type the command that deletes the branch " + b + ", but only if none of its commits would lose their last name.", "git branch -d " + b, ["^git branch (-d|--delete) " + b + "$"]]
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
        "Usually you want both. Take out the three marker lines and build.",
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
      "In a `.cs` file the compiler finds it. In a README or a JSON file nobody does. `git diff --check` lists markers that are left, in every kind of file.",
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
        "**Back:** B.5 the markers; D6.1 parents, reach and the merge base; 2.x methods that return early.",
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
    o == t ? o : o == b ? t : t == b ? o : "conflict";`, why: "Only we changed it, then both made the same change, then both changed it in different ways." }
      ],
      fill: [
        { id: "f1", prompt: "Take the side that changed. If both changed, and not in the same way, say so.", src: C`Console.WriteLine(Merge("Foxes 24", "Foxes 24", "Foxes 25"));
Console.WriteLine(Merge("Bears 18", "Bears 19", "Bears 18"));

string Merge(string b, string o, string t)
{
    if (o == t) return o;
    if (o == b) return @@;
    if (t == b) return @@;
    return "conflict";
}`, answer: ["t", "o"], out: "Foxes 25\nBears 19", why: "If ours equals the base, we did nothing, so their version is the news, and the other way round." }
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
      ["What does error CS8300 say?", "A merge conflict marker is still in the C# file."]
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

})();
