/* Kurenai OS — data/content/code-d6b.js
   Code · deepening module D6, Tooling, Git and collaboration · Part B · The
   project around the code, D6.6–D6.10 (docs/code-plan.md §3.2), done in a
   terminal and in Rider.

   Shared build settings (D6.6), analyzers and formatting (D6.7), GitHub
   Actions (D6.8), packages and versions (D6.9), licences (D6.10). Rider form
   (smoke75); COMMAND cards. The C# stays inside units 1 to 6.

   Every command was run with the .NET SDK 10.0.302 on 24 December 2026, and
   its output pasted; paths are shortened, long lines folded, times and
   repeated lines cut. The
   workflows were parsed, not run.                                          */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  /* a pasted line that is too long for the page goes on in the next, set in */
  function fold(src) {
    return src.split("\n").map(function (line) {
      var out = [], pad = "";
      while (line.length > 90) {
        var at = line.lastIndexOf(" ", 90);
        if (at < 30) break;
        out.push(line.slice(0, at)); pad = "    "; line = pad + line.slice(at + 1);
      }
      out.push(line); return out.join("\n");
    }).join("\n");
  }
  function txt(cap, src) { return { code: { lang: "text", src: fold(src), cap: cap } }; }
  function run(id, cap, src) { return { run: { id: id, cap: cap, src: src, stdin: "" } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  var short = function (s) { s = String(s).replace(/^(Type the |Name the |Which |Write the )/, "").replace(/[.?…]$/, ""); return s.length > 52 ? s.slice(0, 50) + "…" : s; };

  /* boxes [[id, x, y, w, text, colour]], arrows [[from, to, colour, label]]
     and notes [[text, x, y, colour]] */
  function flow(w, h, boxes, arrows, notes, cap) {
    var items = boxes.map(function (b) { return { node: b[0], at: [b[1], b[2]], t: b[4], shape: "round", w: b[3], h: 32, c: b[5] || "text2" }; });
    arrows.forEach(function (a) { var e = { edge: [a[0], a[1]], dir: true, c: a[2] || "text2" }; if (a[3]) e.t = a[3]; items.push(e); });
    (notes || []).forEach(function (t) { items.push({ text: [t[1], t[2]], t: t[0], c: t[3] || "muted" }); });
    return { fig: { w: w, h: h, items: items, cap: cap } };
  }
  /* ================================================================
     D6.6 Build settings shared by every project
     ================================================================ */
  K.add({ concepts: {
    "build-configurations": { name: "Debug and Release", lesson: "D6.6", about: "what each configuration changes, DEBUG and Debug.Assert, which commands use which" },
    "shared-build-settings": { name: "Shared build settings", lesson: "D6.6", about: "Directory.Build.props, the order of reading, warnings as errors, central package versions, global.json" }
  } });

  function xml(cap, src) { return { code: { lang: "xml", src: src, cap: cap } }; }

  lesson("D6.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "*Quiz night* (D6.1) has grown. It is a solution of three projects now: a library, `QuizScoring`, that works out the scores; the program that prints them; and the tests.",
        "Three projects are three `.csproj` files. Each repeats the same settings, and one day they differ."
      ] },
      txt("dotnet build: is anything wrong?", "src/QuizScoring/Lines.cs(8,16): warning CS8602: Dereference of a possibly null reference.\n\nBuild succeeded.\n    1 Warning(s)\n    0 Error(s)"),
      { ul: [
        "It says *succeeded*, so nobody reads the line above. A month later that line is a crash.",
        "You want to say things **once, for every project**: use .NET 10, warn me where a value may be null, and stop at a warning.",
        "And there is a second question behind every build: **Debug or Release?** They are two programs made from one text, and they can behave differently."
      ] },
      page("Core idea"),
      { h: "One file above them all" },
      "Put a file named `Directory.Build.props` next to the solution. MSBuild, the program behind `dotnet build`, reads it before **every** project below that folder.",
      xml("Directory.Build.props, beside QuizNight.slnx", "<Project>\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>\n  </PropertyGroup>\n</Project>"),
      "Now take those lines out of the projects. The library has nothing of its own left to say:",
      xml("src/QuizScoring/QuizScoring.csproj, all of it", "<Project Sdk=\"Microsoft.NET.Sdk\">\n\n</Project>"),
      txt("dotnet build, with the same slip in Lines.cs", "src/QuizScoring/Lines.cs(8,16): error CS8602: Dereference of a possibly null reference.\n\nBuild FAILED."),
      { ul: [
        "`dotnet new buildprops` writes an empty one for you.",
        "Each line is a **property**: a name and a value, the same ones you know from a `.csproj`."
      ] },
      { h: "Two configurations" },
      { table: { head: ["", "Debug", "Release"], rows: [
        ["meant for", "you, while you work", "everyone else"],
        ["the compiler", "keeps close to what you wrote, so the debugger can follow", "optimises: faster, harder to step through"],
        ["`#if DEBUG` and `Debug.Assert`", "there", "**left out**"],
        ["the files", "`bin/Debug/net10.0/`", "`bin/Release/net10.0/`"],
        ["who uses it by itself", "`dotnet build`, `run`, `test`", "`dotnet publish`, `dotnet pack`"]
      ] } },
      "Any of them takes the other with `-c`: `dotnet test -c Release`. In Rider it is the box beside the Run button that says *Debug*.",
      page("Rules"),
      { h: "Who has the last word" },
      flow(560, 190, [["p", 95, 60, 176, "Directory.Build.props", "accent"], ["c", 285, 60, 140, "QuizScoring.csproj", "good"], ["t", 470, 60, 172, "Directory.Build.targets", "accent3"], ["g", 285, 140, 240, "-p:Name=value on the command line", "accent2"]],
        [["p", "c", "text2"], ["c", "t", "text2"], ["g", "c", "accent2"]],
        [["read first", 95, 24], ["then the project", 285, 24], ["read last", 470, 24], ["beats all three", 285, 176, "accent2"]],
        "The files are read in this order, and a later line replaces an earlier one. A property given on the command line cannot be replaced by any of them."),
      { ul: [
        "So the shared file gives a **default**, and any project may say something else.",
        "Most teams need the `.props` file only. The `.targets` file is for the rare line that must see what a project chose."
      ] },
      { h: "Which file is found" },
      { ul: [
        "MSBuild looks in the project's own folder, then in the folder above it, then above that.",
        "It **stops at the first** `Directory.Build.props` it meets. A second one, higher up, is not read (Pitfalls).",
        "The name must be exact, capitals too: Linux tells `build` from `Build`, and D6.8 builds on Linux."
      ] },
      { h: "Ask, do not guess" },
      "The build will tell you what a property came to be, for any project and configuration:",
      txt("two questions to the build", "$ dotnet msbuild src/QuizScoring -getProperty:TreatWarningsAsErrors\ntrue\n\n$ dotnet msbuild src/QuizNight -p:Configuration=Release -getProperty:Optimize -getProperty:OutputPath\n{\n  \"Properties\": {\n    \"Optimize\": \"true\",\n    \"OutputPath\": \"bin\\\\Release/net10.0/\"\n  }\n}"),
      { h: "The rule in C#" },
      "Each file is a dictionary of names and values, written over the one before:",
      run("d6b-layers", "What a property comes to be", C`Dictionary<string, string> shared = new() { ["Nullable"] = "enable" };
shared["TreatWarningsAsErrors"] = "true";
Dictionary<string, string> library = new();
Dictionary<string, string> oldTool = new() { ["TreatWarningsAsErrors"] = "false" };

Show("QuizScoring", shared, library);
Show("OldTool", shared, oldTool);

void Show(string project, Dictionary<string, string> first,
          Dictionary<string, string> second)
{
    Dictionary<string, string> result = new(first);
    foreach (var (name, value) in second) result[name] = value;   // the later file wins

    Console.WriteLine(project);
    foreach (var (name, value) in result) Console.WriteLine($"  {name} = {value}");
}`),
      page("Variations"),
      { h: "Warnings as errors: always, or only when it counts" },
      { table: { head: ["You want", "Write"], rows: [
        ["every build to stop at a warning", "`<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`"],
        ["only Release builds to stop", "the same line in a group with a condition, below"],
        ["just this one build to stop", "`dotnet build -warnaserror --no-incremental`"],
        ["one code to stay a warning", "`<WarningsNotAsErrors>CS0618</WarningsNotAsErrors>`"],
        ["one code to be silent", "`<NoWarn>$(NoWarn);CS1591</NoWarn>`"]
      ] } },
      xml("a group that counts in one configuration only", "<PropertyGroup Condition=\"'$(Configuration)' == 'Release'\">\n  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>\n</PropertyGroup>"),
      { ul: [
        "`$(Name)` means: the value so far. `$(NoWarn);CS1591` **adds** to the list, where a plain `CS1591` would throw the rest of it away.",
        "With the condition you can try things out in Debug, and D6.8's machine, which builds Release, still refuses the warning.",
        "In a shared `.props` file, ask for `'Release'` or for `!= 'Release'`, never for `'Debug'`. When nobody types `-c`, the name *Debug* is filled in only **after** that file is read, so a test for it finds an empty text."
      ] },
      { h: "Tests want something of their own" },
      "The test projects need all of the above, and one line more. A second file in `tests/` first reads the one above it:",
      xml("tests/Directory.Build.props", "<Project>\n  <Import Project=\"$([MSBuild]::GetPathOfFileAbove('Directory.Build.props', '$(MSBuildThisFileDirectory)../'))\" />\n\n  <PropertyGroup>\n    <IsPackable>false</IsPackable>\n  </PropertyGroup>\n</Project>"),
      "Copy the long line as it is. It says: from the folder above this one, find the next `Directory.Build.props`, and read it here.",
      { h: "One version of each package" },
      "The app uses version 3 of a package, the library version 2, and nobody meant it. Keep the versions in one file too:",
      xml("Directory.Packages.props, beside the solution", "<Project>\n  <PropertyGroup>\n    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>\n  </PropertyGroup>\n  <ItemGroup>\n    <PackageVersion Include=\"Microsoft.NET.Test.Sdk\" Version=\"17.14.1\" />\n    <PackageVersion Include=\"xunit\" Version=\"2.9.3\" />\n    <PackageVersion Include=\"xunit.runner.visualstudio\" Version=\"3.1.4\" />\n  </ItemGroup>\n</Project>"),
      { ul: [
        "A project then says only **that** it uses a package: `<PackageReference Include=\"xunit\" />`.",
        "This is **central package management**. It is worth it from about three projects on."
      ] },
      { h: "One version of .NET itself" },
      "Your machine has one SDK, Ben's has another. `global.json` says which one this folder wants:",
      txt("dotnet new globaljson --sdk-version 10.0.100 --roll-forward latestFeature", "{\n  \"sdk\": {\n    \"rollForward\": \"latestFeature\",\n    \"version\": \"10.0.100\"\n  }\n}"),
      "`latestFeature` accepts any 10.0 SDK from that one upwards. Without it the choice is narrower, and a colleague with a newer one may be told that nothing fits.",
      { h: "In Rider" },
      { ul: [
        "The shared files show in the Solution view under **Solution Items** once you add them (**Add → Existing Item**). They work whether you add them or not.",
        "After you edit one, Rider reloads the projects. If it still shows old settings, use **Reload All Projects**."
      ] },
      page("Under the hood"),
      { ul: [
        "A `.csproj` looks tiny because it is the tip of something large. The `Sdk` attribute brings in Microsoft's own files, before and after your lines.",
        "See it whole: `dotnet msbuild src/QuizNight -pp:all.xml`. For our nearly empty project, the file has more than 17,000 lines.",
        "`Directory.Build.props` is brought in near the top of all that, and `Directory.Build.targets` near the end. That is the whole secret of the order.",
        "DEBUG is only a word that the Debug configuration defines. `#if DEBUG` lets the compiler see the lines below it, or not. `Debug.Assert` is marked so that calls to it are dropped when the word is missing, **with everything in the brackets**."
      ] },
      txt("the words each configuration defines (-getProperty:DefineConstants)", "Debug:    TRACE;DEBUG\nRelease:  TRACE;RELEASE"),
      page("Pitfalls"),
      { h: "Work hidden inside an assert" },
      cs("Program.cs", C`using System.Diagnostics;

Queue<string> teams = new(["Foxes", "Owls", "Bears"]);

Debug.Assert(teams.Dequeue() == "Foxes", "Foxes go first");
Console.WriteLine($"Next: {teams.Peek()}, {teams.Count} to come");`),
      txt("one program, two answers", "$ dotnet run\nNext: Owls, 2 to come\n\n$ dotnet run -c Release\nNext: Foxes, 3 to come"),
      "`Dequeue` changes the queue, and in Release it is never called. Take the team out first, in a line of its own, and assert on the result. An assert may look; it must not touch.",
      { h: "An assert where a check belongs" },
      txt("Average([]), guarded only by Debug.Assert(rounds.Count > 0, \"a team with no rounds\")", "$ dotnet run\nProcess terminated.\nAssertion failed.\na team with no rounds\n   at Program.<<Main>$>g__Average|0_0(List`1 rounds) in Program.cs:line 8\n\n$ dotnet run -c Release\nNaN"),
      "An assert is a note to yourself: *this cannot happen*. For what a **user or caller** can do wrong, throw an exception. That stays in both builds.",
      { h: "\"0 Warning(s)\", and it is not true" },
      txt("the same code, twice", "$ dotnet build\nsrc/QuizScoring/Lines.cs(8,16): warning CS8602: Dereference of a possibly null reference.\n    1 Warning(s)\n\n$ dotnet build\n    0 Warning(s)"),
      "The second build had nothing new to compile, so the compiler did not run and had nothing to say. `dotnet build --no-incremental` compiles everything again. The property `TreatWarningsAsErrors` ends this: a failed project is tried again every time. The switch `-warnaserror` does not, for it too has nothing to stop at when nothing is compiled.",
      { h: "A second file hides the first" },
      txt("tests/Directory.Build.props without the Import line", "error NETSDK1013: The TargetFramework value '' was not recognized. It may be misspelled."),
      "The search stopped in `tests/`, so the file with `TargetFramework` was never read. Here the build broke, which is lucky. If only `TreatWarningsAsErrors` gets lost, nothing tells you.",
      { h: "Versions in two places — NU1008" },
      txt("Directory.Packages.props is there, and a project still says Version=", "error NU1008: The following PackageReference items cannot define a value for Version: xunit. Projects using Central Package Management must define a Version value on a PackageVersion item."),
      "Delete the `Version` in the `.csproj`. The number lives in the central file now.",
      { h: "The SDK that is not there" },
      txt("global.json asks for 10.0.900", "A compatible .NET SDK was not found.\n\nRequested SDK version: 10.0.900\nglobal.json file: quiz-night/global.json\n\nInstalled SDKs:\n9.0.305 [/usr/local/share/dotnet/sdk]\n10.0.302 [/usr/local/share/dotnet/sdk]"),
      "It names the file and what you have. Install the one it asks for, or loosen the file, and tell the team that you did.",
      { h: "Release, spelt wrong" },
      "`dotnet run -c Relaese` does not complain. A configuration may have any name, so you get a build that is neither: no DEBUG, and not optimised as Release is. Look into `bin/`: the folder has your typing slip as its name. (`dotnet build` on a whole solution does complain: `MSB4126`.)",
      page("Choosing"),
      { table: { head: ["The setting", "Goes into"], rows: [
        ["true for every project (nullable, warnings, authors)", "`Directory.Build.props`"],
        ["true for one project (it is an `Exe`, it has a name)", "that project's `.csproj`"],
        ["a package's version", "`Directory.Packages.props`"],
        ["which SDK builds this", "`global.json`"],
        ["for this one build only", "the command line: `-c`, `-p:`, `-warnaserror`"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.2 `dotnet build -c Release`; B.3 solutions and packages; 7.7, later in the core path, is about the null warnings used here.",
        "**Next:** D6.7 adds rules of its own to these warnings. D6.8 builds Release on another machine. D6.9 puts a package's name and version into these files.",
        "**Speed:** measure a Release build, never a Debug one (D5.10)."
      ] },
      page("Good practice"),
      { ul: [
        "Turn on warnings as errors on day one. With no warnings it costs nothing; with two hundred it costs a week.",
        "Run the tests in Release too, before you hand anything over: `dotnet test -c Release`.",
        "Say why, in the file. XML comments (`<!-- … -->`) survive; memories do not.",
        "Put only what is shared into the shared file. A reader should find an odd project's oddities in that project."
      ] },
      page("Practise"),
      { ul: [
        "**One file.** Take a solution of yours with two projects or more. Move what they repeat into `Directory.Build.props`, and build. Then ask with `-getProperty` whether each project still says `net10.0`.",
        "**Stop at a warning.** Turn on `TreatWarningsAsErrors`. Write `string s = null;` and build. You get two errors: read the code of each, then mend them.",
        "**Two programs.** Type in the queue with its assert. Predict both answers, run both, and then make them the same."
      ] },
      page("Quick reference"),
      xml("Directory.Build.props, a good start", "<Project>\n  <PropertyGroup>\n    <TargetFramework>net10.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>\n  </PropertyGroup>\n</Project>"),
      sh("the commands", "dotnet build -c Release\ndotnet build --no-incremental               # compile everything again\ndotnet msbuild path -getProperty:Nullable   # what did it come to be?\ndotnet new buildprops                       # Directory.Build.props\ndotnet new packagesprops                    # Directory.Packages.props\ndotnet new globaljson --sdk-version 10.0.100 --roll-forward latestFeature"),
      { ul: [
        "Read in order: `.props`, the project, `.targets`. The last word wins; the command line beats all.",
        "The search goes up and stops at the first file.",
        "Release has no `#if DEBUG` lines and no `Debug.Assert`."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["`NETSDK1013`, TargetFramework ''", "no file gave a target: is the shared one hidden?"],
        ["`NU1008`", "a version in a project, though versions are central"],
        ["A compatible .NET SDK was not found", "`global.json` asks for one you lack"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`List<string> read = ["props: Nullable=enable", "props: NoWarn=CS1591", "csproj: NoWarn=CS0618"];

Dictionary<string, string> values = new();
foreach (string line in read)
{
    string[] parts = line.Split(": ")[1].Split('=');
    values[parts[0]] = parts[1];
}

Console.WriteLine(values["NoWarn"]);
Console.WriteLine(values.Count);`, why: "The project is read after the shared file, so its NoWarn replaces the other. To add to the list it would have to say $(NoWarn);CS0618.", concepts: ["shared-build-settings"] },
        { id: "p2", src: C`// The if stands for Debug.Assert(teams.Dequeue() == "Foxes"),
// which exists only where DEBUG is defined.
bool debug = false;                 // dotnet run -c Release

Queue<string> teams = new(["Foxes", "Owls", "Bears"]);
if (debug && teams.Dequeue() != "Foxes") Console.WriteLine("Assertion failed.");

Console.WriteLine($"{teams.Peek()} {teams.Count}");`, why: "In Release the assert and all that is in its brackets are gone, so nobody left the queue. In Debug it prints Owls 2.", concepts: ["build-configurations"] }
      ],
      fill: [
        { id: "f1", q: "Look for Directory.Build.props from the project's folder upwards, and stop at the first. Fill the gap with the condition that ends the search.", src: C`List<string> has = ["quiz", "quiz/tests"];        // the folders that hold the file

Console.WriteLine(Find("quiz/src/QuizNight"));
Console.WriteLine(Find("quiz/tests/QuizScoring.Tests"));

string Find(string folder)
{
    while (true)
    {
        if (@@) return folder;
        int slash = folder.LastIndexOf('/');
        if (slash < 0) return "nowhere";
        folder = folder.Substring(0, slash);
    }
}`, answer: "has.Contains(folder)", out: "quiz\nquiz/tests", why: "The nearest file ends the search. The tests never reach the one in quiz, unless their own file imports it.", concepts: ["shared-build-settings"] }
      ]
    },
    flashcards: [
      ["What does a file called Directory.Build.props do?", "Its settings are read before every project in that folder and below, so you say them once for the whole solution."],
      ["A property is set in Directory.Build.props and again in a project file. Which one counts?", "The project's: it is read later, and the last word wins. A value on the command line beats both."],
      ["How far does MSBuild look for Directory.Build.props?", "From the project's folder upwards, and it stops at the first one it finds."],
      ["What happens to Debug.Assert in a Release build?", "The call is left out, with everything in its brackets. So an assert must never do work."],
      ["Which dotnet commands build Release by themselves?", "dotnet publish and dotnet pack. build, run and test use Debug unless you add -c Release."],
      ["What does TreatWarningsAsErrors do?", "A compiler warning stops the build, so nobody can scroll past it."],
      ["What does Directory.Packages.props hold?", "One version for each package, for the whole solution. Projects then name a package without a version."],
      ["What does global.json decide?", "Which .NET SDK builds the projects in that folder and below."],
      ["Why can a second dotnet build say 0 warnings when the first said 1?", "Nothing had changed, so nothing was compiled again. Use --no-incremental to hear the warnings once more."]
    ],
    quiz: [
      { q: "`Directory.Build.props` says `TreatWarningsAsErrors` is `true`. One project's file says `false`. What happens in that project?", opts: ["warnings stay warnings", "warnings stop the build", "the build refuses the clash", "the shared file is read twice"], ans: 0, why: "The project is read after the shared file, and its line replaces the shared one." },
      { q: "You add `tests/Directory.Build.props` with one line in it. The tests stop building: `TargetFramework value ''`. Why?", opts: ["the test projects need a `.targets` file", "a props file may not hold a single line", "the search now stops there, below the shared file", "the two files are read in the wrong order"], ans: 2, why: "Only the nearest file is found, so the one that sets the framework is never read unless you import it." },
      { q: "A program works with `dotnet run` and skips a team when it is published. Where do you look first?", opts: ["in the `bin/Debug` folder, for old files", "for work done inside a `Debug.Assert`", "in `global.json`, for another SDK", "for a warning about a null reference"], ans: 1, why: "Publishing builds Release, where asserts and all that is in their brackets are left out." },
      { q: "`dotnet build` says 0 warnings. You want to be sure. What do you type?", opts: ["`dotnet build` a second time", "`dotnet build -c Debug`", "`dotnet build --no-restore`", "`dotnet build --no-incremental`"], ans: 3, why: "Projects that have not changed are not compiled, and only the compiler gives warnings." },
      { q: "A project uses central package versions. You add `<PackageReference Include=\"xunit\" Version=\"2.9.3\" />` to it. What do you get?", opts: ["the version from the project", "the newer one of the two versions", "an error about where the version is", "both versions, one for each project"], ans: 2, why: "NU1008: the number belongs on a PackageVersion line in Directory.Packages.props." }
    ]
  });

  K.add({ cards: {
    "d6b-config": { title: "Debug or Release?", lesson: "D6.6", concepts: ["build-configurations"], kind: "command",
      vary: function (r) {
        var v = pick(r, [["test", "Test"], ["build", "Build"], ["run", "Run"]]);
        var q = pick(r, [
          [v[1] + " the project in this folder as the users will get it, optimised. Type the command.", "dotnet " + v[0] + " -c Release", ["^dotnet " + v[0] + " (-c|--configuration) Release$"]],
          ["A second build says 0 warnings, for nothing was compiled. Type the command that compiles everything again.", "dotnet build --no-incremental", ["^dotnet build --no-incremental$"]],
          ["Which word must stand after #if, so that the lines below it are left out of a Release build?", "DEBUG", ["^(#if )?DEBUG$"]],
          ["Which configuration does dotnet pack build, when you do not say?", "Release", ["^[Rr]elease$"]],
          ["Stop at every warning, in this one build only. Type the command.", "dotnet build -warnaserror", ["^dotnet build (--no-incremental )?(--|-|/)warnaserror\\+?( --no-incremental)?$", "^dotnet build (--no-incremental )?(--property:|-p:|/p:)TreatWarningsAsErrors=true( --no-incremental)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].replace(/^(Test|Build|Run)/, "Handle")), params: [v[0]], answer: q[1], accept: q[2], hint: "-c name · --no-incremental · -warnaserror; pack and publish are for others." };
      } },
    "d6b-shared": { title: "Say it once", lesson: "D6.6", concepts: ["shared-build-settings"], kind: "command",
      vary: function (r) {
        var p = pick(r, ["Nullable", "TargetFramework", "TreatWarningsAsErrors"]), d = pick(r, ["src/QuizNight", "src/QuizScoring"]);
        var q = pick(r, [
          ["Name the file, beside the solution, whose settings every project below it gets.", "Directory.Build.props", ["^Directory\\.Build\\.props$"]],
          ["Name the file that holds one version for each package of the solution.", "Directory.Packages.props", ["^Directory\\.Packages\\.props$"]],
          ["Name the file that says which .NET SDK a folder wants.", "global.json", ["^global\\.json$"]],
          ["What did the property " + p + " come to be, in the project in " + d + "? Type the command that asks.", "dotnet msbuild " + d + " -getProperty:" + p, ["^dotnet (msbuild|build) " + d.replace("/", "[/\\\\]") + "/?( \\S+)?? (--|-)getProperty:" + p + "$", "^dotnet (msbuild|build) (--|-)getProperty:" + p + " " + d.replace("/", "[/\\\\]") + "/?$"]],
          ["Add CS1591 to the silent warnings and keep those that are there already. Write what goes between <NoWarn> and </NoWarn>.", "$(NoWarn);CS1591", ["^\\$\\(NoWarn\\) ?[;,] ?(CS)?1591;?$", "^(CS)?1591 ?[;,] ?\\$\\(NoWarn\\);?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(d).join("a folder").split(p).join("X")), params: [p, d], answer: q[1], accept: q[2], hint: "Directory.…props, two of them · global.json · dotnet msbuild path -getProperty:Name · $(Name) is the value so far." };
      } }
  } });
  /* ================================================================
     D6.7 Analyzers, .editorconfig and dotnet format
     ================================================================ */
  K.add({ concepts: {
    "analyzers": { name: "Analyzers", lesson: "D6.7", about: "rules that read the code as it compiles: CA, IDE and package rules, AnalysisMode, severity, a suppression with a reason" },
    "editorconfig-format": { name: ".editorconfig and dotnet format", lesson: "D6.7", about: "one style for editor, build and formatter; sections, --verify-no-changes, a reformat in a commit of its own" }
  } });

  function ini(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }

  lesson("D6.7", {
    notes: [
      page("The problem it solves"),
      "Ben sends you this for *Quiz night*. It compiles, with no warnings. How much would you say about it in a review?",
      cs("src/QuizScoring/Board.cs", C`using System.Text;
using System.Linq;
namespace QuizScoring;

public static class Board
{
    public static int PointsOf(Dictionary<string, int> totals, string team)
    {
        team.Trim();
        if (totals.Count() == 0)
        return 0;
        if ( totals.ContainsKey(team) ) return totals[team];
        return 0;
    }

    public static bool SameTeam(string a,string b)
    {
        String left = a.ToLower();
        return left == b.ToLower();
    }
}`),
      { ul: [
        "Two of the problems are bugs. Line 9 does **nothing**, and lines 18 and 19 go wrong on some people's computers.",
        "The rest is taste: spaces, `String` or `string`, an indent. People can argue about that for an hour and miss line 9.",
        "Both kinds are work for a machine. It reads every line, every time, never gets tired and never sounds rude."
      ] },
      page("Core idea"),
      "An **analyzer** is a rule that reads your code while it compiles, and reports like the compiler does. Some hundreds come with the SDK. Most of them only whisper, until you ask:",
      xml("two more lines in Directory.Build.props (D6.6)", "<AnalysisMode>Recommended</AnalysisMode>\n<EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>"),
      txt("dotnet build: the same file (messages and repeats cut; with D6.6's warnings as errors, each says error)", "Board.cs(9,9): warning CA1806: PointsOf calls Trim but does not use the new string instance that the method returns.\nBoard.cs(10,13): warning CA1829: Use the \"Count\" property instead of Enumerable.Count()\nBoard.cs(12,14): warning CA1854: Prefer a 'TryGetValue' call over a Dictionary indexer access guarded by a 'ContainsKey' check to avoid double lookup\nBoard.cs(18,23): warning CA1304: The behavior of 'string.ToLower()' could vary based on the current user's locale settings.\nBoard.cs(19,16): warning CA1862: Prefer using 'string.Equals(string, StringComparison)' to perform a case-insensitive comparison …"),
      { ul: [
        "Line 9: a string never changes. `Trim` returns a **new** one, and nobody took it.",
        "Line 18: *locale settings* means the country a computer is set to. On one set to Turkish, `\"BINGO QUEENS\".ToLower() == \"bingo queens\"` is **False**: a capital I becomes an ı without its dot."
      ] },
      cs("the file, mended: no warnings, and a third shorter", C`namespace QuizScoring;

public static class Board
{
    public static int PointsOf(Dictionary<string, int> totals, string team)
    {
        return totals.GetValueOrDefault(team.Trim());
    }

    public static bool SameTeam(string a, string b)
    {
        return a.Equals(b, StringComparison.OrdinalIgnoreCase);
    }
}`),
      { h: "Taste goes into a file" },
      "The other half is not right or wrong. It is a choice, and a team should make it **once**. The file `.editorconfig`, beside the solution, holds it, and three programs read it:",
      flow(560, 210, [["e", 100, 105, 130, ".editorconfig", "accent"], ["r", 330, 45, 120, "Rider", "good"], ["b", 330, 105, 120, "dotnet build", "accent2"], ["f", 330, 165, 120, "dotnet format", "text2"]],
        [["e", "r", "text2"], ["e", "b", "text2"], ["e", "f", "text2"]],
        [["marks it as you type", 470, 45], ["warns, or stops", 470, 105], ["changes the file", 470, 165]],
        "One file of choices, three readers. So two people, with two editors, are held to the same style."),
      page("Rules"),
      { h: "Read a rule's name" },
      { table: { head: ["It begins with", "It comes from", "Example"], rows: [
        ["`CS`", "the compiler itself", "`CS8602`, a value may be null"],
        ["`CA`", "the SDK's **quality** rules: bugs, speed, safety", "`CA1806`, a result thrown away"],
        ["`IDE`", "the SDK's **style** rules", "`IDE0161`, a namespace without braces"],
        ["something else", "a package you use", "`xUnit2000`, expected and actual swapped"]
      ] } },
      { ul: [
        "Search for the number, or click the link in the message: Microsoft has a page for each `CA` and `IDE` rule with an example. A `CA` page also says **when it is safe to ignore**.",
        "`CA` rules run in every build. `IDE` rules join a build only with `EnforceCodeStyleInBuild`; without it, style is left to your editor and to `dotnet format`."
      ] },
      { h: "How many rules" },
      { ul: [
        "`AnalysisMode` picks a set: `Default`, `Minimum`, `Recommended`, `All`. With `Default`, Ben's file gives no warning at all.",
        "`Recommended` is a good place to live. `All` also complains about things that are fine in most programs.",
        "The rules belong to the .NET version you target. A new .NET can bring new warnings, on the day you choose to move."
      ] },
      { h: "How loud" },
      "Each rule has a **severity**: `error`, `warning`, `suggestion`, `silent` or `none`. Only `error` stops a build by itself; `warning` does too once warnings are errors (D6.6). `suggestion` shows in the editor only. You set it by the rule's number:",
      ini(".editorconfig", "root = true\n\n[*.cs]\nindent_style = space\nindent_size = 4\ncsharp_style_namespace_declarations = file_scoped:warning\ndotnet_style_predefined_type_for_locals_parameters_members = true:warning\ndotnet_diagnostic.CA1829.severity = error\n\n[tests/**.cs]\ndotnet_diagnostic.CA1707.severity = none"),
      { ul: [
        "`root = true`: stop looking for more of these files in the folders above.",
        "`[*.cs]` opens a **section**: the lines below it count for files with that pattern. `[tests/**.cs]` means every C# file somewhere below `tests`.",
        "If two sections fit a file, the **later** line wins. If two `.editorconfig` files say something about it, the one **nearer** to the code wins.",
        "`option = choice:severity` sets a style and how loud it is, in one line.",
        "Tests need the exception: `CA1707` dislikes underscores in names, and `Two_teams_can_share_the_win` is a good name for a test."
      ] },
      page("Variations"),
      { h: "Let the machine mend it" },
      txt("dotnet format --verify-no-changes: what is not as agreed?", "Board.cs(11,9): error WHITESPACE: Fix whitespace formatting. Insert '\\s\\s\\s\\s'.\nBoard.cs(12,13): error WHITESPACE: Fix whitespace formatting. Delete 1 characters.\nBoard.cs(12,38): error WHITESPACE: Fix whitespace formatting. Delete 1 characters.\nBoard.cs(16,42): error WHITESPACE: Fix whitespace formatting. Insert '\\s'.\nBoard.cs(18,9): warning IDE0049: Name can be simplified\nBoard.cs(10,13): error CA1829: Use the \"Count\" property instead of Enumerable.Count()"),
      txt("dotnet format, and what it changed", "$ dotnet format\n$ git diff -U0\n-        if (totals.Count() == 0)\n-        return 0;\n-        if ( totals.ContainsKey(team) ) return totals[team];\n+        if (totals.Count == 0)\n+            return 0;\n+        if (totals.ContainsKey(team)) return totals[team];\n-    public static bool SameTeam(string a,string b)\n+    public static bool SameTeam(string a, string b)\n-        String left = a.ToLower();\n+        string left = a.ToLower();"),
      { table: { head: ["Command", "Does"], rows: [
        ["`dotnet format`", "everything below, for the whole solution"],
        ["`dotnet format whitespace`", "indents and spaces only"],
        ["`dotnet format style`", "`IDE` rules at warning or above, by `.editorconfig`"],
        ["`dotnet format analyzers`", "`CA` and package rules at warning or above, by `.editorconfig`"],
        ["`dotnet format --verify-no-changes`", "changes nothing; the exit code is not 0 if it has something to report (D6.8 needs that)"],
        ["`--include src/QuizScoring/Board.cs`", "that file only"]
      ] } },
      { h: "Rules that come in a package" },
      "Some libraries bring analyzers for their own use. xUnit does, and you never asked:",
      txt("Assert.Equal(1, winners.Count) and Assert.Equal(Scores.Total([9, 8, 7]), 24)", "warning xUnit2013: Do not use Assert.Equal() to check for collection size. Use Assert.Single instead.\nwarning xUnit2000: The literal or constant value 24 should be passed as the 'expected' argument in the call to 'Assert.Equal(expected, actual)'"),
      "Swapped arguments pass just as well. But on the day the test fails, it says *expected 25, actual 24*, and sends you to the wrong place.",
      { h: "When the rule is wrong" },
      "Rules are for most code, not all. Then switch it off **as narrowly as you can**, and say why:",
      cs("for two lines, with a reason", C`#pragma warning disable CA1304, CA1311 // shown to people in the room, in their own language
        return text.ToUpper();
#pragma warning restore CA1304, CA1311`),
      { table: { head: ["It is wrong here because", "Switch it off"], rows: [
        ["these lines are special", "`#pragma warning disable … restore`, with a comment"],
        ["this kind of file is special", "a section in `.editorconfig`, such as `[tests/**.cs]`"],
        ["we never want it", "`severity = none` under `[*.cs]`, with a `#` comment"]
      ] } },
      { h: "An old project with 400 warnings" },
      { ol: [
        "Format first, in a commit that does **nothing else**: `dotnet format`, build, test, commit.",
        "Write that commit's full id into a file `.git-blame-ignore-revs`. `git config blame.ignoreRevsFile .git-blame-ignore-revs` makes `git blame` (D6.1) look past it, and GitHub's blame page does so by itself.",
        "Turn on `Recommended`. Set the rules that shout most to `suggestion`, and take one back each week.",
        "Turn on warnings as errors when the count is 0, and it stays 0."
      ] },
      { h: "In Rider" },
      { ul: [
        "Wavy lines are analyzers at work. **Alt+Enter** on one offers the fix; Rider has many rules of its own as well.",
        "**Code → Reformat Code** follows `.editorconfig`, and so does your typing.",
        "Rider can make the file from your present settings: **Settings → Editor → Code Style**, then the export to `.editorconfig`."
      ] },
      page("Under the hood"),
      { ul: [
        "The compiler turns text into a tree: *this is a call, to this method, and its result is not used*. Analyzers walk that tree. So `CA1806` is not fooled by a line break or by a comment that says `Trim()`.",
        "A small one can work on plain text, to show the shape. It misses a lot, and the real ones do not:"
      ] },
      run("d6b-analyzer", "A rule in eight lines", C`List<string> code =
[
    "string name = line.Trim();",
    "name.ToLower();",
    "  name.Replace(\"_\", \" \");",
    "return name;"
];
List<string> methods = ["Trim", "ToLower", "ToUpper", "Replace"];

for (int i = 0; i < code.Count; i++)
{
    string line = code[i].Trim();
    if (line.Contains('=') || line.StartsWith("return")) continue;     // the result is used
    foreach (string method in methods)
        if (line.Contains($".{method}("))
            Console.WriteLine($"Names.cs({i + 1}): warning MY001: {method}'s new string is lost");
}`),
      { ul: [
        "`dotnet format` uses the same rules. Some of them carry a **fix**, a piece of code that rewrites the tree; the formatter runs those and saves the file.",
        "A rule without a safe fix can only tell you. Nothing can guess where the result of `Trim` should go."
      ] },
      page("Pitfalls"),
      { h: "The formatter says nothing, the build still warns" },
      { ul: [
        "`dotnet format` left `CA1806`, `CA1304` and `CA1854` alone, and its exit code was 0.",
        "The formatter goes by `.editorconfig`, and does not know what `AnalysisMode` made a warning. A line there, such as `dotnet_diagnostic.CA1806.severity = warning`, makes it look.",
        "Then it mends `CA1854`. For the other two it can only report: they have no fix to run. For one time only: `dotnet format analyzers --diagnostics CA1854 --severity info`.",
        "So check both, always: the build **and** the format."
      ] },
      { h: "A typing slip in .editorconfig" },
      "`dotnet_diagnostic.CA1304.severty = none` changes nothing and says nothing. An unknown line is skipped. After an edit, look whether the warning really went.",
      { h: "A style rule that the build never mentions" },
      "`IDE0049` (`String` or `string`) was found by `dotnet format`, and not by the build, though the severity was `warning`. A handful of style rules are too slow for a build. That is one more reason to run `dotnet format --verify-no-changes`.",
      { h: "Unused usings — IDE0005" },
      txt("dotnet_diagnostic.IDE0005.severity = warning, and dotnet build", "CSC : warning EnableGenerateDocumentationFile: Set MSBuild property 'GenerateDocumentationFile' to 'true' in project file to enable IDE0005 (Remove unnecessary usings/imports) on build"),
      "An odd condition, but the message says what to do. D6.9 wants that property for a package anyway.",
      { h: "Obeying without reading" },
      "The quickest way to be rid of a warning is often wrong. `_ = team.Trim();` silences `CA1806`, and the spaces are still there. Ask first what the rule is afraid of.",
      { h: "Reformatting inside another change" },
      "A pull request with one mended line and 300 moved ones cannot be reviewed. Set Rider to reformat only the lines you touched, or give the formatting a commit of its own.",
      page("Choosing"),
      { table: { head: ["You want", "Use"], rows: [
        ["to hear about likely bugs", "`AnalysisMode` `Recommended`, warnings as errors"],
        ["everybody's code to look alike", "`.editorconfig` and `dotnet format`"],
        ["spaces and names out of reviews", "`--verify-no-changes` on every push (D6.8)"],
        ["a rule for one library's use", "a package's analyzers"],
        ["to know if the program does the right thing", "tests. No analyzer knows what you meant"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D6.6 the shared file, and warnings as errors; D6.5 reviews, which now have room for what matters; D6.1 blame.",
        "**Next:** D6.8 runs both checks on every push. The project asks for zero warnings.",
        "**Tests** (B.3, and unit 10 in earnest) catch what no rule can: a program that is tidy and wrong."
      ] },
      page("Good practice"),
      { ul: [
        "Start a project with both on. The first warning is then about your last ten lines.",
        "Take a known style, such as `dotnet new editorconfig`, and change little. Any style that is kept beats the perfect one that is discussed.",
        "Every suppression has a reason beside it. If you cannot write the reason, mend the code.",
        "A remark you make in two reviews can become a rule."
      ] },
      page("Practise"),
      { ul: [
        "**Turn it on.** In a project of yours, set `AnalysisMode` to `Recommended` and build. Pick three warnings, read their pages, and decide for each: mend, or switch off with a reason.",
        "**Make it break.** Write `name.Trim();` and a method with a bad indent. What does the build say? What does `dotnet format --verify-no-changes` say?",
        "**One commit.** Run `dotnet format` on an old project of yours, look at `git diff --stat`, and commit it alone."
      ] },
      page("Quick reference"),
      ini(".editorconfig: a small one that is enough", "root = true\n\n[*.cs]\nindent_style = space\nindent_size = 4\ncsharp_style_namespace_declarations = file_scoped:warning\n\n[tests/**.cs]\n# names of tests are sentences\ndotnet_diagnostic.CA1707.severity = none"),
      sh("the commands", "dotnet new editorconfig                   # a long one, with every option\ndotnet format                             # mend\ndotnet format --verify-no-changes         # only check\ndotnet format analyzers --diagnostics CA1854 --severity info\ndotnet build -warnaserror"),
      { ul: [
        "In `Directory.Build.props`: `AnalysisMode` `Recommended`, `EnforceCodeStyleInBuild` `true`.",
        "`CA` quality, `IDE` style, `CS` the compiler. Loudness: `error`, `warning`, `suggestion`, `silent`, `none`.",
        "Switch off narrowly, with a reason."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["`CA1806`", "a method's result is thrown away"],
        ["`CA1304`, `CA1311`", "the answer depends on the computer's country"],
        ["`error WHITESPACE`", "`dotnet format` would change this line"],
        ["`xUnit2000`", "expected comes first, actual second"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string team = "  foxes ";

team.Trim();                    // CA1806 points here
Console.WriteLine(team.Length);

string tidy = team.Trim();
tidy.ToUpper();                 // and here
Console.WriteLine(tidy);`, why: "A string never changes. Trim and ToUpper hand back a new one, and where nobody takes it, nothing has happened.", concepts: ["analyzers"] },
        { id: "p2", src: C`// .editorconfig, line by line: [pattern] and what it says about CA1707
List<(string start, string severity)> sections =
[
    ("", "warning"),            // [*.cs]
    ("tests/", "none"),         // [tests/**.cs]
    ("tests/old/", "suggestion")
];

foreach (string file in new[] { "src/Board.cs", "tests/BoardTests.cs", "tests/old/T1.cs" })
{
    string found = "";
    foreach (var (start, severity) in sections)
        if (file.StartsWith(start)) found = severity;
    Console.WriteLine(found);
}`, why: "Every section that fits is read, in order, and the last one that says something wins.", concepts: ["editorconfig-format"] }
      ],
      fill: [
        { id: "f1", q: "A formatter with a --verify-no-changes of its own. It counts the lines that are not as agreed: every indent is a multiple of four spaces. Fill the gap with the test for a bad line.", src: C`List<string> lines = ["class Board", "{", "    int a;", "   int b;", "        int c;", "      }", "  }"];

int wrong = 0;
foreach (string line in lines)
{
    int indent = line.Length - line.TrimStart().Length;
    if (@@) wrong++;
}
Console.WriteLine($"{wrong} lines to mend, exit code {(wrong == 0 ? 0 : 2)}");`, answer: "indent % 4 != 0", out: "3 lines to mend, exit code 2", why: "Three, six and two spaces are not multiples of four. The exit code is how another program learns the result.", concepts: ["editorconfig-format"] }
      ]
    },
    flashcards: [
      ["What is an analyzer in .NET?", "A rule that reads your code as it compiles, and reports a warning or an error as the compiler does."],
      ["What do the prefixes CS, CA and IDE tell you about a warning?", "CS is the compiler, CA the SDK's quality rules, IDE its style rules. Other letters mean a package's rules."],
      ["What does AnalysisMode set to Recommended do?", "Turns many more of the SDK's quality rules into build warnings than the default does."],
      ["What is an .editorconfig file for?", "It holds a project's style and how loud each rule is. The editor, the build and dotnet format all read it."],
      ["Two sections of .editorconfig fit the same file and disagree. Which counts?", "The later one."],
      ["What does dotnet format --verify-no-changes do?", "Changes nothing, lists what is not as agreed, and ends with an exit code other than 0 if there is anything."],
      ["Why is a lone line name.Trim(); a bug?", "Strings never change. Trim returns a new string, and here nobody keeps it."],
      ["Why compare names with OrdinalIgnoreCase and not with ToLower?", "ToLower follows the computer's language settings, so the same comparison can be false on another machine."],
      ["How do you silence one rule for two lines, and what else do you write?", "#pragma warning disable and restore around them, with the reason in a comment."]
    ],
    quiz: [
      { q: "`dotnet format --verify-no-changes` ends with 0, and the build still shows `CA1806`. How can that be?", opts: ["the build used an old `.editorconfig`", "the formatter does not go by `AnalysisMode`", "`CA1806` is a style rule, and so not in the build", "the formatter needs `-c Release` to see it"], ans: 1, why: "It goes by .editorconfig. Only AnalysisMode made this rule a warning, so only the build speaks of it." },
      { q: "Which of these can an analyzer find for you?", opts: ["the bonus should be 5 points, not 3", "the winner is printed before the scores", "a result that nobody uses", "a tie should give two winners"], ans: 2, why: "Rules see how code is written. What the program ought to do is for tests, and for people." },
      { q: "A rule complains about underscores, and your tests have them in every name. What is best?", opts: ["rename every test, as the rule asks", "set it to `none` in a section for `tests`", "write a `#pragma` into each test file", "go back to `AnalysisMode` `Default`"], ans: 1, why: "The exception fits one kind of file, so it belongs in one section, and the rule stays on elsewhere." },
      { q: "You bring in `dotnet format` on an old project. It changes 90 files. How do you commit?", opts: ["together with your next feature", "in a commit that holds nothing else", "one file at a time, as you touch them", "not at all: leave the files changed"], ans: 1, why: "A pure reformat can be skipped by a reviewer and by git blame; mixed in, it hides the real change." },
      { q: "`Assert.Equal(Scores.Total(rounds), 24)` passes. Why does xUnit warn?", opts: ["a failure would name the wrong value", "the test may pass when it should fail", "24 must be a constant with a name", "`Total` is called too late in the test"], ans: 0, why: "The first argument is called expected in the message, so it would say that 25 was wanted and 24 was found." }
    ]
  });

  K.add({ cards: {
    "d6b-analyzers": { title: "Who is speaking?", lesson: "D6.7", concepts: ["analyzers"], kind: "command",
      vary: function (r) {
        var id = pick(r, ["CA1806", "CA1304", "CA1829"]), m = pick(r, ["Trim", "ToLower", "Replace"]);
        var q = pick(r, [
          ["Which AnalysisMode turns many more quality rules into warnings, without turning on all of them?", "Recommended", ["^[Rr]ecommended$"]],
          ["Write the .editorconfig line that switches the rule " + id + " off.", "dotnet_diagnostic." + id + ".severity = none", ["^dotnet_diagnostic\\." + id + "\\.severity ?= ?none$"]],
          ["Write the .editorconfig line that makes the rule " + id + " stop the build.", "dotnet_diagnostic." + id + ".severity = error", ["^dotnet_diagnostic\\." + id + "\\.severity ?= ?error$"]],
          ["Write the line that silences " + id + " from here on in a C# file.", "#pragma warning disable " + id, ["^# ?pragma warning disable " + id + "( //.*)?$"]],
          ["A lone name." + m + "(); is reported. Mend it, so that name holds the new text. (Arguments of " + m + " left out.)", "name = name." + m + "();", ["^name = name\\." + m + "\\(( ?|\\.\\.\\.|…)\\) ?;$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(id).join("a rule").split(m).join("Method")), params: [id, m], answer: q[1], accept: q[2], hint: "dotnet_diagnostic.ID.severity = … · #pragma warning … · Default, Minimum, …, All · a string never changes." };
      } },
    "d6b-format": { title: "Settle the style", lesson: "D6.7", concepts: ["editorconfig-format"], kind: "command",
      vary: function (r) {
        var f = pick(r, ["Board.cs", "Scores.cs", "Program.cs"]), n = pick(r, [2, 4]);
        var q = pick(r, [
          ["Check that the code is as agreed, and change nothing. Type the command.", "dotnet format --verify-no-changes", ["^dotnet format --verify-no-changes$"]],
          ["Mend the style of the whole solution in this folder. Type the command.", "dotnet format", ["^dotnet format$"]],
          ["Mend indents and spaces only, and leave the other rules alone. Type the command.", "dotnet format whitespace", ["^dotnet format whitespace$"]],
          ["Mend the style of the one file " + f + ". Type the command.", "dotnet format --include " + f, ["^dotnet format --include (\\./)?" + f.replace(".", "\\.") + "$"]],
          ["Write the .editorconfig line for an indent of " + n + " spaces.", "indent_size = " + n, ["^indent_size ?= ?" + n + "$"]],
          ["Write the heading of an .editorconfig section for all C# files.", "[*.cs]", ["^\\[(\\*\\*/)?\\*\\.(cs|\\{cs\\})\\]$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(f).join("a file").split(" " + n + " ").join(" n ")), params: [f, n], answer: q[1], accept: q[2], hint: "dotnet format, with whitespace, --include or --verify-no-changes · indent_size · [pattern]." };
      } }
  } });
  /* ================================================================
     D6.8 Checks on every push: GitHub Actions
     ================================================================ */
  K.add({ concepts: {
    "ci-workflow": { name: "A workflow file", lesson: "D6.8", about: "on, jobs, runs-on, steps, uses and run; a clean machine, exit codes, a matrix, permissions, secrets" },
    "ci-failures": { name: "Reading a failed run", lesson: "D6.8", about: "the first red step, the first error, the same commands in a fresh clone; not committed, capitals, country settings" }
  } });

  function yml(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }

  lesson("D6.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Ben adds a line to *Quiz night*: say when it is a tie. He builds. He runs it. He commits and pushes.",
        "Aya pulls, and nothing works:"
      ] },
      txt("Ben's machine, then a fresh clone of what he pushed", "$ dotnet build\nBuild succeeded.\n\n$ dotnet build\nsrc/QuizNight/Program.cs(9,19): error CS0103: The name 'Ties' does not exist in the current context\nBuild FAILED."),
      { ul: [
        "`Ties` is a class in a new file, `Ties.cs`. Ben has the file. He forgot `git add`.",
        "**\"It works on my machine\"** was true, and no use. His machine holds things that the repository does not.",
        "Nobody can remember to try a fresh clone each time. So let a machine do it, for every push: get the code, build it, test it, say yes or no."
      ] },
      "That habit is called **continuous integration**, CI for short. GitHub's own service for it is **GitHub Actions**.",
      page("Core idea"),
      "You describe the work in a file in the repository. This is all of it:",
      yml(".github/workflows/ci.yml", "name: ci\n\non:\n  push:\n    branches: [main]\n  pull_request:\n\npermissions:\n  contents: read\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - uses: actions/setup-dotnet@v6\n        with:\n          dotnet-version: 10.0.x\n      - run: dotnet restore\n      - run: dotnet build --no-restore -c Release\n      - run: dotnet format --no-restore --verify-no-changes\n      - run: dotnet test --no-build -c Release"),
      flow(570, 150, [["p", 60, 60, 90, "your push", "accent2"], ["m", 190, 60, 120, "a new machine", "accent"], ["c", 320, 60, 90, "the code", "text2"], ["t", 440, 60, 100, "four checks", "text2"], ["r", 530, 120, 60, "✓ or ✗", "good"]],
        [["p", "m", "text2"], ["m", "c", "text2"], ["c", "t", "text2"], ["t", "r", "good"]],
        [["nothing on it yet", 190, 26], ["only what is committed", 320, 26], ["the machine is thrown away afterwards", 250, 124]],
        "Every push gets a machine of its own, which has never seen your project. What works there works from the repository alone."),
      { ul: [
        "Commit the file and push. The page **Actions** of your repository shows the run, and the pull request (D6.5) shows its result: a green tick or a red cross.",
        "There is no trick in it. The four `run` lines are commands you know, and you can type them yourself."
      ] },
      page("Rules"),
      { h: "The file is YAML" },
      { ul: [
        "`name: value` is a pair. **Indent** says what belongs to what: `branches` belongs to `push`, `push` belongs to `on`.",
        "`- ` begins an item of a list. `steps` is a list of six.",
        "Spaces only. A tab is an error. Two spaces a level is the custom.",
        "The folder must be `.github/workflows`, with the dot. The file's name is up to you, with `.yml` or `.yaml` at the end."
      ] },
      { h: "What each part says" },
      { table: { head: ["Key", "Says"], rows: [
        ["`on`", "**when**: a push to `main`; a pull request, opened or changed"],
        ["`permissions`", "what the run may do with your repository. Reading is enough here"],
        ["`jobs`", "the pieces of work. Each job gets its own machine; several run side by side"],
        ["`runs-on`", "which machine: `ubuntu-latest` (Linux), `windows-latest`, `macos-latest`"],
        ["`steps`", "what to do, in order, on that machine"],
        ["`uses`", "a step somebody else wrote: an **action**, with its version after `@`"],
        ["`run`", "a command, as in your terminal"]
      ] } },
      { ul: [
        "`actions/checkout` puts your code on the machine. Without it, the folder is empty.",
        "`actions/setup-dotnet` installs the SDK you name. `10.0.x` means the newest 10.0.",
        "`@v7` and `@v6` were the newest in December 2026. Look at the action's own page on GitHub before you copy a number from a lesson."
      ] },
      { h: "Yes or no: the exit code" },
      { ul: [
        "Every command ends with a number. **0 is good; anything else is bad.** `dotnet build` and `dotnet test` end with 1 when something failed, `dotnet format --verify-no-changes` with 2.",
        "After the first bad number the job is red, and the steps below it are skipped. (A step can ask to run all the same, with `if: always()`: Variations.) That is the entire rule:"
      ] },
      run("d6b-steps", "A job, in C#", C`List<(string step, int exitCode)> steps =
[
    ("dotnet restore", 0),
    ("dotnet build", 0),
    ("dotnet format --verify-no-changes", 2),
    ("dotnet test", 0)
];

bool failed = false;
foreach (var (step, exitCode) in steps)
{
    if (failed) { Console.WriteLine($"skipped  {step}"); continue; }
    if (exitCode == 0) Console.WriteLine($"ok       {step}");
    else
    {
        Console.WriteLine($"FAILED   {step}");
        Console.WriteLine($"         Error: Process completed with exit code {exitCode}.");
        failed = true;
    }
}
Console.WriteLine(failed ? "job: red" : "job: green");`),
      { ul: [
        "So the order matters. Put the quick checks first: no tests are run for code that does not build.",
        "`--no-restore` and `--no-build` say: the step before did that already."
      ] },
      { h: "What a pull request tests" },
      "Not your branch alone. GitHub makes a trial merge of your branch and `main`, and checks **that**. So it finds the clean merge that does not work (D6.2). With a **conflict** there is no trial merge, and no run until you have solved it.",
      page("Variations"),
      { h: "Read a red run" },
      { ol: [
        "On the pull request, press **Details** beside the red cross. The failed step opens by itself.",
        "Go to the **first** error, not the last. One missing file can give twenty errors further down.",
        "Read it as you would at home: file, line, code, message (B.2). The run's front page repeats the compiler's errors.",
        "Do the same at home, in a fresh clone. If it fails there too, you can mend it without waiting for GitHub."
      ] },
      sh("the same as the machine does, next to your own folder", "git clone . ../fresh\ncd ../fresh\ndotnet restore\ndotnet build --no-restore -c Release\ndotnet test --no-build -c Release\necho $?          # the exit code; in PowerShell: $LASTEXITCODE"),
      "`git clone .` copies what is **committed**, and nothing else. It is the quickest answer to *but it works here*.",
      { h: "On three systems" },
      yml("one job becomes three", "jobs:\n  test:\n    strategy:\n      fail-fast: false\n      matrix:\n        os: [ubuntu-latest, windows-latest, macos-latest]\n    runs-on: ${{ matrix.os }}"),
      { ul: [
        "A **matrix** runs the same steps once for each value. `${{ … }}` is replaced by GitHub before the step starts.",
        "`fail-fast: false` lets the others finish, so that you see whether it fails on one system or on all.",
        "Worth it for a library that strangers use. For a program only you run, one is plenty."
      ] },
      { h: "Other moments to start" },
      yml("by hand, and every Monday at six in the morning (UTC)", "on:\n  workflow_dispatch:\n  schedule:\n    - cron: \"0 6 * * 1\""),
      "`workflow_dispatch` puts a **Run workflow** button on the Actions page. Both work only once the file is on `main`. A weekly run tells you when the world has changed though your code has not: a new SDK, a package with a hole in it.",
      { h: "Keep something from the run" },
      yml("the test results, even when the tests failed", "      - run: dotnet test --no-build -c Release --logger trx --results-directory results\n      - uses: actions/upload-artifact@v7\n        if: always()\n        with:\n          name: test-results\n          path: results"),
      "The machine is wiped, so ask for what you want to keep. It appears at the bottom of the run's page as a download. D6.9 will keep a package this way.",
      { h: "Which SDK?" },
      "If you have a `global.json` (D6.6), do not say it twice: write `global-json-file: global.json` in place of `dotnet-version`.",
      { h: "Make it count" },
      { ul: [
        "A red cross only informs. In the rule for `main` (D6.5) tick **Require status checks to pass**, and pick `test`: then a red pull request cannot be merged.",
        "Runs are free for public repositories. A private one has a monthly allowance; your account's billing page shows what is left."
      ] },
      page("Under the hood"),
      { ul: [
        "The machine is a virtual one, made for this job and deleted after it. It has Git, .NET and many other tools on it already, in versions that change without asking you. That is why you name your SDK.",
        "GitHub sets the environment variable `CI` to `true` there, so a script can ask where it is running.",
        "An action is a repository. `actions/checkout@v7` means: the code at the tag `v7` of `github.com/actions/checkout`. Tags can be moved (D6.1), so `@v7` gets small mends by itself, and careful teams write a full commit id for actions by strangers.",
        "You get a token for the run, `GITHUB_TOKEN`, so that `checkout` can read a private repository. `permissions` cuts it down. With `contents: read` even a bad action could not push."
      ] },
      page("Pitfalls"),
      { h: "Capitals that do not match" },
      txt("File.ReadLines(\"Teams.txt\"), and the file is teams.txt", "on a Mac or Windows:   Foxes 24\non Linux:              Unhandled exception. System.IO.FileNotFoundException: Could not find file '…/quiz-night/Teams.txt'."),
      "Windows and most Macs take either spelling. Linux does not. Git remembers the spelling of the first commit, so rename with `git mv`. A path with `\\` in it fails there too: write `/`, which .NET takes on every system.",
      { h: "A test that knows where you live" },
      txt("the date on the poster: passes at home, fails on the machine", "Expected: \"Quiz night, 24/12/2026\"\nActual:   \"Quiz night, 12/24/2026\""),
      "`ToShortDateString` follows the country the computer is set to. Say the format yourself: `date.ToString(\"yyyy-MM-dd\")` (5.9). To see it at home, on a Mac or Linux: `DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1 dotnet test`.",
      { h: "Tested before it was built" },
      "`dotnet test --no-build` looks in `bin/Debug`, for it was not told otherwise. Nothing is there, and all it says is that *the argument* `…/QuizScoring.Tests.dll` *is invalid*. At home it is worse: an old Debug build may lie there, and be tested. If you built with `-c Release`, every later step needs `-c Release` too.",
      { h: "The file is not a workflow" },
      txt("what a YAML reader says to three small slips", "a tab:            found character that cannot start any token\none space more:   did not find expected '-' indicator while parsing a block collection\na colon in text:  mapping values are not allowed in this context"),
      { ul: [
        "GitHub shows *Invalid workflow file* with a line number, and no steps at all. Rider marks it while you type.",
        "Quote a text with a colon and a space in it: `- run: 'echo \"Done: all\"'`. Quote versions such as `\"1.10\"`: without quotes that is a number, and becomes 1.1."
      ] },
      { h: "Nothing runs" },
      "Look at `on` first: this file says `push` to `main` only. A push to another branch starts nothing until there is a pull request, and a pull request with a conflict starts nothing either. And check the folder's name, dot and all.",
      { h: "A password in the file" },
      { ul: [
        "The file is as public as the repository. Put a key under **Settings → Secrets and variables → Actions**, and write `${{ secrets.NUGET_KEY }}`.",
        "GitHub blanks the value out in the log. It cannot blank out what you cut in two or turn round, so never print one.",
        "A pull request from a **fork** gets no secrets. Good: otherwise anybody could write a step that posts them."
      ] },
      { h: "Red, press again, green" },
      "**Re-run failed jobs** is for a network that hiccuped. If a test goes red and green by itself, it is broken, and soon nobody believes the red one. D5.8 is about such tests.",
      page("Choosing"),
      { table: { head: ["Situation", "Do"], rows: [
        ["your first project on GitHub", "the file above, as it is"],
        ["a library for others", "add the matrix"],
        ["it takes over ten minutes", "split it into two jobs, which run side by side"],
        ["it needs a key", "a secret, and `permissions` as small as can be"],
        ["you keep forgetting to format", "it is in the file already; run it at home before the push"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.2 the four commands; D6.5 the pull request it reports to; D6.6 `-c Release` and warnings as errors; D6.7 `--verify-no-changes`.",
        "**Next:** D6.9 packs a library, and can do it here. The project asks for a green run.",
        "**Elsewhere:** GitLab, Azure DevOps and others have the same idea, with other names for the keys. D5.6's API tests run in such a job unchanged."
      ] },
      page("Good practice"),
      { ul: [
        "Add the file in the first week, while the project is small and green.",
        "Keep `main` green. When it is red, mending it comes before new work.",
        "The file only calls commands that you can also run at home. A clever workflow can only be mended by pushing, again and again.",
        "Look now and then at the versions of your actions. A file `.github/dependabot.yml` can make GitHub send you a pull request for a new one."
      ] },
      page("Practise"),
      { ul: [
        "**First green.** Put the file into a repository of yours, on a branch, and open a pull request. Find the four commands in the log.",
        "**First red.** On the same branch, add an extra space before a `(` and push. Which step fails? Mend it with `dotnet format`.",
        "**Forget a file.** Write a class in a new file, use it, commit only the use. Find it with `git clone .`, before GitHub does."
      ] },
      page("Quick reference"),
      yml("the smallest useful ci.yml", "name: ci\non:\n  push:\n    branches: [main]\n  pull_request:\npermissions:\n  contents: read\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - uses: actions/setup-dotnet@v6\n        with:\n          dotnet-version: 10.0.x\n      - run: dotnet build -c Release\n      - run: dotnet test --no-build -c Release"),
      { ul: [
        "It lies in `.github/workflows/`. Spaces, never tabs.",
        "Exit code 0 goes on; anything else is red, and the rest is skipped.",
        "Red? First red step, first error, fresh clone."
      ] },
      { table: { head: ["You see", "Think of"], rows: [
        ["`CS0103`, `CS0246`, only there", "a file that was never added"],
        ["`FileNotFoundException`, only there", "capitals, or `\\` in a path"],
        ["a date or a decimal comma differs", "country settings"],
        ["Invalid workflow file", "a tab, an indent, a colon"],
        ["Process completed with exit code 2", "`dotnet format`: run it, commit"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`string[] systems = ["ubuntu-latest", "windows-latest"];
string[] versions = ["9.0.x", "10.0.x"];

int jobs = 0;
foreach (string os in systems)
    foreach (string dotnet in versions)
    {
        if (os == "windows-latest" && dotnet == "9.0.x") continue;     // an exclude in the matrix
        jobs++;
        Console.WriteLine($"test ({os}, {dotnet})");
    }
Console.WriteLine(jobs);`, why: "A matrix with two lists makes a job for each pair, two times two. One pair is excluded, so three machines start.", concepts: ["ci-workflow"] },
        { id: "p2", src: C`List<string> log =
[
    "Restored src/QuizNight/QuizNight.csproj",
    "Program.cs(9,19): error CS0103: The name 'Ties' does not exist in the current context",
    "Program.cs(12,5): error CS1061: 'object' does not contain a definition for 'Count'",
    "Build FAILED.",
    "Error: Process completed with exit code 1."
];

foreach (string line in log)
{
    int at = line.IndexOf("error CS");
    if (at < 0) continue;
    Console.WriteLine(line.Substring(at + 6, 6));
    break;
}`, why: "The first error is the one to read; the second may be only its echo. The last line of the log says that it failed and never why.", concepts: ["ci-failures"] }
      ],
      fill: [
        { id: "f1", q: "Which files does the program need that a fresh clone will not have? Fill the gap.", src: C`List<string> committed = ["Program.cs", "Scores.cs", "teams.txt"];
List<string> needed = ["Program.cs", "Ties.cs", "Scores.cs", "Teams.txt"];

foreach (string file in needed)
    if (@@) Console.WriteLine($"missing: {file}");`, answer: "!committed.Contains(file)", out: "missing: Ties.cs\nmissing: Teams.txt", why: "Contains compares letter by letter, capitals included, as Linux does. teams.txt is there and Teams.txt is not.", concepts: ["ci-failures"] }
      ]
    },
    flashcards: [
      ["What is continuous integration (CI)?", "A machine gets the code after every push, builds it, tests it and reports whether it is good."],
      ["Where does a GitHub Actions workflow file live?", "In the repository, in the folder .github/workflows, as a .yml file."],
      ["In a workflow file, how do uses and run differ?", "uses runs an action somebody wrote, with a version after @. run runs a command, as in your terminal."],
      ["How does a CI job know that a command failed?", "By its exit code: 0 is good, anything else is bad and ends the job."],
      ["Why does a build pass on your machine and fail in CI?", "The clean machine has only what is committed. Think of a file never added, capitals in a name, or country settings."],
      ["A CI run is red. What do you read first?", "The first error in the first red step. The later ones are often its echo."],
      ["How do you try, at home, what a clean machine sees?", "git clone . into a new folder, and run the same commands there."],
      ["What does a matrix do in a workflow?", "Runs the same job once for each value, such as each operating system."],
      ["Where does a key go that a workflow needs?", "Into the repository's secrets. The file says ${{ secrets.NAME }}, and never the key itself."]
    ],
    quiz: [
      { q: "`dotnet build` passes on your machine. In CI it says `CS0246`: a class of yours cannot be found. What is most likely?", opts: ["the machine has an older .NET", "the class's file was never committed", "the class must be made `public`", "CI builds the projects in another order"], ans: 1, why: "The clean machine has only the repository. Run git status, or git clone . and build there." },
      { q: "The job has the steps restore, build, format, test. Format ends with exit code 2. What happens to test?", opts: ["it is skipped, and the job is red", "it runs, and the job is red", "it runs, and decides the colour", "it waits for you to press a button"], ans: 0, why: "The first exit code that is not 0 ends the job, and later steps are skipped." },
      { q: "You push to the branch `ties`, and no run starts. The file says `push: branches: [main]` and `pull_request:`. What now?", opts: ["rename the file to `ties.yml`", "push the same commit once more", "open a pull request for `ties`", "add `ties` to `permissions`"], ans: 2, why: "A push starts a run for main only; other branches are checked once there is a pull request." },
      { q: "A stranger's pull request from a fork needs your `secrets.NUGET_KEY` to pass. It is empty there. Why?", opts: ["the key has run out", "GitHub had to blank it in the log", "the workflow has a slip in the name", "forks get no secrets, so none can be stolen"], ans: 3, why: "Anybody can change the workflow in a fork, so a secret there would be a secret for everyone." },
      { q: "`dotnet build -c Release` is followed by `dotnet test --no-build`. The test step says that `QuizScoring.Tests.dll` is invalid. Why?", opts: ["the test step looks for a Debug build", "tests cannot run on a Release build", "`--no-build` also deletes the last build", "the restore step was left out"], ans: 0, why: "Without -c the command means Debug, and nobody built that. Give every step the same configuration." }
    ]
  });

  K.add({ cards: {
    "d6b-workflow": { title: "Write the workflow", lesson: "D6.8", concepts: ["ci-workflow"], kind: "command",
      vary: function (r) {
        var os = pick(r, [["Linux", "ubuntu"], ["Windows", "windows"], ["macOS", "macos"]]), n = pick(r, ["NUGET_KEY", "MAIL_KEY", "API_KEY"]);
        var q = pick(r, [
          ["Write the workflow line that picks GitHub's newest " + os[0] + " machine for a job.", "runs-on: " + os[1] + "-latest", ["^runs-on: \\[?" + os[1] + "-latest\\]?$"]],
          ["Write the step that puts your repository's code on the machine. (Version 7 of the action.)", "- uses: actions/checkout@v7", ["^(- )?uses: [\"']?actions/checkout@v7[\"']?$"]],
          ["Write the step that runs the tests of a Release build that an earlier step has made.", "- run: dotnet test --no-build -c Release", ["^(- )?run: dotnet test --no-build (-c|--configuration) Release$", "^(- )?run: dotnet test (-c|--configuration) Release --no-build$"]],
          ["In which folder of the repository do workflow files live?", ".github/workflows", ["^/?\\.github/workflows/?$"]],
          ["Write the expression that stands for the secret " + n + " in a workflow.", "${{ secrets." + n + " }}", ["^\\$\\{\\{ ?secrets\\." + n + " ?\\}\\}$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(n).join("X").split(" " + os[0]).join("")), params: [os[0], n], answer: q[1], accept: q[2], hint: "runs-on · uses: owner/action@version · run: command · ${{ secrets.NAME }} · a folder that begins with a dot." };
      } },
    "d6b-red": { title: "Why is it red?", lesson: "D6.8", concepts: ["ci-failures"], kind: "command",
      vary: function (r) {
        var d = pick(r, ["../fresh", "../check", "../again"]), f = pick(r, ["Ties.cs", "Joker.cs", "Board.cs"]);
        var q = pick(r, [
          ["See what a clean machine sees: copy the committed state of this repository into the folder " + d + ". Type the command.", "git clone . " + d, ["^git clone \\./? " + d.replace(/\./g, "\\.") + "/?$"]],
          ["The run says that a class is unknown, and the class is in " + f + ". Type the command that adds the forgotten file.", "git add " + f, ["^git add (\\./)?" + f.replace(".", "\\.") + "$"]],
          ["In which exit code does a command end when all went well?", "0", ["^(0|zero)$"]],
          ["The format step is red, with exit code 2. Type the command that mends the files at home.", "dotnet format", ["^dotnet format$"]],
          ["Git has the file as teams.txt, and the program asks for Teams.txt. Type the command that renames the file as the program spells it.", "git mv teams.txt Teams.txt", ["^git mv teams\\.txt Teams\\.txt$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(d).join("a new one").split(f).join("a file")), params: [d, f], answer: q[1], accept: q[2], hint: "clone . somewhere · git add · git mv · dotnet format; good is a number too." };
      } }
  } });
  /* ================================================================
     D6.9 Packages and version numbers
     ================================================================ */
  K.add({ concepts: {
    "nuget-packing": { name: "Packing a library", lesson: "D6.9", about: "PackageId, readme and XML docs, dotnet pack, a folder as a source, nuget.config, the cache, push and unlist" },
    "semantic-versions": { name: "Semantic versions", lesson: "D6.9", about: "major, minor, patch, pre-release, what breaks a user's code, package validation, a tag for each release" }
  } });

  lesson("D6.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Ben runs a second quiz, with a program of his own. He wants Aya's `QuizScoring`: the adding up, the ties, all of it.",
        "He copies `Scores.cs`. Two weeks later Aya mends a bug in hers. Ben's copy still has it, and nobody remembers that there is a copy.",
        "In B.3 you **used** packages. Now you make one: a file with the library, its name, and a **version number**."
      ] },
      "And that number is a promise. Ben sees 1.1.0 after 1.0.0 and asks one thing: *can I take it without changing my program?* This lesson is half about packing and half about answering that honestly.",
      page("Core idea"),
      { h: "Say who it is" },
      xml("src/QuizScoring/QuizScoring.csproj: what a package needs to say", "<PropertyGroup>\n  <PackageId>AyaSato.QuizScoring</PackageId>\n  <Version>1.0.0</Version>\n  <Authors>Aya Sato</Authors>\n  <Description>Adds up a pub quiz and names the winners, ties included.</Description>\n  <PackageTags>quiz;scores</PackageTags>\n  <PackageLicenseExpression>MIT</PackageLicenseExpression>\n  <PackageReadmeFile>README.md</PackageReadmeFile>\n  <RepositoryUrl>https://github.com/aya/quiz-night</RepositoryUrl>\n  <GenerateDocumentationFile>true</GenerateDocumentationFile>\n</PropertyGroup>\n\n<ItemGroup>\n  <None Include=\"README.md\" Pack=\"true\" PackagePath=\"/\" />\n</ItemGroup>"),
      { h: "Pack it" },
      txt("dotnet pack src/QuizScoring -o ../feed", "  QuizScoring -> src/QuizScoring/bin/Release/net10.0/QuizScoring.dll\n  Successfully created package '../feed/AyaSato.QuizScoring.1.0.0.nupkg'."),
      { h: "Use it" },
      "A **source** is a place that has packages. nuget.org is one, and a plain **folder** is another. Ben makes a project and tells it about both:",
      txt("in Ben's project (long output cut)", "$ dotnet new nugetconfig\n$ dotnet nuget add source ../feed --name local --configfile nuget.config\nPackage source with Name: local added successfully.\n\n$ dotnet add package AyaSato.QuizScoring\ninfo : Installed AyaSato.QuizScoring 1.0.0 from ../feed"),
      cs("Program.cs, in Ben's project", C`using QuizScoring;

Console.WriteLine(Scores.Total([10, 7, 9]));      // 26`),
      { ul: [
        "No account, no internet, nobody else sees it. A shared folder is enough for a small team.",
        "`nuget.config` lies beside the project and belongs in Git, so that a colleague's machine knows the folder too."
      ] },
      page("Rules"),
      { h: "Three numbers" },
      flow(560, 170, [["a", 110, 60, 80, "2", "danger"], ["b", 280, 60, 80, "4", "accent2"], ["c", 450, 60, 80, "1", "good"]], [],
        [["MAJOR", 110, 28, "danger"], ["MINOR", 280, 28, "accent2"], ["PATCH", 450, 28, "good"], ["your code may", 110, 100], ["have to change", 110, 118], ["something new;", 280, 100], ["the old still works", 280, 118], ["only mends;", 450, 100], ["nothing to learn", 450, 118], [".", 195, 66], [".", 365, 66]],
        "Version 2.4.1. When one number goes up, the ones to its right go back to 0: after 2.4.1 comes 2.4.2, 2.5.0 or 3.0.0."),
      { ul: [
        "This is **semantic versioning**, SemVer for short. The rules are on semver.org, and NuGet recommends them. No machine makes you keep them.",
        "`0.4.0`: before 1.0.0, anything may change at any time. 1.0.0 says: *you can rely on this now*.",
        "`2.0.0-beta.1` is a **pre-release**: older than 2.0.0, and only offered to those who ask for it.",
        "A version that is out **never changes**. A mistake is mended in the next one."
      ] },
      { h: "What does your change do to others?" },
      "Think of a program that uses the old version, and only see what is **public**:",
      { table: { head: ["You did this", "1.4.2 becomes", "Because"], rows: [
        ["mended a wrong sum", "1.4.3", "they get what the page promised all along"],
        ["made private code faster", "1.4.3", "nobody can tell"],
        ["added a method to a class", "1.5.0", "the old calls still work"],
        ["added a method to an `interface` (8.4)", "2.0.0", "every class that implements it now lacks one"],
        ["renamed or removed a public method", "2.0.0", "their build breaks"],
        ["`Winners` now gives the names sorted", "2.0.0", "it builds, and does something else"],
        ["gave `Total` one more parameter, with a default", "2.0.0", "looks harmless and is not (Pitfalls)"],
        ["need .NET 11 instead of 10", "2.0.0", "a .NET 10 program cannot take it"]
      ] } },
      { h: "Numbers, not text" },
      run("d6b-order", "Which one is newer?", C`List<string> versions = ["1.10.0", "1.9.0", "2.0.0-beta.1", "2.0.0"];

string newest = versions[0];
foreach (string v in versions)
    if (IsNewer(v, newest)) newest = v;
Console.WriteLine(newest);
Console.WriteLine(IsNewer("1.10.0", "1.9.0"));
Console.WriteLine(IsNewer("2.0.0-beta.1", "2.0.0"));

bool IsNewer(string a, string b)
{
    string[] left = a.Split('-')[0].Split('.'), right = b.Split('-')[0].Split('.');
    for (int i = 0; i < 3; i++)
    {
        int difference = int.Parse(left[i]) - int.Parse(right[i]);
        if (difference != 0) return difference > 0;   // the first difference decides
    }
    return !a.Contains('-') && b.Contains('-');   // same numbers: a pre-release is older
}`),
      "1.10.0 comes after 1.9.0, as chapter 10 comes after chapter 9. Sorted as text it would come before.",
      page("Variations"),
      { h: "Help inside the editor" },
      "Your user cannot see your code. What they see is the box that opens while they type. You write it with `///`:",
      cs("src/QuizScoring/Scores.cs", C`/// <summary>Names every team with the highest total.</summary>
/// <param name="totals">Each team and its points.</param>
/// <returns>One name, or several after a tie. Empty if there are no teams.</returns>
public static List<string> Winners(Dictionary<string, int> totals)`),
      { ul: [
        "Type `///` above a method and Rider writes the frame. `GenerateDocumentationFile` puts the text into the package.",
        "With it on, the compiler counts what is missing: `CS1591: Missing XML comment for publicly visible type or member`. With warnings as errors (D6.6) that stops the build. Good: do it, or make the thing `internal`, so that only your own project sees it.",
        "Say what the name cannot: what happens with an empty list, with a tie, with `null`."
      ] },
      { h: "Let a tool check your promise" },
      "Name the last version that is out, and `dotnet pack` compares the two:",
      xml("in the .csproj", "<EnablePackageValidation>true</EnablePackageValidation>\n<PackageValidationBaselineVersion>1.0.0</PackageValidationBaselineVersion>"),
      txt("dotnet pack -p:Version=1.2.0, after Winners became Leaders", "error CP0002: Member 'System.Collections.Generic.List<string> QuizScoring.Scores.Winners(System.Collections.Generic.Dictionary<string, int>)' exists on [Baseline] lib/net10.0/QuizScoring.dll but not on lib/net10.0/QuizScoring.dll"),
      { ul: [
        "It needs a source where it can find 1.0.0: here the folder, so the library gets the `nuget.config` too.",
        "It sees names and parameters. It cannot see that a method now does something else. That is your part, and your tests'."
      ] },
      { h: "A kinder way to change" },
      { ol: [
        "In 1.2.0 **add** `Leaders`, and let `Winners` call it.",
        "Mark the old one: `[Obsolete(\"Use Leaders instead.\")]`. Users get a warning, with your words in it, and time.",
        "Remove `Winners` in 2.0.0, and say so in the notes."
      ] },
      { h: "Tag every release" },
      sh("which commit was 1.1.0? The tag knows", "git tag -a v1.1.0 -m \"A bonus for the best team name\"\ngit push origin v1.1.0\ngit describe          # v1.1.0, or v1.1.0-1-g3f2a… one commit later"),
      { ul: [
        "On GitHub, **Releases → Draft a new release** makes a page for the tag, with your notes.",
        "Keep a `CHANGELOG.md` as well: for each version what was added, changed, mended. Write it for users, not from the commits."
      ] },
      { h: "Pack in the workflow (D6.8)" },
      yml("a second file, .github/workflows/release.yml: it starts when you push a tag", "name: release\non:\n  push:\n    tags: [\"v*\"]\npermissions:\n  contents: read\njobs:\n  pack:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - uses: actions/setup-dotnet@v6\n        with:\n          dotnet-version: 10.0.x\n      - run: dotnet test -c Release\n      - run: dotnet pack src/QuizScoring -o out -p:Version=${GITHUB_REF_NAME#v}\n      - uses: actions/upload-artifact@v7\n        with:\n          name: package\n          path: out"),
      "`GITHUB_REF_NAME` is the tag, `v1.1.0`; `#v` cuts the v off. So the number is written once, in the tag, and nowhere else.",
      { h: "Out into the world, if you want" },
      sh("not needed for this module, and it cannot be taken back", "dotnet nuget push out/AyaSato.QuizScoring.1.1.0.nupkg \\\n    --source https://api.nuget.org/v3/index.json --api-key <your key>"),
      { ul: [
        "**nuget.org keeps what it gets.** You cannot delete a version, only **unlist** it: hidden from searches, still there for those who use it.",
        "So practise with a folder. Push only what you would want to look after. A name you take is gone for everyone else.",
        "The key is a password: limit it to one package, give it an end date, never commit it. Better still is **trusted publishing**, where nuget.org believes your repository's workflow and no key is stored at all."
      ] },
      page("Under the hood"),
      txt("a .nupkg is a zip file: unzip -l AyaSato.QuizScoring.1.0.0.nupkg (cut)", "AyaSato.QuizScoring.nuspec\nREADME.md\nlib/net10.0/QuizScoring.dll\nlib/net10.0/QuizScoring.xml"),
      { ul: [
        "The `.nuspec` is the name plate: your `.csproj` lines, and the commit it was built from. The `.xml` is your `///` text.",
        "`lib/net10.0` says who can use it. `<TargetFrameworks>net8.0;net10.0</TargetFrameworks>`, with an s, packs two folders, and reaches people who have not moved on yet.",
        "Installed packages go to a **cache** in your home folder, `.nuget/packages`, and are never fetched twice. That has a trap in it, below.",
        "`Version=\"1.0.0\"` in a project means *1.0.0 or later*. NuGet takes the **lowest** that suits everybody. Exactly this one is `[1.0.0]`.",
        "What your library uses, its users get as well. So every package you add is one that they must trust too."
      ] },
      page("Pitfalls"),
      { h: "You packed again, and nothing changed" },
      txt("Total now begins at 100, so that we can see the change; packed as 1.0.0 once more; then, in Ben's project", "$ dotnet run\n26\n$ rm -r ~/.nuget/packages/ayasato.quizscoring\n$ dotnet run\n126"),
      "Ben's machine has a 1.0.0 already and sees no reason to look again. **Every pack that leaves your folder gets a new number.** While you try things out, use `1.1.0-dev.1`, `-dev.2` and so on.",
      { h: "The harmless parameter — MissingMethodException" },
      txt("Total(List<int> rounds, int bonus = 0): Ben's program, not rebuilt, meets the new library", "Unhandled exception. System.MissingMethodException: Method not found: 'Int32 QuizScoring.Scores.Total(System.Collections.Generic.List`1<Int32>)'."),
      { ul: [
        "If Ben rebuilds, all is well: the compiler fills the 0 in. But his built program asks for a method with **one** parameter, and that is gone.",
        "It happens when a third library was built against yours. Package validation finds it (`CP0002`). Add an **overload** instead, a second `Total` with two parameters, and leave the first alone. Then 1.1.0 is honest."
      ] },
      { h: "The wrong .NET — NU1202" },
      txt("Ben's project says net9.0", "error NU1202: Package AyaSato.QuizScoring 1.1.0 is not compatible with net9.0 (.NETCoreApp,Version=v9.0). Package AyaSato.QuizScoring 1.1.0 supports: net10.0 (.NETCoreApp,Version=v10.0)"),
      "A library should ask for the oldest .NET it can live with, not for the newest one you have.",
      { h: "Validation fails, and the package is there" },
      "`dotnet pack` printed `CP0002` **after** writing the file. The bad package lies in the folder, with a good name. Look at the exit code, and delete it.",
      { h: "A package that says nothing" },
      txt("dotnet pack with an untouched .csproj, and the name plate it makes", "The package QuizScoring.1.0.0 is missing a readme.\n\n<id>QuizScoring</id>\n<version>1.0.0</version>\n<authors>QuizScoring</authors>\n<description>Package Description</description>"),
      "It packs, and it looks abandoned. Fill in who, what and under which licence before anybody else sees it (D6.10).",
      { h: "Going to 2.0.0 because it feels big" },
      "A year of work that breaks nothing is 1.7.0. One renamed method is 2.0.0. The number tells users about **their** work, not about yours.",
      page("Choosing"),
      { table: { head: ["Who needs the code?", "Do"], rows: [
        ["another project in the same solution", "a project reference (B.3). No package"],
        ["your own other repositories", "a package in a folder"],
        ["your team or your company", "a private source, such as GitHub Packages"],
        ["anybody", "nuget.org, once you are willing to answer questions about it"],
        ["one method of ten lines", "copy it, with a note where it came from (D6.10)"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** B.3 using packages; D6.6 where shared lines such as `Authors` can go; D6.8 the machine that packs; D6.1 tags.",
        "**Next:** D6.10 what `MIT` in that file means. Then the project: a small library of your own, packed and used.",
        "**Design:** a small public surface is easier to keep: `internal` by default, `public` on purpose."
      ] },
      page("Good practice"),
      { ul: [
        "Be your own first user. Make a new project, install the package from the folder, and follow only the readme.",
        "The readme opens with what it does and five lines of code that work.",
        "Look after what you use: `dotnet list package --outdated` and `--vulnerable`. Read the notes before a new major version.",
        "In doubt between minor and major, choose major. Nobody was ever hurt by a careful number."
      ] },
      page("Practise"),
      { ul: [
        "**Pack one.** Take a library of yours, fill in the seven lines, pack it into a folder, and use it from a new project.",
        "**Look inside.** Copy the `.nupkg`, rename the copy to `.zip`, open it. Find your description and your `///` text.",
        "**Break a promise.** Turn on validation against 1.0.0, rename a public method, and pack. Then find a way to give people the new name in 1.1.0."
      ] },
      page("Quick reference"),
      sh("the road of a package", "dotnet pack src/Lib -o ../feed                         # Release, by itself\ndotnet pack src/Lib -o ../feed -p:Version=1.1.0-dev.1\ndotnet new nugetconfig\ndotnet nuget add source ../feed --name local --configfile nuget.config\ndotnet add package Name [--version 1.1.0 | --prerelease]\ndotnet list package --outdated\ngit tag -a v1.1.0 -m \"…\" && git push origin v1.1.0"),
      { ul: [
        "Major: they may have to change. Minor: new, and the old still works. Patch: mended.",
        "`PackageId`, `Version`, `Authors`, `Description`, a licence, a readme, `///` text.",
        "A version that is out never changes; nuget.org never deletes."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["`CP0002`", "a public member is gone: a major change"],
        ["`CS1591`", "a public member without `///`"],
        ["`NU1202`", "the package does not support your .NET version"],
        ["There are no versions available", "wrong name, or the source is not in `nuget.config`"],
        ["`MissingMethodException`", "built against one version, run with another"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Console.WriteLine(Next("1.4.2", "patch"));
Console.WriteLine(Next("1.4.2", "minor"));
Console.WriteLine(Next("0.9.9", "minor"));

string Next(string version, string change)
{
    string[] parts = version.Split('.');
    int major = int.Parse(parts[0]), minor = int.Parse(parts[1]), patch = int.Parse(parts[2]);

    if (change == "major") return $"{major + 1}.0.0";
    if (change == "minor") return $"{major}.{minor + 1}.0";
    return $"{major}.{minor}.{patch + 1}";
}`, why: "Each number counts by itself, so 9 goes to 10, and the numbers to the right of it start again at 0.", concepts: ["semantic-versions"] },
        { id: "p2", src: C`// What the cache does. The key is a name and a version.
Dictionary<string, string> cache = new();

Install("QuizScoring 1.0.0", "with the bug");
Install("QuizScoring 1.0.0", "mended");
Install("QuizScoring 1.0.1", "mended");

foreach (var (name, content) in cache) Console.WriteLine($"{name}: {content}");

void Install(string name, string content)
{
    if (cache.ContainsKey(name)) return;       // have it already
    cache[name] = content;
}`, why: "The second 1.0.0 is never looked at, so its users keep the bug. Only a new number reaches them.", concepts: ["nuget-packing"] }
      ],
      fill: [
        { id: "f1", q: "Compare the public methods of two versions, as package validation does. Fill the gap so that a removed method makes a major version.", src: C`List<string> first  = ["Total(rounds)", "Winners(totals)"];
List<string> second = ["Total(rounds)", "Winners(totals)", "Leaders(totals)"];
List<string> third  = ["Total(rounds)", "Leaders(totals)", "Ties(totals)"];

Console.WriteLine(Change(first, second));
Console.WriteLine(Change(second, third));

string Change(List<string> before, List<string> now)
{
    string change = "patch";
    foreach (string method in now)
        if (!before.Contains(method)) change = "minor";
    foreach (string method in before)
        if (@@) change = "major";
    return change;
}`, answer: "!now.Contains(method)", out: "minor\nmajor", why: "Something new asks for a minor version. In the third, Winners is gone, so a program that calls it breaks, and that outweighs the rest.", concepts: ["semantic-versions"] }
      ]
    },
    flashcards: [
      ["What do the three numbers of a semantic version promise?", "Major: your code may have to change. Minor: something new, the old still works. Patch: only mends."],
      ["You rename a public method in version 1.4.2. Which version comes next?", "2.0.0: programs that call the old name no longer build."],
      ["You add a public method to a class in version 1.4.2. Which version comes next?", "1.5.0. Something is new, and all the old calls still work."],
      ["How do you try out your own package without publishing it?", "dotnet pack into a folder, and add that folder as a source in nuget.config."],
      ["Why must a changed package get a new version number?", "Machines keep each version in a cache and never fetch it again, so they would go on using the old one."],
      ["What is inside a .nupkg file?", "It is a zip: the built library for each .NET version, a name plate (.nuspec), the readme and the /// texts."],
      ["Is 2.0.0-beta.1 newer or older than 2.0.0?", "Older. It is a pre-release, and NuGet offers it only if you ask for one."],
      ["Can you delete a version from nuget.org?", "No. You can unlist it: searches hide it, but whoever uses it can still get it."],
      ["Why is a new optional parameter a breaking change?", "A program that is not rebuilt still asks for the method with the old parameters, and does not find it."]
    ],
    quiz: [
      { q: "`Winners` gave the names in the order of the table. Now it gives them sorted. Its name and parameters are the same. Which version follows 1.3.0?", opts: ["1.3.1, as no method was added", "1.4.0, as sorting is something new", "2.0.0, as users may rely on it", "1.3.0, as the method is not a new one"], ans: 2, why: "A promise is what the method does, too. A program that printed the first name now prints another." },
      { q: "You mend a bug, pack `1.0.0` again and copy it over the old one. Ben still sees the bug. Why?", opts: ["his machine has a 1.0.0 in its cache", "the folder is read once a day", "packages from folders cannot be changed", "he must take out the readme first"], ans: 0, why: "A version never changes, so NuGet has no reason to fetch it again. Pack 1.0.1." },
      { q: "Which list is in order, oldest first?", opts: ["1.10.0, 1.2.0, 1.9.0", "1.2.0, 1.9.0, 1.10.0", "1.2.0, 1.10.0, 1.9.0", "1.9.0, 1.10.0, 1.2.0"], ans: 1, why: "Each part is compared as a number, and ten is more than nine." },
      { q: "Package validation finds nothing, and you changed what `Total` returns for an empty list. Is a minor version right?", opts: ["yes, the tool has checked it", "yes, if the readme mentions it", "no, a new result can break users", "no, the readme must change first"], ans: 2, why: "The tool compares names and parameters. What a method does is for you and your tests to judge." },
      { q: "A pull request adds `int bonus = 0` to a public method, for version 1.1.0. What do you ask for?", opts: ["a second method with two parameters", "another default value than 0", "nothing, as all old calls still build", "a longer description in the package"], ans: 0, why: "An overload keeps the old method for programs that are not rebuilt, so 1.1.0 stays an honest number." }
    ]
  });

  K.add({ cards: {
    "d6b-pack": { title: "Pack and use", lesson: "D6.9", concepts: ["nuget-packing"], kind: "command",
      vary: function (r) {
        var lib = pick(r, ["QuizScoring", "Durations", "WordList"]), f = pick(r, ["../feed", "../packages", "../local"]);
        var q = pick(r, [
          ["Make a package from the project src/" + lib + " and put it into the folder " + f + ". Type the command.", "dotnet pack src/" + lib + " -o " + f, ["^dotnet pack src[/\\\\]" + lib + "/? (-o|--output) " + f.replace(/\./g, "\\.") + "/?$", "^dotnet pack (-o|--output) " + f.replace(/\./g, "\\.") + "/? src[/\\\\]" + lib + "/?$"]],
          ["See which packages of your project have a newer version. Type the command.", "dotnet list package --outdated", ["^dotnet (list package|package list) --outdated$"]],
          ["See which packages of your project have a known security hole. Type the command.", "dotnet list package --vulnerable", ["^dotnet (list package|package list) --vulnerable( --include-transitive)?$"]],
          ["Write the property of the .csproj that holds the name others install, here Aya." + lib + ".", "<PackageId>Aya." + lib + "</PackageId>", ["^<PackageId> ?Aya\\." + lib + " ?</PackageId>$"]],
          ["Which file, beside a project, lists the places it takes packages from?", "nuget.config", ["^([Nn]u[Gg]et|NUGET)\\.[Cc]onfig$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split("src/" + lib).join("a library").split(f).join("another place").split("Aya." + lib).join("X")), params: [lib, f], answer: q[1], accept: q[2], hint: "pack path -o folder · list package --… · PackageId · a .config file." };
      } },
    "d6b-semver": { title: "The next number", lesson: "D6.9", concepts: ["semantic-versions"], kind: "command",
      vary: function (r) {
        var a = 1 + r(4), b = 2 + r(8), c = 1 + r(8), v = a + "." + b + "." + c;
        var q = pick(r, [
          ["Version " + v + " is out. You mended a wrong sum and changed nothing else. Write the next version.", a + "." + b + "." + (c + 1)],
          ["Version " + v + " is out. You added a public method to a class. Write the next version.", a + "." + (b + 1) + ".0"],
          ["Version " + v + " is out. You removed a public method. Write the next version.", (a + 1) + ".0.0"],
          ["Version " + v + " is out. You renamed a public method and mended two bugs. Write the next version.", (a + 1) + ".0.0"],
          ["Version " + v + " is out. A private method got faster, and nothing else changed. Write the next version.", a + "." + b + "." + (c + 1)],
          ["Mark this commit as release " + v + ", with the message Release. Type the command, with a v before the number.", "git tag -a v" + v + " -m \"Release\"", ["^git tag -a v" + v.replace(/\./g, "\\.") + " -m [\"']?Release[\"']?$", "^git tag -am [\"']?Release[\"']? v" + v.replace(/\./g, "\\.") + "$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(v).join("x.y.z").replace("Version x.y.z is out. ", "")), params: [a, b, c], answer: q[1], accept: q[2] || ["^v?" + q[1].replace(/\./g, "\\.") + "$"], hint: "major breaks · minor adds · patch mends; the numbers to the right go back to 0. A tag: git tag -a v… -m …" };
      } }
  } });
  /* ================================================================
     D6.10 Licences and open source
     ================================================================ */
  K.add({ concepts: {
    "software-licences": { name: "Licences", lesson: "D6.10", about: "no licence means no permission; permissive and copyleft; what each asks for, and when; SPDX names; the licences of what you use" },
    "open-source-contributions": { name: "Contributing to open source", lesson: "D6.10", about: "finding a task, CONTRIBUTING, fork and upstream, a signed-off commit, a small pull request, being a good guest" }
  } });

  lesson("D6.10", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Aya finds a word counter on GitHub: public, free to look at, just what *Quiz night* needs. There is no word about what one may do with it. Can she copy it into her program?",
        "The answer is **no**. Not until its author says yes."
      ] },
      { ul: [
        "Whatever you write is yours from the moment you write it. That is **copyright**. It holds for code as for a song, and you need not ask for it or write a © anywhere.",
        "So *public* means that you can **read** it. Using, changing and passing it on need the owner's permission.",
        "A **licence** is that permission, given once to everybody, with its conditions."
      ] },
      call("info", "Education, not legal advice", ["The facts here come from choosealicense.com and spdx.org, in December 2026. They are enough for a project of your own. If money or a contract hangs on it, ask somebody whose job it is."]),
      page("Core idea"),
      "You never write a licence yourself. You pick a known one, by its short name, and put its text into a file called `LICENSE`. They come in two families:",
      flow(560, 200, [["n", 70, 50, 110, "no licence", "danger"], ["p", 215, 50, 120, "permissive", "good"], ["w", 355, 50, 120, "weak copyleft", "accent2"], ["c", 495, 50, 110, "copyleft", "text2"]],
        [],
        [["nobody may", 70, 92], ["use it", 70, 110], ["use it, close it,", 215, 92], ["sell it; keep", 215, 110], ["my name on it", 215, 128], ["show what you", 355, 92], ["changed in MY part", 355, 110], ["pass it on, and all", 495, 92], ["of it is open too", 495, 110], ["MIT, Apache-2.0", 215, 160, "good"], ["MPL-2.0, LGPL-3.0", 355, 160, "accent2"], ["GPL-3.0, AGPL-3.0", 495, 160, "text2"]],
        "From left to right in what they ask. All but the first let anyone use, change and sell the code. They differ in what a user has to give back."),
      { ul: [
        "**Permissive**: do what you like, also in a program whose code you keep to yourself. Keep the author's notice with it.",
        "**Copyleft**: if you pass on a program made with this, pass on **its** source as well, under the same licence. The word is a pun on *copyright*.",
        "Neither is the better one. *Permissive* wants as many users as possible. *Copyleft* wants what grows out of the code to stay open."
      ] },
      page("Rules"),
      { h: "What the common ones ask" },
      { table: { head: ["Short name", "They may", "They must"], rows: [
        ["`MIT`", "use, change, share, sell, keep their own code closed", "keep your copyright line and the licence text"],
        ["`BSD-3-Clause`", "the same", "the same, and not advertise with your name"],
        ["`Apache-2.0`", "the same, and use patents the authors hold on it", "keep the notices and the licence text, and mark the files they changed"],
        ["`MPL-2.0`", "the same", "give the source of **your files**, with their changes, to whoever gets the program; their own files may stay closed"],
        ["`LGPL-3.0-or-later`", "call your library from a closed program", "give the library's source, with their changes, and let users swap in their own version of it"],
        ["`GPL-3.0-or-later`", "use, change, share, sell", "give the **whole** program's source, under the GPL, to whoever gets it"],
        ["`AGPL-3.0-or-later`", "the same", "do that also for people who use a changed version over a **network**: a website counts"],
        ["none", "read it, and fork it on GitHub", "ask you for everything else"]
      ] } },
      { ul: [
        "Every one of them says: **no warranty**. If your code does harm, the user cannot come to you. That is a good reason to have one even for a toy.",
        "The names are **SPDX identifiers**, from a public list that tools understand. Write them exactly.",
        "`CC-BY-4.0` and its family are for texts, pictures and music. Creative Commons licences are not meant for code."
      ] },
      { h: "When does \"must\" begin?" },
      { ul: [
        "When you **pass it on**: a download, an app, a package, a copy for a friend. For the AGPL, also when people use a version you changed on your server.",
        "What stays on your own machine asks nothing of you, under any of these.",
        "An AGPL library built into your website is usually read as changed: the whole is a new program."
      ] },
      { h: "Put one on your project" },
      { ol: [
        "On GitHub: **Add file → Create new file**, type `LICENSE` as its name, and press **Choose a license template**. It fills in the year and your name.",
        "In the `.csproj`: `<PackageLicenseExpression>MIT</PackageLicenseExpression>` (D6.9). nuget.org then shows it, with a link.",
        "In the readme, one line: *Licensed under the MIT licence.*"
      ] },
      txt("the top of LICENSE; the text below stays exactly as it is", "MIT License\n\nCopyright (c) 2026 Aya Sato"),
      page("Variations"),
      { h: "Check what you use" },
      "Your program is yours **and** everything it brings along. First, what is that?",
      txt("dotnet list package --include-transitive (cut)", "   Top-level Package                Requested   Resolved\n   > Microsoft.NET.Test.Sdk         17.14.1     17.14.1\n   > xunit                          2.9.3       2.9.3\n\n   Transitive Package                        Resolved\n   > Newtonsoft.Json                         13.0.3\n   > xunit.assert                            2.9.3"),
      "**Transitive** ones are the packages of your packages. You never chose them, and you pass them on all the same. Each has its licence on its page at nuget.org, and in the name plate that lies in your cache (D6.9):",
      txt("grep -h '<license ' ~/.nuget/packages/{xunit/2.9.3,microsoft.net.test.sdk/17.14.1,newtonsoft.json/13.0.3}/*.nuspec", "<license type=\"expression\">Apache-2.0</license>\n<license type=\"expression\">MIT</license>\n<license type=\"expression\">MIT</license>"),
      { ul: [
        "All permissive, so any program may use them. (And these are for tests: they are not in what you give away.)",
        "To keep the promise, ship a file `THIRD-PARTY-NOTICES.md` with each name, its copyright line and its licence text."
      ] },
      { h: "Can these go together?" },
      "A first look can be a program. It knows only what you tell it, and stops at what it does not know:",
      run("d6b-licences", "Before you give the program away", C`Dictionary<string, string> asks = new()
{
    ["MIT"] = "keep the notice",
    ["Apache-2.0"] = "keep the notice",
    ["MPL-2.0"] = "share changes to its files",
    ["GPL-3.0-or-later"] = "open the whole program",
};
Dictionary<string, string> packages = new()
{
    ["WordStats"] = "MIT",
    ["TableDraw"] = "GPL-3.0-or-later",
    ["Shapes"] = "",
};
bool weKeepOurCodeClosed = true;

foreach (var (package, licence) in packages)
{
    if (!asks.ContainsKey(licence))
    {
        Console.WriteLine($"{package}: STOP, no licence we know");
        continue;
    }
    bool clash = weKeepOurCodeClosed && asks[licence] == "open the whole program";
    Console.WriteLine($"{package}: {(clash ? "STOP, " : "fine, ")}{asks[licence]}");
}`),
      { h: "Code from a page" },
      { ul: [
        "Answers on Stack Overflow come under `CC-BY-SA`: name the author, link the answer, and share under the same terms. For three lines, better **understand it, close the page and write your own**.",
        "For a whole file from a project: keep its header, add its licence to your notices, and write where it came from.",
        "Is it work for a school or an employer? Then the rules there come first, and what you write for an employer may belong to them. Ask."
      ] },
      { h: "Your first contribution" },
      "Open source is not only taking. A project you use has a slip in its readme, and you can mend it. You may not push to a stranger's repository, so there are **three** places:",
      flow(560, 210, [["u", 130, 45, 170, "cleo/word-stats", "accent2"], ["f", 430, 45, 170, "aya/word-stats", "accent"], ["m", 280, 165, 150, "your machine", "good"]],
        [["u", "f", "text2"], ["f", "m", "text2"], ["m", "f", "good"], ["u", "m", "text2"]],
        [["upstream: the original", 130, 16], ["origin: your fork", 430, 16], ["1 fork", 280, 34], ["2 clone, 4 push", 430, 112], ["3 fetch upstream", 125, 112], ["5 pull request, from your fork to the original, on GitHub", 280, 200]],
        "A fork is your own copy on GitHub. You push to it, and ask the owner to take the change from there."),
      sh("after pressing Fork on GitHub", "git clone git@github.com:aya/word-stats.git\ncd word-stats\ngit remote add upstream git@github.com:cleo/word-stats.git\ngit fetch upstream\ngit switch -c readme-typo upstream/main"),
      txt("change the one word, then", "$ git commit -s -am \"Fix a typo in the README\"\n$ git log -1\nAuthor: Aya Sato <aya@example.com>\n\n    Fix a typo in the README\n\n    Signed-off-by: Aya Sato <aya@example.com>\n\n$ git push -u origin readme-typo\n * [new branch]      readme-typo -> readme-typo"),
      { ul: [
        "Then the button **Compare & pull request**. GitHub offers it for the **original**, which is what you want. From here it is D6.5.",
        "`-s` adds the last line. Some projects ask for it: with it you state that you may give this code. (The text you agree to is short: developercertificate.org.) If a project does not mention it, leave it out."
      ] },
      { h: "Keep up while you wait" },
      sh("the original has moved on", "git fetch upstream\ngit rebase upstream/main                 # your branch, D6.3\ngit push --force-with-lease\n\ngit switch main                          # and your fork's main\ngit merge --ff-only upstream/main\ngit push"),
      page("Under the hood"),
      { ul: [
        "A licence does not give the code away. **It stays yours**, and you may also sell it to somebody under other terms.",
        "Each contributor owns their part. So changing a project's licence later means asking all of them. Choose with care on the first day; it is easy only then.",
        "On GitHub, what you add to a repository that has a licence comes under that same licence, unless you agreed on something else. GitHub's terms say so.",
        "**Open source** has a definition, kept by the Open Source Initiative, and a list of licences that meet it. *You can see the source* is not enough: `BUSL-1.1`, for one, is not on it.",
        "`MIT OR Apache-2.0` means that the **user** picks one. `MIT AND Apache-2.0` means that both apply, to different parts."
      ] },
      page("Pitfalls"),
      { h: "No licence, out of kindness" },
      "*I don't mind, so I wrote nothing.* The law reads that as *no*. Careful people will not touch your code, and a company certainly will not. If you do not mind, `MIT` says so in 170 words.",
      { h: "The name is nearly right — NU5032, NU5124" },
      txt("PackageLicenseExpression, three times wrong", "GPL-3.0             error NU5032: … The identifier 'GPL-3.0' is deprecated.\nMIT or Apache-2.0   error NU5032: … Invalid element 'or'.\nMTI                 warning NU5124: The license identifier 'MTI' is not recognized by the current toolset."),
      "Write `GPL-3.0-only` or `GPL-3.0-or-later`, so that it is clear, and `OR` in capitals. The third is only a warning, and the package goes out with a licence that does not exist.",
      { h: "Copyleft, found on the last day" },
      "A closed program ships tomorrow, and one of its packages is GPL. Now you must open your code, take the package out, or ask its author for other terms. Look at the licence **before** `dotnet add package`: it is on the same page as the download count.",
      { h: "Deleting the header" },
      "A file starts with `Copyright (c) 2019 Cleo Marsh` and you tidy it away. That line and the licence text are all that MIT asks for. Leave it, and add your own below if you changed much.",
      { h: "A pull request out of nowhere" },
      { ul: [
        "300 lines that nobody asked for, in your own style. A kind owner needs an evening to say no.",
        "Ask in an issue first (*I would like to do this, would you take it?*), and read `CONTRIBUTING.md`. It says how to build, how to test, and what they do not want."
      ] },
      { h: "\"Any news???\"" },
      "Most maintainers do this unpaid, after work. Wait a week or two, ask once, friendly. No answer is an answer too, and your fork works in the meantime.",
      page("Choosing"),
      { table: { head: ["You want", "Take"], rows: [
        ["the simplest: anyone may do anything", "`MIT`"],
        ["the same, with the matter of patents settled", "`Apache-2.0`"],
        ["what is built on it to stay open", "`GPL-3.0-or-later`; for servers `AGPL-3.0-or-later`"],
        ["only the library itself to stay open", "`MPL-2.0` or `LGPL-3.0-or-later`"],
        ["to join a project or a community", "whatever they use"],
        ["to share an article, a drawing, slides", "`CC-BY-4.0`"],
        ["nobody to use it yet", "no licence, and a line in the readme that it is on purpose"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** D6.9 the package's name plate; D6.5 issues, pull requests, reviews; D6.1 to D6.3 fetch, conflicts, rebase; D6.8 the checks your pull request will meet.",
        "**Next:** the module's project, *Publish a NuGet package*: a small library with a licence, a readme, checks and a version.",
        "**A level:** copyright and licences belong to the legal and ethical questions of computing (AQA 4.8)."
      ] },
      page("Good practice"),
      { ul: [
        "Licence, readme, one example: three files that make a repository useful to others. A `CONTRIBUTING.md` is the fourth, if you want help.",
        "Begin small as a guest: a typo, a missing example, a bug report that can be repeated. Search the issues for the label **good first issue**.",
        "Contribute to something you **use**. You know what is wrong with it.",
        "When strangers write to you: say thank you first, then the rest. You are free to say no."
      ] },
      page("Practise"),
      { ul: [
        "**Yours.** Which of your public repositories have a licence? Choose one, with a reason, and add the file.",
        "**Theirs.** Take a project of yours with packages. List them with `--include-transitive`, and find three licences. What do they ask of you if you give the program to a friend?",
        "**A rehearsal.** Fork any small project, clone it, add `upstream`, make a branch and a commit. Stop before the pull request. Now you know the way."
      ] },
      page("Quick reference"),
      sh("being a guest", "git clone <your fork>\ngit remote add upstream <the original>\ngit fetch upstream\ngit switch -c small-thing upstream/main\ngit commit -s -am \"…\"                  # -s only if they ask for it\ngit push -u origin small-thing          # then: Compare & pull request\n\ndotnet list package --include-transitive # whose code do I pass on?"),
      { ul: [
        "No licence: no permission. Public only means readable.",
        "Permissive: keep the notice. Copyleft: pass on the source too. AGPL: also over a network.",
        "`LICENSE` file, `PackageLicenseExpression`, a line in the readme."
      ] },
      { table: { head: ["You see", "Means"], rows: [
        ["`NU5032`", "the licence's name cannot be read, or is out of date"],
        ["`NU5124`", "no licence of that name is known: a typing slip?"],
        ["DCO check failed", "a commit has no `Signed-off-by`: `git commit --amend -s`"],
        ["This branch is behind upstream", "`git fetch upstream`, then rebase"]
      ] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`Console.WriteLine(MustOpen("GPL-3.0-or-later", passedOn: true, onServer: false));
Console.WriteLine(MustOpen("GPL-3.0-or-later", passedOn: false, onServer: true));
Console.WriteLine(MustOpen("AGPL-3.0-or-later", passedOn: false, onServer: true));
Console.WriteLine(MustOpen("MIT", passedOn: true, onServer: true));

// Your program has a library with this licence built in. Must you give out your source?
bool MustOpen(string licence, bool passedOn, bool onServer)
{
    if (licence.StartsWith("AGPL")) return passedOn || onServer;
    if (licence.StartsWith("GPL")) return passedOn;
    return false;
}`, why: "The GPL speaks when a program is passed on, and a website does not pass it on. The AGPL was made for that case. MIT never asks for source.", concepts: ["software-licences"] }
      ],
      fill: [
        { id: "f1", q: "A project asks that each commit is signed off with git commit -s. Fill the gap so that its check names the ones that are not.", src: C`Dictionary<string, string> commits = new()
{
    ["fcd97d2"] = "Fix a typo in the README\n\nSigned-off-by: Aya Sato <aya@example.com>",
    ["407d782"] = "Say which .NET you need",
};

foreach (var (id, message) in commits)
    if (@@) Console.WriteLine($"{id} is not signed off");`, answer: "!message.Contains(\"Signed-off-by:\")", out: "407d782 is not signed off", why: "The sign-off is a plain line in the message, so a program can look for it. To mend the last commit: git commit --amend -s.", concepts: ["open-source-contributions"] }
      ]
    },
    flashcards: [
      ["A public repository has no licence. What may you do with its code?", "Read it, and fork it on GitHub. For using, changing or sharing it you need the owner's permission."],
      ["What does the MIT licence ask of those who use your code?", "To keep your copyright line and the licence text with it. Nothing else."],
      ["What does a copyleft licence such as the GPL ask for?", "Whoever passes on a program made with the code passes on the whole source too, under the same licence."],
      ["What does the AGPL add to the GPL?", "People who use a changed version over a network must be able to get its source as well."],
      ["What is an SPDX identifier?", "A licence's exact short name from a public list, such as MIT or Apache-2.0, which tools can read."],
      ["What are transitive packages?", "The packages that your packages use. You pass them on too, so their licences count."],
      ["What is upstream when you contribute to somebody's project?", "The name you give the remote of the original repository. origin is your own fork."],
      ["What does git commit -s add, and why?", "A Signed-off-by line, which states that you may give this code. Some projects ask for it."],
      ["You have a big idea for a stranger's project. What comes before the code?", "CONTRIBUTING.md, and an issue that asks whether they would take it."]
    ],
    quiz: [
      { q: "You find a public repository without a licence. The code is just what you need. What is right?", opts: ["use it, since it is public on GitHub", "use it, and name the author", "ask the author to add a licence", "use it, if you change it enough"], ans: 2, why: "Without a licence nobody has given permission. A friendly issue often settles it in a day." },
      { q: "Your program is not open and uses an `MIT` library. You give it to customers. What must you do?", opts: ["publish the source of your program", "ship the library's notice and licence text", "pay the author for each customer", "put your program under `MIT` as well"], ans: 1, why: "Permissive licences let you keep your code closed. The notice is the condition." },
      { q: "A library is under `GPL-3.0-or-later`. You use it in a script on your own computer only. What do you owe?", opts: ["nothing, as you pass nothing on", "your source, on a public page", "a message to the library's author", "a copy of the GPL in your readme"], ans: 0, why: "The conditions begin when you give the program to somebody else." },
      { q: "You forked a project last month, and the original has moved on. Which command gets its new commits?", opts: ["`git pull origin main`", "`git fetch upstream`", "`git push upstream main`", "`git clone` once more"], ans: 1, why: "origin is your own fork, which stands still by itself. upstream is the original." },
      { q: "`<PackageLicenseExpression>MTI</PackageLicenseExpression>`, and `dotnet pack` writes the package. What is wrong?", opts: ["nothing, as the package was written", "the licence also needs a year", "it must be a file and not a name", "a warning says that no such licence is known"], ans: 3, why: "NU5124 is only a warning, so it is easy to miss. With warnings as errors it stops you." }
    ]
  });

  K.add({ cards: {
    "d6b-licence": { title: "Which licence?", lesson: "D6.10", concepts: ["software-licences"], kind: "command",
      vary: function (r) {
        var l = pick(r, ["MIT", "Apache-2.0", "MPL-2.0"]);
        var q = pick(r, [
          ["Write the line of the .csproj that puts a package under " + l + ".", "<PackageLicenseExpression>" + l + "</PackageLicenseExpression>", ["^<PackageLicenseExpression> ?" + l.replace(".", "\\.") + " ?</PackageLicenseExpression>$"]],
          ["See all packages your program brings along, the ones you never chose included. Type the command.", "dotnet list package --include-transitive", ["^dotnet (list package|package list) --include-transitive$"]],
          ["Anyone may use it, also in closed programs, if they keep your notice. One short, well known text. Write its SPDX name.", "MIT", ["^MIT$"]],
          ["Like the GPL, but people who use the program over a network have a right to the source too. Write its short name, four letters.", "AGPL", ["^AGPL(-3\\.0(-only|-or-later)?)?$"]],
          ["What is the usual name of the file with the licence's text, at the top of a repository?", "LICENSE", ["^(LICEN[SC]E|COPYING)(\\.(txt|md))?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(l).join("a licence")), params: [l], answer: q[1], accept: q[2], hint: "PackageLicenseExpression · list package --include-… · three letters, or four with a network · a file in capitals." };
      } },
    "d6b-guest": { title: "Be a guest", lesson: "D6.10", concepts: ["open-source-contributions"], kind: "command",
      vary: function (r) {
        var o = pick(r, ["cleo", "ravi", "nora"]), p = pick(r, ["word-stats", "tide-table", "bus-times"]), b = pick(r, ["readme-typo", "empty-input", "add-example"]);
        var u = "git@github.com:" + o + "/" + p + ".git", ue = u.replace(/\./g, "\\.");
        var q = pick(r, [
          ["You cloned your fork. Add the original, " + u + ", as the remote upstream. Type the command.", "git remote add upstream " + u, ["^git remote add upstream " + ue + "$"]],
          ["Get the newest commits of the original project, without changing a file. Type the command.", "git fetch upstream", ["^git fetch upstream( main)?$"]],
          ["Start the branch " + b + " from the original's newest main. Type the command.", "git switch -c " + b + " upstream/main", ["^git switch (-c|--create) " + b + " upstream/main$", "^git checkout -b " + b + " upstream/main$"]],
          ["Send your new branch " + b + " to your fork, and remember where it goes. Type the command.", "git push -u origin " + b, ["^git push (-u|--set-upstream) origin " + b + "$"]],
          ["Your last commit lacks the sign-off that the project asks for. Type the command that adds it.", "git commit --amend -s", ["^git commit (?=.*--amend)(?=.*(-s|--signoff)( |$))(--amend|-s|--signoff|--no-edit)( (--amend|-s|--signoff|--no-edit)){1,2}$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(u).join("a repository").split(b).join("small")), params: [o, p, b], answer: q[1], accept: q[2], hint: "origin is your fork, upstream the original · remote add · fetch · switch -c name start · push -u · --amend -s." };
      } }
  } });

  /* ================================================================
     the module's project, built in Rider; its files are generated into
     code-projects-files.js from tools/code-projects/duration-text/.
     D6A's lessons are proven by what Git kept: the reflog and the tag.
     ================================================================ */
  K.project("rp-d6b-package", {
    unit: "D6B", title: "Publish a NuGet package", folder: "duration-text", solution: "DurationText.sln",
    scaffoldVersion: 1, minValidator: "1.1.0", sdk: ".NET 10 SDK",
    summary: "A small library that writes and reads times such as 1h 25m, taken all the way: tests, analyzers, a package, a program that uses it from a folder, a workflow and a tag. No account needed. Built in Rider.",
    brief: [
      "`Duration.Format` turns 85 minutes into `1h 25m`, and `Duration.TryParse` reads it back. The library is short on purpose: most of the work is the project **around** it.",
      { ul: [
        "`src/DurationText/Duration.cs` is yours to write. `Durations.cs` beside it is finished, until the analyzers see it.",
        "`src/Kitchen` is a small console program that takes your **package** from the folder `feed`, as a stranger would.",
        "One branch for each milestone. On the way there are a revert, a rebase and a conflict: the brief says where, and the validator finds them in Git's own diary, the reflog.",
        "Nothing is published. GitHub, a pull request and nuget.org are at the end of `BRIEF.md`, **optional**, for you to tick: Kurenai does not check them.",
        "`Directory.Build.props`, `tests/DurationText.Acceptance/` and `.kurenai/validate.cs` are **protected**."
      ] }
    ],
    milestones: [
      { id: "m1", title: "The library, to its tests", lessons: ["D6.5"], about: "Format, TryParse and Parse do what the brief says, written on a branch of their own, with five or more tests in your own project.",
        checks: [{ type: "tests", class: "Milestone1" }, { type: "owntests", prefix: "DurationText.Tests.", min: 5 }, { type: "source", path: ".git/logs/HEAD", contains: ["checkout: moving from main to "] }] },
      { id: "m2", title: "Zero warnings, by one rule for all", lessons: ["D6.4", "D6.6", "D6.7"], about: "A shared settings file for src and an .editorconfig turn the analyzers on; you mend what they find, silence nothing, and take one experiment back with git revert.",
        checks: [
          { type: "source", path: "src/Directory.Build.props", contains: ["<Import\\s+Project=", "<AnalysisMode>\\s*Recommended\\s*<", "<EnforceCodeStyleInBuild>\\s*true\\s*<", "<TreatWarningsAsErrors[^>]*>\\s*true\\s*<"], forbids: ["<NoWarn\\b"] },
          { type: "source", path: "src/DurationText/DurationText.csproj", forbids: ["<NoWarn\\b"] },
          { type: "source", path: ".editorconfig", contains: ["(?m)^\\s*root\\s*=\\s*true", "(?ms)^\\s*\\[[^\\n]*\\].*^\\s*csharp_style_namespace_declarations\\s*=\\s*file_scoped\\s*:\\s*(warning|error)"], forbids: ["(?m)^\\s*dotnet_(analyzer_diagnostic(\\.category-\\w+)?|diagnostic\\.(CA1305|CA1507|CA1829|IDE0161))\\.severity\\s*=\\s*(none|silent|suggestion)"] },
          { type: "source", path: "src", forbids: ["#pragma\\s+warning\\s+disable", "SuppressMessage"] },
          { type: "source", path: ".git/logs/HEAD", contains: ["\\trevert: "] },
          { type: "warnings", max: 0 }
        ] },
      { id: "m3", title: "A package that says who it is", lessons: ["D6.3", "D6.9", "D6.10"], about: "Id, version, author, description, licence, readme, help for the editor and symbols: Kurenai's tests pack the library and open the package. The branch was rebased onto a main that had moved.",
        checks: [
          { type: "tests", class: "Milestone3" },
          { type: "source", path: "src/DurationText/DurationText.csproj", contains: ["<Version>\\s*\\d+\\.\\d+\\.\\d+\\s*<"], forbids: ["<NoWarn\\b"] },
          { type: "source", path: "LICENSE", contains: ["(?i)copyright|licen[cs]e"] },
          { type: "source", path: ".git/logs/HEAD", contains: ["\\trebase[^\\n]*\\(finish\\)"] },
          { type: "warnings", max: 0 }
        ] },
      { id: "m4", title: "Use it, as a stranger would", lessons: ["D6.9"], about: "Kitchen takes the package from the folder feed, reads one duration a line, and prints the total and the longest.",
        checks: [
          { type: "tests", class: "Milestone4" },
          { type: "run", project: "src/Kitchen", stdin: "1h 25m\nsoon\n40M\n\n5h\n", contains: ["soon is not a duration.", "Total: 2h 5m", "Longest: 1h 25m"] },
          { type: "run", project: "src/Kitchen", stdin: "later\n", contains: ["later is not a duration.", "Nothing to add up."] }
        ] },
      { id: "m5", title: "Checked on every push, and released", lessons: ["D6.1", "D6.2", "D6.8"], about: "A workflow that builds, checks the style, tests and packs (its text is read, it is not run); a conflict settled with both sides kept; everything committed, and the tag v1.0.0.",
        checks: [
          { type: "source", path: ".github/workflows/ci.yml", contains: ["(?m)^[^#\\n]*\\bpush\\b", "(?m)^[^#\\n]*\\bpull_request\\b", "(?m)^[^#\\n]*runs-on:", "(?ms)^[^#\\n]*uses:\\s*actions/checkout@.*^[^#\\n]*dotnet build", "(?m)^[^#\\n]*uses:\\s*actions/setup-dotnet@", "(?m)^[^#\\n]*dotnet format[^\\n]*--verify-no-changes", "(?ms)^[^#\\n]*dotnet build.*^[^#\\n]*dotnet test", "(?m)^[^#\\n]*dotnet pack"], forbids: ["\\t"] },
          { type: "source", path: "CHANGELOG.md", contains: ["(?m)^## .*1\\.0\\.0", "Kitchen", "[Ww]orkflow"], forbids: ["(?m)^(<<<<<<< |=======\\r?$|>>>>>>> )"] },
          { type: "source", path: ".git/logs/HEAD", contains: ["\\t(commit \\(merge\\)|rebase[^\\n]*\\(continue\\)): "] },
          { type: "source", path: ".git/refs/tags/v1.0.0" },
          { type: "tests", class: "Milestone1" }, { type: "warnings", max: 0 }, { type: "git" }
        ] }
    ],
    protected: ["Directory.Build.props", "tests/DurationText.Acceptance/DurationText.Acceptance.csproj", "tests/DurationText.Acceptance/Package.cs", "tests/DurationText.Acceptance/Milestone1.cs", "tests/DurationText.Acceptance/Milestone3.cs", "tests/DurationText.Acceptance/Milestone4.cs", ".kurenai/validate.cs"],
    reward: { xp: 120, gold: 30, hp: 8 }
  });

})();
