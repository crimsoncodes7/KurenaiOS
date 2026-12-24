/* Kurenai OS — data/content/code-d6b.js
   Code · deepening module D6, Tooling, Git and collaboration · Part B · The
   project around the code, D6.6–D6.10 (docs/code-plan.md §3.2), done in a
   terminal and in Rider.

   Shared build settings (D6.6), analyzers and formatting (D6.7), GitHub
   Actions (D6.8), packages and versions (D6.9), licences (D6.10). Rider form
   (smoke75); COMMAND cards. The C# stays inside units 1 to 6.

   Every command was run with the .NET SDK 10.0.302 on 24 December 2026, and
   its output pasted; paths are shortened, times and repeated lines cut. The
   workflows were parsed, not run.                                          */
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
      run("d6b-layers", "What a property comes to be", C`Dictionary<string, string> shared = new() { ["Nullable"] = "enable", ["TreatWarningsAsErrors"] = "true" };
Dictionary<string, string> library = new();
Dictionary<string, string> oldTool = new() { ["TreatWarningsAsErrors"] = "false" };

Show("QuizScoring", shared, library);
Show("OldTool", shared, oldTool);

void Show(string project, Dictionary<string, string> first, Dictionary<string, string> second)
{
    Dictionary<string, string> result = new(first);
    foreach (var (name, value) in second) result[name] = value;      // the later file wins

    Console.WriteLine(project);
    foreach (var (name, value) in result) Console.WriteLine($"  {name} = {value}");
}`),
      page("Variations"),
      { h: "Warnings as errors: always, or only when it counts" },
      { table: { head: ["You want", "Write"], rows: [
        ["every build to stop at a warning", "`<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`"],
        ["only Release builds to stop", "the same line in a group with a condition, below"],
        ["just this one build to stop", "`dotnet build -warnaserror`"],
        ["one code to stay a warning", "`<WarningsNotAsErrors>CS0618</WarningsNotAsErrors>`"],
        ["one code to be silent", "`<NoWarn>$(NoWarn);CS1591</NoWarn>`"]
      ] } },
      xml("a group that counts in one configuration only", "<PropertyGroup Condition=\"'$(Configuration)' == 'Release'\">\n  <TreatWarningsAsErrors>true</TreatWarningsAsErrors>\n</PropertyGroup>"),
      { ul: [
        "`$(Name)` means: the value so far. `$(NoWarn);CS1591` **adds** to the list, where a plain `CS1591` would throw the rest of it away.",
        "With the condition you can try things out in Debug, and D6.8's machine, which builds Release, still refuses the warning."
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
      "The second build had nothing new to compile, so the compiler did not run and had nothing to say. `dotnet build --no-incremental` compiles everything again. Warnings as errors end this: a failed project is tried again every time.",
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
      "`dotnet run -c Relaese` does not complain. A configuration may have any name, so you get a build that is neither: no DEBUG, and not optimised as Release is. Look into `bin/`: the folder has your typing slip as its name.",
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
        "**Stop at a warning.** Turn on `TreatWarningsAsErrors`. Write `string s = null;` and build. Read the code of the error, then mend it.",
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
          [v[1] + " the solution in this folder as the users will get it, optimised. Type the command.", "dotnet " + v[0] + " -c Release", ["^dotnet " + v[0] + " (-c|--configuration) Release$"]],
          ["A second build says 0 warnings, for nothing was compiled. Type the command that compiles everything again.", "dotnet build --no-incremental", ["^dotnet build --no-incremental$"]],
          ["Which word must stand after #if, so that the lines below it are left out of a Release build?", "DEBUG", ["^(#if )?DEBUG$"]],
          ["Which configuration does dotnet pack build, when you do not say?", "Release", ["^[Rr]elease$"]],
          ["Stop at every warning, in this one build only. Type the command.", "dotnet build -warnaserror", ["^dotnet build (--|-|/)warnaserror\\+?$", "^dotnet build (--property:|-p:|/p:)TreatWarningsAsErrors=true$"]]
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

})();
