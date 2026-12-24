/* Kurenai OS — data/content/code-d4c.js
   Code · deepening module D4, Software design and architecture · Part C ·
   Wiring it together (docs/code-plan.md §3.2), done in Rider with the real
   Microsoft.Extensions packages: Hosting 10.0.11, which brings
   DependencyInjection, Logging, Configuration and Options.

   The dependency injection container (D4.11); logging, options, decision
   records and XML docs (D4.12). Rider form (smoke75); COMMAND cards. The
   part's project is "The Revision Planner, re-architected"
   (rp-d4c-architect; files from tools/code-projects/planner-layers/).
   Every program was built and run in a scratch project, and every output and
   message is pasted from that run.                                         */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function json(cap, src) { return { code: { lang: "json", src: src, cap: cap } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  var short = function (s) { s = String(s).replace(/^(Type the |Name the |Which |Write the )/, "").replace(/[.?…]$/, ""); return s.length > 52 ? s.slice(0, 50) + "…" : s; };

  K.add({ concepts: {
    "di-lifetimes": { name: "Container and lifetimes", lesson: "D4.11", about: "a service collection, singleton, scoped and transient, scopes, who disposes what" },
    "di-checks": { name: "Checking the wiring", lesson: "D4.11", about: "captive dependencies, ValidateScopes and ValidateOnBuild, a test that builds the graph" }
  } });

  /* ================================================================
     D4.11 The dependency injection container
     ================================================================ */
  lesson("D4.11", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "D4B wired a program by hand: `Main` builds every object and passes it to the next. For three classes that is the best way to do it.",
        "Now read a larger one. Every line must come after the lines it needs, and a new constructor parameter means finding every `new`."
      ] },
      cs("wiring by hand: right, clear, and already seven lines", C`var clock = TimeProvider.System;
var settings = new Settings("topics.json");
var topics = new FileTopics(settings);
var counted = new CountingTopics(topics);
var planner = new StudyPlanner(counted, clock);
var exporter = new Exporter(counted);
var commands = new Commands(planner, exporter);
Console.WriteLine(commands.Next());

record Settings(string File);
interface ITopicRepository { string First(); }
class FileTopics(Settings settings) : ITopicRepository { public string First() => $"Big O, from {settings.File}"; }
class CountingTopics(ITopicRepository inner) : ITopicRepository { public string First() => inner.First(); }
class StudyPlanner(ITopicRepository topics, TimeProvider clock)
{
    public TimeProvider Clock => clock;
    public string Next() => topics.First();
}
class Exporter(ITopicRepository topics) { public string Line() => topics.First(); }
class Commands(StudyPlanner planner, Exporter exporter)
{
    public Exporter Exporter => exporter;
    public string Next() => planner.Next();
}`),
      { ul: [
        "It also hides a decision. Is there **one** `FileTopics` for the whole program, or a new one each time? Here the answer is only in the order of the lines.",
        "A **dependency injection container** takes both jobs. You **register** each type once and say how long an object lives; the container reads the constructors and builds what is needed, in the right order.",
        "T2.12 used one in a desktop app. This lesson goes further: scopes, who disposes what, several services of one type, and the object that lives too long."
      ] },
      page("Core idea"),
      "Try everything in this lesson in a small console project of its own. Replace `Program.cs` with a listing and run it.",
      sh("a project to try things in", "dotnet new console -o Lab\ncd Lab\ndotnet add package Microsoft.Extensions.Hosting --version 10.0.11"),
      "The version is named to match .NET 10. Without it you get the newest package, made for a later .NET, and some names here may have changed.",
      cs("Program.cs: register, build, ask for the top object", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<ITopicRepository, MemoryTopics>();
services.AddSingleton(TimeProvider.System);
services.AddTransient<StudyPlanner>();

using ServiceProvider provider = services.BuildServiceProvider();

Console.WriteLine("Asking for a StudyPlanner:");
var planner = provider.GetRequiredService<StudyPlanner>();
Console.WriteLine(planner.Describe());

interface ITopicRepository { int Count { get; } }

class MemoryTopics : ITopicRepository
{
    public MemoryTopics() => Console.WriteLine("  building MemoryTopics");
    public int Count => 3;
}

class StudyPlanner
{
    private readonly ITopicRepository _topics;

    public StudyPlanner(ITopicRepository topics, TimeProvider clock)
    {
        Console.WriteLine("  building StudyPlanner");
        _topics = topics;
    }

    public string Describe() => $"{_topics.Count} topics, kept in {_topics.GetType().Name}";
}`),
      txt("what it prints", "Asking for a StudyPlanner:\n  building MemoryTopics\n  building StudyPlanner\n3 topics, kept in MemoryTopics"),
      { ul: [
        "`ServiceCollection` is a list of recipes: the type to ask for, what to build, how long it lives. Nothing is built yet.",
        "`BuildServiceProvider()` turns the list into the container, a `ServiceProvider`.",
        "`GetRequiredService<StudyPlanner>()` looks at `StudyPlanner`'s constructor, sees that it needs an `ITopicRepository` and a `TimeProvider`, gets those first, then calls the constructor.",
        "`AddSingleton<ITopicRepository, MemoryTopics>()` reads: whoever asks for `ITopicRepository` gets a `MemoryTopics`.",
        "`StudyPlanner` never sees the container. It is an ordinary class with a constructor, and a test still builds it with `new`."
      ] },
      page("Rules"),
      { h: "Three lifetimes" },
      "A **scope** is one piece of work with a start and an end: a web request, one command, one message from a queue. ASP.NET Core opens a scope for each request; elsewhere you open one yourself.",
      cs("a scope is made with CreateScope and ends when it is disposed", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<Single>();
services.AddScoped<Scoped>();
services.AddTransient<Transient>();
using ServiceProvider provider = services.BuildServiceProvider();

foreach (string name in new[] { "first", "second" })
{
    using IServiceScope scope = provider.CreateScope();
    IServiceProvider sp = scope.ServiceProvider;
    Console.WriteLine($"{name} scope");
    Console.WriteLine($"  singleton {sp.GetRequiredService<Single>().Id}, {sp.GetRequiredService<Single>().Id}");
    Console.WriteLine($"  scoped    {sp.GetRequiredService<Scoped>().Id}, {sp.GetRequiredService<Scoped>().Id}");
    Console.WriteLine($"  transient {sp.GetRequiredService<Transient>().Id}, {sp.GetRequiredService<Transient>().Id}");
}

class Single { static int _made; public int Id { get; } = ++_made; }
class Scoped { static int _made; public int Id { get; } = ++_made; }
class Transient { static int _made; public int Id { get; } = ++_made; }`),
      txt("what it prints: the numbers count how many were made", "first scope\n  singleton 1, 1\n  scoped    1, 1\n  transient 1, 2\nsecond scope\n  singleton 1, 1\n  scoped    2, 2\n  transient 3, 4"),
      { table: { head: ["Lifetime", "You get", "Use it for"], rows: [
        ["`AddSingleton`", "one for the life of the container", "settings, the clock, a cache; it must be safe to use from several threads"],
        ["`AddScoped`", "one for each scope", "state that belongs to one request or command, such as a `DbContext`"],
        ["`AddTransient`", "a new one each time it is asked for", "small objects with no shared state"]
      ] } },
      { h: "Who disposes what" },
      cs("three services that say when they are made and disposed", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<Connection>();
services.AddScoped<UnitOfWork>();
services.AddTransient<Page>();
services.AddSingleton(new Clock());      // we built this one

using (ServiceProvider provider = services.BuildServiceProvider())
{
    provider.GetRequiredService<Clock>();
    using (IServiceScope scope = provider.CreateScope())
    {
        scope.ServiceProvider.GetRequiredService<Page>();
        Console.WriteLine("-- the scope ends");
    }
    Console.WriteLine("-- the provider ends");
}
Console.WriteLine("-- done");

class Noisy : IDisposable
{
    protected Noisy() => Console.WriteLine("made " + GetType().Name);
    public void Dispose() => Console.WriteLine("disposed " + GetType().Name);
}
class Connection : Noisy;
class UnitOfWork(Connection connection) : Noisy { public Connection Connection => connection; }
class Page(UnitOfWork work) : Noisy { public UnitOfWork Work => work; }
class Clock : Noisy;`),
      txt("what it prints", "made Clock\nmade Connection\nmade UnitOfWork\nmade Page\n-- the scope ends\ndisposed Page\ndisposed UnitOfWork\n-- the provider ends\ndisposed Connection\n-- done"),
      { ul: [
        "The container disposes what it **built**: scoped and transient objects when their scope ends, singletons when the provider ends. The last one made goes first.",
        "`Clock` was never disposed. We built it and handed it over with `AddSingleton(new Clock())`, so it stays ours to dispose.",
        "Never call `Dispose` on a service you were given. Something else may still be using it."
      ] },
      { h: "More than one of a type" },
      cs("two rules, one refused, and all of them asked for together", C`using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

var services = new ServiceCollection();
services.AddSingleton<IRule, NotBlank>();
services.AddSingleton<IRule, NotTooLong>();
services.TryAddSingleton<IRule, Anything>();      // there is an IRule already: ignored
using ServiceProvider provider = services.BuildServiceProvider();

Console.WriteLine("one IRule:  " + provider.GetRequiredService<IRule>().GetType().Name);
Console.WriteLine("every IRule: " + string.Join(", ", provider.GetServices<IRule>().Select(r => r.GetType().Name)));

var checker = ActivatorUtilities.CreateInstance<Checker>(provider);
Console.WriteLine(checker.Check("  ") ?? "fine");
Console.WriteLine(checker.Check("Big O") ?? "fine");

interface IRule { string? Check(string title); }
class NotBlank : IRule { public string? Check(string t) => t.Trim() == "" ? "Give the topic a title." : null; }
class NotTooLong : IRule { public string? Check(string t) => t.Length > 60 ? "At most 60 characters." : null; }
class Anything : IRule { public string? Check(string t) => null; }

class Checker(IEnumerable<IRule> rules)
{
    public string? Check(string title) => rules.Select(r => r.Check(title)).FirstOrDefault(m => m is not null);
}`),
      txt("what it prints", "one IRule:  NotTooLong\nevery IRule: NotBlank, NotTooLong\nGive the topic a title.\nfine"),
      { ul: [
        "Registering a type twice is allowed. Asking for **one** gives the last; asking for `IEnumerable<IRule>` gives them all, in the order they were added.",
        "`TryAddSingleton` adds only when the type has no recipe yet. Libraries use it, so that your own registration wins.",
        "`ActivatorUtilities.CreateInstance<Checker>(provider)` builds a class nobody registered, filling its constructor from the container."
      ] },
      page("Variations"),
      { h: "A module, a host and a scope" },
      cs("one extension method for each part; the host puts them together", C`using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Services.AddPlanner();

using IHost host = builder.Build();
Console.WriteLine($"environment: {builder.Environment.EnvironmentName}");

await using (AsyncServiceScope scope = host.Services.CreateAsyncScope())
{
    var planner = scope.ServiceProvider.GetRequiredService<StudyPlanner>();
    Console.WriteLine(planner.Next());
}

static class PlannerServices
{
    /// <summary>Everything the planner needs, in one place.</summary>
    public static IServiceCollection AddPlanner(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddScoped<ITopicRepository, MemoryTopics>();
        services.AddScoped<StudyPlanner>();
        return services;
    }
}

interface ITopicRepository { string[] Load(); }
class MemoryTopics : ITopicRepository { public string[] Load() => ["Big O", "Vectors"]; }
class StudyPlanner(ITopicRepository topics) { public string Next() => "Study " + topics.Load()[0]; }`),
      txt("what it prints", "environment: Production\nStudy Big O"),
      { ul: [
        "`AddPlanner` is an extension method on `IServiceCollection`, the shape every .NET library uses (`AddHttpClient`, `AddDbContext`). `Program.cs` then reads like a list of parts.",
        "`Host.CreateApplicationBuilder` gives a console program what a web app has: a container, configuration from files, environment and command line, and logging (D4.12).",
        "The environment is `Production` unless `DOTNET_ENVIRONMENT` says otherwise.",
        "`CreateAsyncScope` with `await using` is the scope to choose in async code: it can also dispose services that are only `IAsyncDisposable`."
      ] },
      { h: "A factory, a decorator and a key" },
      cs("when the constructor alone does not say enough", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddSingleton<FileTopics>();
services.AddSingleton<ITopicRepository>(sp => new CountingTopics(sp.GetRequiredService<FileTopics>()));
services.AddKeyedSingleton<IExporter, CsvExporter>("csv");
services.AddKeyedSingleton<IExporter, JsonExporter>("json");
services.AddTransient<Report>();
using ServiceProvider provider = services.BuildServiceProvider();

var topics = provider.GetRequiredService<ITopicRepository>();
topics.Load(); topics.Load();
Console.WriteLine(topics);
Console.WriteLine(provider.GetRequiredService<Report>().Write());
Console.WriteLine(provider.GetRequiredKeyedService<IExporter>("json").Export("Big O"));

interface ITopicRepository { string[] Load(); }
class FileTopics : ITopicRepository { public string[] Load() => ["Big O"]; }
class CountingTopics(ITopicRepository inner) : ITopicRepository      // a decorator, D4.4
{
    private int _loads;
    public string[] Load() { _loads++; return inner.Load(); }
    public override string ToString() => $"{_loads} loads through {inner.GetType().Name}";
}

interface IExporter { string Export(string title); }
class CsvExporter : IExporter { public string Export(string title) => $"title\n{title}"; }
class JsonExporter : IExporter { public string Export(string title) => $$"""{"title":"{{title}}"}"""; }

class Report([FromKeyedServices("csv")] IExporter exporter) { public string Write() => exporter.Export("Vectors"); }`),
      txt("what it prints", "2 loads through FileTopics\ntitle\nVectors\n{\"title\":\"Big O\"}"),
      { ul: [
        "A **factory** (`sp => new …`) is for what the container cannot work out. Here it wraps one repository in another: D4.4's decorator, and the classes that use `ITopicRepository` never notice.",
        "`FileTopics` is registered under its own name, so the factory can ask for it without asking for itself.",
        "**Keyed services** name each choice. `[FromKeyedServices(\"csv\")]` on a constructor parameter picks one."
      ] },
      { h: "The real wiring, with one part replaced" },
      cs("what a test of the wiring does", C`using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

var services = new ServiceCollection();
services.AddSingleton<ITopicRepository, FileTopics>();
services.AddSingleton<StudyPlanner>();

// what a test does: the real registrations, with one replaced
services.Replace(ServiceDescriptor.Singleton<ITopicRepository, FakeTopics>());

using ServiceProvider provider = services.BuildServiceProvider(
    new ServiceProviderOptions { ValidateOnBuild = true, ValidateScopes = true });
Console.WriteLine(provider.GetRequiredService<StudyPlanner>().Next());
Console.WriteLine($"{services.Count} registrations");
foreach (ServiceDescriptor d in services)
    Console.WriteLine($"  {d.Lifetime} {d.ServiceType.Name} -> {d.ImplementationType?.Name}");

interface ITopicRepository { string First(); }
class FileTopics : ITopicRepository { public string First() => throw new IOException("no disk in a test"); }
class FakeTopics : ITopicRepository { public string First() => "Big O"; }
class StudyPlanner(ITopicRepository topics) { public string Next() => "Study " + topics.First(); }`),
      txt("what it prints", "Study Big O\n2 registrations\n  Singleton StudyPlanner -> StudyPlanner\n  Singleton ITopicRepository -> FakeTopics"),
      "A service collection is a list you can read and change before it is built. Unit tests still use `new`; one or two tests like this one check that the pieces fit.",
      page("Under the hood"),
      "The heart of a container is a dictionary and one method that calls itself.",
      cs("a container in about twenty-five lines", C`using System.Reflection;

var box = new TinyContainer();
box.Add<ITopicRepository, MemoryTopics>(single: true);
box.Add<StudyPlanner, StudyPlanner>(single: false);

var a = (StudyPlanner)box.Get(typeof(StudyPlanner));
var b = (StudyPlanner)box.Get(typeof(StudyPlanner));
Console.WriteLine(ReferenceEquals(a, b));
Console.WriteLine(ReferenceEquals(a.Topics, b.Topics));

class TinyContainer
{
    private readonly Dictionary<Type, (Type Build, bool Single)> _recipes = [];
    private readonly Dictionary<Type, object> _singles = [];

    public void Add<TAsk, TBuild>(bool single) where TBuild : TAsk => _recipes[typeof(TAsk)] = (typeof(TBuild), single);

    public object Get(Type asked)
    {
        if (_singles.TryGetValue(asked, out object? kept)) return kept;
        if (!_recipes.TryGetValue(asked, out var recipe)) throw new InvalidOperationException($"Nobody registered {asked.Name}.");

        ConstructorInfo constructor = recipe.Build.GetConstructors().Single();
        object[] arguments = constructor.GetParameters().Select(p => Get(p.ParameterType)).ToArray();
        object made = constructor.Invoke(arguments);

        if (recipe.Single) _singles[asked] = made;
        return made;
    }
}

interface ITopicRepository;
class MemoryTopics : ITopicRepository;
class StudyPlanner(ITopicRepository topics) { public ITopicRepository Topics => topics; }`),
      txt("what it prints", "False\nTrue"),
      { ul: [
        "`Get` finds the recipe, reads the constructor with **reflection** (asking a type about itself while the program runs), gets each parameter the same way, then calls the constructor.",
        "Two `StudyPlanner`s, so `False`; one `MemoryTopics` between them, so `True`.",
        "The real one adds scopes, disposal, factories, checks and thread safety. The idea is the same."
      ] },
      page("Pitfalls"),
      { h: "The object that lives too long" },
      cs("a scoped basket inside a singleton checkout", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddScoped<Basket>();
services.AddSingleton<Checkout>();          // lives for ever, and holds a Basket

using ServiceProvider provider = services.BuildServiceProvider();
foreach (string customer in new[] { "Aya", "Ben" })
{
    using IServiceScope scope = provider.CreateScope();
    var checkout = scope.ServiceProvider.GetRequiredService<Checkout>();
    checkout.Basket.Items.Add($"{customer}'s book");
    Console.WriteLine($"{customer} pays for: {string.Join(", ", checkout.Basket.Items)}");
}

class Basket { public List<string> Items { get; } = []; }
class Checkout(Basket basket) { public Basket Basket => basket; }`),
      txt("what it prints: Ben pays for Aya's book", "Aya pays for: Aya's book\nBen pays for: Aya's book, Ben's book"),
      "This is a **captive dependency**. The singleton is built once, with the first `Basket`, and keeps it for ever; a new scope makes no difference. Nothing throws. **A service must not hold one that lives a shorter time than itself.**",
      { h: "Ask the container to look for it" },
      cs("two checks, both off by default here", "using ServiceProvider provider = services.BuildServiceProvider(\n    new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });"),
      txt("the same registrations now fail at the start", "System.AggregateException: Some services are not able to be constructed (Error while validating the service descriptor 'ServiceType: Checkout Lifetime: Singleton ImplementationType: Checkout': Cannot consume scoped service 'Basket' from singleton 'Checkout'.)"),
      { ul: [
        "`ValidateOnBuild` tries every recipe when the container is built; `ValidateScopes` watches the lifetimes.",
        "A host turns both on in the `Development` environment only. The same program with the same mistake builds in Production, so set them yourself in a test.",
        "Neither looks inside a **factory** when the container is built: a mistake there throws only when the factory runs.",
        "Neither minds a **transient** held by a singleton, though it then lives as long as the singleton does."
      ] },
      { h: "The five messages you will meet" },
      txt("nobody registered Basket, which Checkout needs", "System.InvalidOperationException: Unable to resolve service for type 'Basket' while attempting to activate 'Checkout'."),
      txt("nobody registered the type you asked for", "System.InvalidOperationException: No service for type 'Basket' has been registered."),
      txt("a scoped service asked for outside any scope, with ValidateScopes on", "System.InvalidOperationException: Cannot resolve scoped service 'Basket' from root provider."),
      txt("two classes that need each other", "System.InvalidOperationException: A circular dependency was detected for the service of type 'Chicken'.\nChicken -> Egg -> Chicken"),
      txt("two public constructors, and neither has all the other's parameters", "System.InvalidOperationException: Unable to activate type 'TwoWays'. The following constructors are ambiguous:\nVoid .ctor(Basket)\nVoid .ctor(Egg2)"),
      "A circle is a design fault, not a wiring fault: move what they share into a third class that both can use.",
      { h: "The wrong class behind an interface" },
      cs("StudyPlanner is not an ITopicRepository", "services.AddSingleton<ITopicRepository, StudyPlanner>();"),
      txt("this one the compiler finds", "error CS0311: The type 'StudyPlanner' cannot be used as type parameter 'TImplementation' in the generic type or method 'ServiceCollectionServiceExtensions.AddSingleton<TService, TImplementation>(IServiceCollection)'. There is no implicit reference conversion from 'StudyPlanner' to 'ITopicRepository'."),
      { h: "Disposable transients from the root" },
      cs("the provider keeps each one until it ends itself", C`using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection();
services.AddTransient<Buffer>();

using (ServiceProvider provider = services.BuildServiceProvider())
{
    for (int i = 1; i <= 3; i++) provider.GetRequiredService<Buffer>();
    Console.WriteLine($"asked 3 times, disposed {Buffer.Disposed}");
}
Console.WriteLine($"provider gone, disposed {Buffer.Disposed}");

class Buffer : IDisposable
{
    public static int Disposed { get; private set; }
    public void Dispose() => Disposed++;
}`),
      txt("what it prints", "asked 3 times, disposed 0\nprovider gone, disposed 3"),
      "In a program that runs for days this is a memory leak. Ask inside a scope, or register a `Func<Buffer>` that calls `new`, and dispose what it gives you yourself.",
      page("Choosing"),
      { table: { head: ["Situation", "Choose", "Because"], rows: [
        ["a script, or five objects", "`new`, by hand, in `Main`", "nothing to learn, and the compiler checks it all"],
        ["a program that grows, or needs scopes", "a container", "one line for each type, and lifetimes in plain sight"],
        ["a web app or a worker service", "the host's container", "it is already there"],
        ["a unit test", "`new` with fakes", "the test shows exactly what the class gets"],
        ["a small value with no behaviour, such as a `Topic`", "`new`", "only services belong in the container"]
      ] } },
      { ul: [
        "The price of a container: a missing registration is found when the program runs, not when it compiles. That is why one test should build it with both checks on.",
        "It is not free either: the container reads types with reflection as it first builds them. For a tool that starts and stops in an instant, wiring by hand is the light choice."
      ] },
      page("Connections"),
      { ul: [
        "**Back:** 10.9 dependency inversion; T2.12 the container in a desktop app; T1.27 `AddDbContext`, which is scoped; D4.4 decorators; D4.10 layers.",
        "**Next:** D4.12 gets its logger and its settings through the same constructors.",
        "**The project:** milestones 1 and 2 of *The Revision Planner, re-architected*."
      ] },
      page("Good practice"),
      { ul: [
        "Register in one place, near `Main`. Only that place knows the container; no class takes an `IServiceProvider` (that is the *service locator*, and it hides what a class needs).",
        "Start with the lifetime the state needs. If a class holds nothing, singleton and transient behave alike.",
        "Seven constructor parameters are a message about the class, not about the container: it has too many jobs."
      ] },
      page("Practise"),
      { ul: [
        "**In the Lab:** in the checkout listing, make `Basket` a singleton. Then put it back and make `Checkout` scoped. Say what each prints before you run it.",
        "**The Revision Planner, re-architected, milestone 2:** `AddPlanner`, with a container that passes both checks."
      ] },
      page("Quick reference"),
      cs("the shapes", "services.AddSingleton<IFoo, Foo>();              // one\nservices.AddScoped<IFoo, Foo>();                 // one a scope\nservices.AddTransient<Foo>();                    // one each time\nservices.AddSingleton<IFoo>(sp => new Foo(sp.GetRequiredService<Bar>()));\nservices.AddKeyedSingleton<IFoo, Foo>(\"key\");    // [FromKeyedServices(\"key\")] IFoo foo\n\nusing var provider = services.BuildServiceProvider(\n    new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });\nusing var scope = provider.CreateScope();\nvar foo = scope.ServiceProvider.GetRequiredService<IFoo>();"),
      { ul: [
        "Never hold something that lives a shorter time than you do.",
        "The container disposes what it built, last made first.",
        "Last registration wins; `IEnumerable<T>` gives them all."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["Unable to resolve service for type … while attempting to activate …", "a constructor needs something nobody registered"],
        ["Cannot consume scoped service … from singleton …", "a captive dependency"],
        ["Cannot resolve scoped service … from root provider", "open a scope first"],
        ["A circular dependency was detected", "two classes need each other"]
      ] } }
    ],
    flashcards: [
      ["What are the three service lifetimes in .NET's container?", "Singleton: one for the container. Scoped: one for each scope. Transient: a new one each time."],
      ["What is a scope?", "One piece of work with a start and an end, such as a web request or a command. Scoped services live exactly that long."],
      ["What is a captive dependency?", "A shorter-lived service held by a longer-lived one, such as a scoped basket inside a singleton. It lives too long, and nothing throws."],
      ["Which two ServiceProviderOptions check the wiring?", "ValidateScopes (lifetimes) and ValidateOnBuild (every recipe can be built). A host turns both on in Development only."],
      ["Which services does the container dispose?", "The ones it built, last made first. An object you made and handed over stays yours to dispose."],
      ["A type is registered twice. What do you get when you ask for one?", "The last one registered. Asking for IEnumerable<T> gives them all, in the order they were added."],
      ["How do you decorate a service in the container?", "Register the inner class by its own name, then the interface with a factory that wraps it."],
      ["What does a container cost compared with wiring by hand?", "A missing registration is found when the program runs, not when it compiles. One test that builds the container brings that back."]
    ],
    quiz: [
      { q: "A singleton `ReportCache` takes a scoped `PlannerDb` in its constructor. In Production, with a default host, what happens?", opts: ["the build fails with CS0311", "the first `PlannerDb` is kept and shared for ever", "each scope gives the cache a fresh `PlannerDb`", "the host refuses to start"], ans: 1, why: "It is a captive dependency, and a host checks for those in Development only." },
      { q: "`AddSingleton(new Clock())` and `AddSingleton<Connection>()`: both are disposable. When the provider is disposed…", opts: ["both are disposed", "neither is disposed", "only the `Connection` is disposed", "only the `Clock` is disposed"], ans: 2, why: "The container disposes only what it built itself, and you built the Clock." },
      { q: "Two `IRule`s are registered. Which constructor parameter receives both?", opts: ["`IEnumerable<IRule> rules`", "`IRule rule`", "`(IRule, IRule) rules`", "`IServiceCollection rules`"], ans: 0, why: "Asking for IEnumerable of a type gives every registration of it; asking for the type gives the last." },
      { q: "Which mistake do `ValidateScopes` and `ValidateOnBuild` both miss?", opts: ["a constructor that needs an unregistered service", "a scoped service inside a singleton", "two classes that need each other", "a missing service asked for inside a factory"], ans: 3, why: "A factory is your own code: the container cannot see what it asks for until it runs." },
      { q: "A five-line script makes three objects. The best wiring is…", opts: ["a host with a scope for each line", "a container with every check turned on", "plain `new`, in `Main`", "a static `ServiceProvider` that every class can reach"], ans: 2, why: "By hand the compiler checks everything, and there is nothing to gain from a container yet." }
    ]
  });

  /* ================================================================
     D4.12 Logging, options and writing it down
     ================================================================ */
  K.add({ concepts: {
    "logging": { name: "Logging with ILogger", lesson: "D4.12", about: "categories, levels, message templates, where logs go, testing a log" },
    "options-pattern": { name: "The options pattern", lesson: "D4.12", about: "a settings class bound from configuration, checked at the start, read through IOptions" },
    "decision-records": { name: "Decision records and XML docs", lesson: "D4.12", about: "why a design was chosen, in one page; what a member promises, beside it" }
  } });

  lesson("D4.12", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "The program is in layers and wired by a container. Three questions are left, and each is asked when you are not there.",
        "**What did it do?** Someone says it lost a topic last night. `Console.WriteLine` has scrolled away, and it mixed the program's answers with its notes to itself.",
        "**What was it told?** The file name, the limits and the days are numbers in the code, or strings read from configuration in nine places, each with its own spelling.",
        "**Why is it like this?** In March you will ask why the topics are in a JSON file and not a database. The code says what it does. It cannot say what you turned down."
      ] },
      "The answers are a **logger**, an **options class** and a page of plain writing.",
      page("Core idea"),
      { h: "A logger comes in through the constructor" },
      cs("Program.cs in D4.11's Lab project", C`using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Services.AddSingleton<StudyPlanner>();
using IHost host = builder.Build();

var planner = host.Services.GetRequiredService<StudyPlanner>();
planner.Rate(3, 4);
planner.Rate(3, 9);

class StudyPlanner(ILogger<StudyPlanner> log)
{
    public void Rate(int topicId, int confidence)
    {
        log.LogDebug("Rate asked for topic {TopicId}", topicId);
        if (confidence is < 1 or > 5)
        {
            log.LogWarning("Refused confidence {Confidence} for topic {TopicId}", confidence, topicId);
            return;
        }
        log.LogInformation("Rated topic {TopicId} at {Confidence}", topicId, confidence);
    }
}`),
      txt("what it prints", "info: StudyPlanner[0]\n      Rated topic 3 at 4\nwarn: StudyPlanner[0]\n      Refused confidence 9 for topic 3"),
      { ul: [
        "The host has registered logging already. `ILogger<StudyPlanner>` is a logger whose **category** is the class's full name, so each line says who wrote it.",
        "Each line has a **level**. The debug line is missing because `Information` is the lowest level shown unless you say otherwise.",
        "`{TopicId}` is not string interpolation: there is no `$`. It is a named hole, and the values follow in order."
      ] },
      { h: "Settings come in the same way" },
      cs("a class with defaults, bound to one section of the configuration", C`using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
{
    ["Planner:DataFile"] = "topics.json",
    ["Planner:DaysWhenNew"] = "14"
});
builder.Services.AddOptions<PlannerOptions>().BindConfiguration(PlannerOptions.Section);
builder.Services.AddSingleton<StudyPlanner>();

using IHost host = builder.Build();
Console.WriteLine(host.Services.GetRequiredService<StudyPlanner>().Describe());

public sealed class PlannerOptions
{
    public const string Section = "Planner";
    public string DataFile { get; set; } = "planner.json";
    public int DaysWhenNew { get; set; } = 30;
    public int MostDays { get; set; } = 30;
}

class StudyPlanner(IOptions<PlannerOptions> options)
{
    private readonly PlannerOptions _o = options.Value;
    public string Describe() => $"{_o.DataFile}: a new topic counts as {_o.DaysWhenNew} days, at most {_o.MostDays}";
}`),
      txt("what it prints", "topics.json: a new topic counts as 14 days, at most 30"),
      { ul: [
        "`PlannerOptions` is an ordinary class: public properties that can be set, each with a sensible default.",
        "`BindConfiguration(\"Planner\")` fills it from the section with that name. `MostDays` was not set, so its default stays.",
        "`StudyPlanner` asks for `IOptions<PlannerOptions>` and reads `.Value`. It knows nothing of files or environment variables.",
        "The values here are in the code so that you can run it. In a real program they come from 11.3's layers: `appsettings.json`, then environment variables (`Planner__MostDays=45`), then the command line (`--Planner:MostDays=60`). The later one wins."
      ] },
      page("Rules"),
      { h: "Six levels" },
      { table: { head: ["Level", "Say", "Example"], rows: [
        ["`Trace`", "every small step, for a hunt", "Compared scores 97 and 170"],
        ["`Debug`", "what a developer wants while working", "Rate asked for topic 3"],
        ["`Information`", "a thing the program is for has happened", "Rated topic 3 at 4"],
        ["`Warning`", "odd, and the program went on", "Refused confidence 9 for topic 3"],
        ["`Error`", "this piece of work failed", "Could not save topics.json"],
        ["`Critical`", "the program cannot go on", "The disk is full"]
      ] } },
      json("appsettings.json: what is shown, by category", "{\n  \"Logging\": {\n    \"LogLevel\": { \"Default\": \"Warning\", \"StudyPlanner\": \"Debug\" }\n  }\n}"),
      txt("the first program again, with that file beside it", "dbug: StudyPlanner[0]\n      Rate asked for topic 3\ninfo: StudyPlanner[0]\n      Rated topic 3 at 4\ndbug: StudyPlanner[0]\n      Rate asked for topic 3\nwarn: StudyPlanner[0]\n      Refused confidence 9 for topic 3"),
      { ul: [
        "The longest matching category wins: `Planner.Core` covers every class in that namespace, and `Planner.Core.StudyPlanner` covers one.",
        "The code never changes. You turn one class up while you look for a fault, and down again after."
      ] },
      { h: "Templates, not `$` strings" },
      cs("the same words twice, written as JSON for a machine to read", C`using Microsoft.Extensions.Logging;

using ILoggerFactory factory = LoggerFactory.Create(b => b.AddJsonConsole());
ILogger log = factory.CreateLogger("Planner");

int topicId = 3, minutes = 25;
log.LogInformation("Studied topic {TopicId} for {Minutes} minutes", topicId, minutes);
log.LogInformation($"Studied topic {topicId} for {minutes} minutes");`),
      txt("look at State", "{\"EventId\":0,\"LogLevel\":\"Information\",\"Category\":\"Planner\",\"Message\":\"Studied topic 3 for 25 minutes\",\"State\":{\"TopicId\":3,\"Minutes\":25,\"{OriginalFormat}\":\"Studied topic {TopicId} for {Minutes} minutes\"}}\n{\"EventId\":0,\"LogLevel\":\"Information\",\"Category\":\"Planner\",\"Message\":\"Studied topic 3 for 25 minutes\",\"State\":{\"{OriginalFormat}\":\"Studied topic 3 for 25 minutes\"}}"),
      { ul: [
        "The template keeps `TopicId` and `Minutes` as values. A log tool can then answer \"every line about topic 3\", or count one kind of line. This is **structured logging**.",
        "The `$` string is glued together first. Only text is left, and it is glued even when the level is switched off.",
        "Holes are filled **by order**, not by name. Name them in PascalCase, after what they hold."
      ] },
      { h: "Check the settings before the work starts" },
      cs("two rules, and one place that reports them", C`using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Services.AddOptions<PlannerOptions>()
    .BindConfiguration("Planner")
    .Validate(o => o.DaysWhenNew >= 0, "Planner:DaysWhenNew cannot be negative.")
    .Validate(o => o.DataFile.Trim() != "", "Planner:DataFile needs a file name.")
    .ValidateOnStart();

using IHost host = builder.Build();
try
{
    host.Services.GetRequiredService<IStartupValidator>().Validate();
}
catch (OptionsValidationException e)
{
    foreach (string failure in e.Failures) Console.Error.WriteLine("Settings: " + failure);
    return 2;
}
Console.WriteLine("The settings are fine.");
return 0;

public sealed class PlannerOptions
{
    public string DataFile { get; set; } = "planner.json";
    public int DaysWhenNew { get; set; } = 30;
}`),
      txt("run with --Planner:DaysWhenNew=-1 \"--Planner:DataFile= \" (exit code 2)", "Settings: Planner:DaysWhenNew cannot be negative.\nSettings: Planner:DataFile needs a file name."),
      { ul: [
        "`ValidateOnStart` marks the rules to be checked when the host starts. `await host.RunAsync()` and `StartAsync()` do it for you; a command that never starts its host asks `IStartupValidator`, as here.",
        "Without it, a bad setting is noticed at the first `.Value`, perhaps an hour in.",
        "Every broken rule is reported, not only the first."
      ] },
      page("Variations"),
      { h: "Logs that stay out of the output" },
      cs("the answer goes to the output, the log to the error stream", C`using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Console;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Services.Configure<ConsoleLoggerOptions>(o => o.LogToStandardErrorThreshold = LogLevel.Trace);
using IHost host = builder.Build();

var log = host.Services.GetRequiredService<ILogger<Program>>();
log.LogInformation("Reading {File}", "topics.json");
Console.WriteLine("1. Big O");`),
      { ul: [
        "Run it with `2>/dev/null` (the error stream thrown away; in PowerShell `2>$null`) and only `1. Big O` is left.",
        "A command-line tool must do this: another program may be reading its output."
      ] },
      { h: "Scopes, and log lines written as methods" },
      cs("a source generator writes the two methods' bodies", C`using Microsoft.Extensions.Logging;

using ILoggerFactory factory = LoggerFactory.Create(b => b
    .SetMinimumLevel(LogLevel.Debug)
    .AddSimpleConsole(o => { o.IncludeScopes = true; o.SingleLine = true; }));
ILogger log = factory.CreateLogger("Import");

using (log.BeginScope("file {File}", "week-12.csv"))
{
    log.RowsRead(40);
    log.RowSkipped(17, "no title");
}

static partial class ImportLog
{
    [LoggerMessage(EventId = 1, Level = LogLevel.Information, Message = "Read {Rows} rows")]
    public static partial void RowsRead(this ILogger log, int rows);

    [LoggerMessage(EventId = 2, Level = LogLevel.Warning, Message = "Skipped row {Row}: {Reason}")]
    public static partial void RowSkipped(this ILogger log, int row, string reason);
}`),
      txt("what it prints", "info: Import[1] => file week-12.csv Read 40 rows\nwarn: Import[2] => file week-12.csv Skipped row 17: no title"),
      { ul: [
        "`BeginScope` adds the same fact to every line inside the `using`. It has nothing to do with the container's scopes.",
        "`[LoggerMessage]` turns a line into a typed method: the compiler checks the holes against the parameters, and no work is done when the level is off. Choose it for lines in a busy loop.",
        "The number in brackets is the event id, the same for every line of that kind."
      ] },
      { h: "A test that reads the log" },
      cs("a logger that keeps what it is told", C`using Microsoft.Extensions.Logging;

var log = new ListLogger<StudyPlanner>();
var planner = new StudyPlanner(log);
planner.Rate(3, 9);

(LogLevel level, string text) = log.Entries.Single();
Console.WriteLine($"{level}: {text}");

/// <summary>A logger for tests: it keeps what it is told.</summary>
class ListLogger<T> : ILogger<T>
{
    public List<(LogLevel Level, string Text)> Entries { get; } = [];
    public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;
    public bool IsEnabled(LogLevel level) => true;
    public void Log<TState>(LogLevel level, EventId id, TState state, Exception? error, Func<TState, Exception?, string> format) =>
        Entries.Add((level, format(state, error)));
}

class StudyPlanner(ILogger<StudyPlanner> log)
{
    public void Rate(int topicId, int confidence)
    {
        if (confidence is < 1 or > 5) log.LogWarning("Refused confidence {Confidence} for topic {TopicId}", confidence, topicId);
    }
}`),
      txt("what it prints", "Warning: Refused confidence 9 for topic 3"),
      "Most tests do not care: give the class `NullLogger<StudyPlanner>.Instance` (in `Microsoft.Extensions.Logging.Abstractions`). Test a log line only when somebody relies on it. Options need no container either: `Options.Create(new PlannerOptions { MostDays = 5 })`.",
      { h: "Settings that change while the program runs" },
      cs("the same setting read three ways, before and after the file changes", C`using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

string file = Path.Combine(Path.GetTempPath(), "d4-lab-settings.json");
File.WriteAllText(file, """{ "Planner": { "MostDays": 30 } }""");

IConfigurationRoot config = new ConfigurationBuilder().AddJsonFile(file).Build();
var services = new ServiceCollection();
services.AddSingleton<IConfiguration>(config);
services.AddOptions<PlannerOptions>().BindConfiguration("Planner");
using ServiceProvider provider = services.BuildServiceProvider();

Show();
File.WriteAllText(file, """{ "Planner": { "MostDays": 60 } }""");
config.Reload();
Show();
File.Delete(file);

void Show()
{
    using IServiceScope scope = provider.CreateScope();
    IServiceProvider sp = scope.ServiceProvider;
    Console.WriteLine($"IOptions {sp.GetRequiredService<IOptions<PlannerOptions>>().Value.MostDays}"
        + $" · IOptionsSnapshot {sp.GetRequiredService<IOptionsSnapshot<PlannerOptions>>().Value.MostDays}"
        + $" · IOptionsMonitor {sp.GetRequiredService<IOptionsMonitor<PlannerOptions>>().CurrentValue.MostDays}");
}

public sealed class PlannerOptions { public int MostDays { get; set; } = 30; }`),
      txt("what it prints", "IOptions 30 · IOptionsSnapshot 30 · IOptionsMonitor 30\nIOptions 30 · IOptionsSnapshot 60 · IOptionsMonitor 60"),
      { table: { head: ["Ask for", "It holds", "Lifetime"], rows: [
        ["`IOptions<T>`", "the values from the first read", "singleton; the usual choice"],
        ["`IOptionsSnapshot<T>`", "the values as each scope begins to use them", "scoped, so never in a singleton"],
        ["`IOptionsMonitor<T>`", "`CurrentValue`, always the latest", "singleton"]
      ] } },
      { h: "A decision record" },
      txt("docs/decisions/0001-keep-topics-in-a-json-file.md", "# 1. Keep the topics in a JSON file\n\nStatus: accepted, 24 December 2026\n\n## Context\nOne person uses the planner, on one computer, with at most a few hundred\ntopics. Every command reads them all and may change one.\n\n## Decision\nThe topics are kept in one JSON file, behind ITopicRepository.\n\n## Consequences\n+ Nothing to install; the file can be read and mended by hand.\n+ Tests need only a temporary folder.\n- Two copies of the program at once can lose a change.\n- Every save writes the whole file.\n\n## Turned down\nSQLite: safer with two writers, but it needs a schema and migrations.\nWorth another look when the planner runs on a server."),
      { ul: [
        "An **architecture decision record** (ADR) is one page about one choice: what was true, what was chosen, what it costs, what lost.",
        "Write it on the day. The options you turned down are the part nobody can rebuild later.",
        "Number them, keep them beside the code, and never rewrite an old one. When you change your mind, write a new record and mark the old one *superseded by record 7*."
      ] },
      { h: "XML docs" },
      cs("what a member promises, written where Rider can show it", "/// <summary>Scores one topic. Weak topics come first; at the same confidence,\n/// the one left longest.</summary>\n/// <param name=\"confidence\">From 1 (shaky) to 5 (solid).</param>\n/// <param name=\"days\">Whole days since it was last studied.</param>\n/// <returns>Confidence times 100, less the days, with at most\n/// <see cref=\"MostDays\"/> of them counted.</returns>\n/// <exception cref=\"ArgumentOutOfRangeException\">The confidence is not from 1 to 5.</exception>\npublic static int Score(int confidence, int days)"),
      { ul: [
        "Say what the signature cannot: the units, the limits, what happens at the edge, what is thrown. `Gets the score` above `GetScore` is noise.",
        "`<see cref=\"…\"/>` is a link: a rename follows it, and the compiler checks it once the next setting is on.",
        "Set `<GenerateDocumentationFile>true</GenerateDocumentationFile>` in the project file. The compiler then writes the comments to an XML file beside the DLL, and warns about each public member with none."
      ] },
      page("Pitfalls"),
      { h: "The last lines are missing" },
      cs("a short program that leaves in a hurry", C`using Microsoft.Extensions.Logging;

ILoggerFactory factory = LoggerFactory.Create(b => b.AddConsole());
ILogger log = factory.CreateLogger("Planner");
for (int i = 0; i < 1000; i++) log.LogInformation("Line {Number}", i);
Environment.Exit(0);`),
      { ul: [
        "It should print 1000 lines. The last ones often go missing, and how many changes from run to run.",
        "The console logger puts lines in a queue, and another thread writes them. Disposing the factory (or the host) waits for the queue to empty, so put a `using` on it and let `Main` end by `return`."
      ] },
      { h: "Settings that are not found" },
      cs("two hosts, one appsettings.json", C`using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
Console.WriteLine("found: " + (builder.Configuration["Planner:DataFile"] ?? "nothing"));

HostApplicationBuilder other = Host.CreateApplicationBuilder(new HostApplicationBuilderSettings
{
    Args = args,
    ContentRootPath = AppContext.BaseDirectory
});
Console.WriteLine("found: " + (other.Configuration["Planner:DataFile"] ?? "nothing"));`),
      txt("run from the folder above, with dotnet run --project Lab", "found: nothing\nfound: topics.json"),
      { ul: [
        "A console host looks for `appsettings.json` in the **current folder**, not beside the program. A missing file is not an error, so every setting quietly keeps its default.",
        "Point `ContentRootPath` at `AppContext.BaseDirectory`, and have the project copy the file there:"
      ] },
      { code: { lang: "xml", cap: "in the .csproj", src: "<ItemGroup>\n  <None Update=\"appsettings.json\" CopyToOutputDirectory=\"PreserveNewest\" />\n</ItemGroup>" } },
      { h: "A setting with the wrong name" },
      cs("the class says MostDays, the configuration says MaxDays", C`using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

HostApplicationBuilder builder = Host.CreateApplicationBuilder(args);
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> { ["Planner:MaxDays"] = "60" });
if (args.Contains("strict"))
    builder.Services.AddOptions<PlannerOptions>().BindConfiguration("Planner", o => o.ErrorOnUnknownConfiguration = true);
else
    builder.Services.AddOptions<PlannerOptions>().BindConfiguration("Planner");

using IHost host = builder.Build();
Console.WriteLine(host.Services.GetRequiredService<IOptions<PlannerOptions>>().Value.MostDays);

public sealed class PlannerOptions { public int MostDays { get; set; } = 30; }`),
      txt("run it, then run it with the argument strict", "30\n\nSystem.InvalidOperationException: 'ErrorOnUnknownConfiguration' was set on the provided BinderOptions, but the following properties were not found on the instance of PlannerOptions: 'MaxDays'"),
      { h: "The exception in the wrong place" },
      cs("the exception comes first, before the template", "log.LogError(\"Could not read {File}: {Error}\", \"topics.json\", e);   // only text\nlog.LogError(e, \"Could not read {File}\", \"topics.json\");              // the exception itself"),
      "Both print the message and the stack trace on a console. Only the second hands the exception over as an exception, for a tool that groups faults by type. And log it **once**, where it is dealt with: logging and then throwing again fills the log with the same fault at every level.",
      { h: "Secrets in the log" },
      "A log is copied, mailed and kept for months. Never log a password, a key, a token or a whole request. Log the id.",
      { h: "Compiler errors and warnings" },
      txt("no using Microsoft.Extensions.Logging: the Log… methods are extension methods", "error CS1061: 'ILogger<StudyPlanner>' does not contain a definition for 'LogInformation' and no accessible extension method 'LogInformation' accepting a first argument of type 'ILogger<StudyPlanner>' could be found (are you missing a using directive or an assembly reference?)"),
      txt("GenerateDocumentationFile is on, and Clear has no comment", "warning CS1591: Missing XML comment for publicly visible type or member 'StudyQueue.Clear()'"),
      txt("a cref to a class whose name is spelt wrong", "warning CS1574: XML comment has cref attribute 'Score' that could not be resolved"),
      txt("the parameter was renamed, and its comment was not", "warning CS1572: XML comment has a param tag for 'count', but there is no parameter by that name"),
      page("Choosing"),
      { table: { head: ["You want to say", "Put it in", "Not in"], rows: [
        ["the answer to the user", "the output", "the log"],
        ["what happened, for whoever runs it", "the log", "a comment"],
        ["a number that may differ on another machine", "the options class", "a `const`"],
        ["a rule of the subject (confidence is 1 to 5)", "the domain code", "a setting"],
        ["a key or a password", "user secrets or the environment (T1.27)", "`appsettings.json`"],
        ["what a member promises", "an XML doc on it", "a decision record"],
        ["why this design and not that one", "a decision record", "a comment in one of ten files"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 11.3 configuration in layers; T1.27 settings and secrets in an API; T2.15 a desktop app's settings; D4.9 results, which say what a refusal is; D4.11 the container that hands these out.",
        "**Next:** D5B tests a whole program with its settings replaced; D6B's package needs XML docs for people who cannot see its code.",
        "**The project:** milestones 3 and 5 of *The Revision Planner, re-architected*."
      ] },
      page("Good practice"),
      { ul: [
        "Libraries and inner layers take `ILogger<T>` and `IOptions<T>`; only `Program.cs` decides where logs go and where settings come from.",
        "One options class for each part, with defaults that work, checked before the work starts.",
        "Read your own log once as the person who will have to use it at night. Delete the lines that say nothing."
      ] },
      page("Practise"),
      { ul: [
        "**In the Lab:** turn `StudyPlanner` up to `Debug` with an environment variable instead of a file (`Logging__LogLevel__StudyPlanner=Debug`).",
        "**The Revision Planner, re-architected, milestone 3:** settings and logs. **Milestone 5:** a decision record, and XML docs with no warnings."
      ] },
      page("Quick reference"),
      cs("the shapes", "class StudyPlanner(ILogger<StudyPlanner> log, IOptions<PlannerOptions> options)\n\nlog.LogInformation(\"Rated topic {TopicId} at {Confidence}\", id, confidence);\nlog.LogError(exception, \"Could not read {File}\", path);\n\nbuilder.Services.AddOptions<PlannerOptions>()\n    .BindConfiguration(\"Planner\")\n    .Validate(o => o.MostDays >= 0, \"Planner:MostDays cannot be negative.\")\n    .ValidateOnStart();"),
      { ul: [
        "Trace · Debug · Information · Warning · Error · Critical.",
        "`--Planner:MostDays=60` on the command line; `Planner__MostDays=60` in the environment.",
        "A record: Status · Context · Decision · Consequences."
      ] }
    ],
    flashcards: [
      ["What is a logger's category, and why have one?", "Usually the full name of the class that logs. It says who wrote a line, and each category can be turned up or down by itself."],
      ["What are the six log levels, lowest first?", "Trace, Debug, Information, Warning, Error, Critical."],
      ["Why write a log message with {TopicId} and not with a $ string?", "The value is kept with its name, so logs can be searched by it. A $ string leaves only text."],
      ["What is the options pattern?", "An ordinary class with defaults, bound to a section of the configuration and handed out as IOptions<T>."],
      ["What does ValidateOnStart add to an options class's rules?", "They are checked when the host starts, not at the first read, so a bad setting stops the program before any work."],
      ["Where does a console host look for appsettings.json?", "In the current folder, unless ContentRootPath says otherwise. A missing file is not an error."],
      ["Where should a command-line tool write its logs?", "To the error stream, so that its output holds only its answers."],
      ["What does an architecture decision record hold?", "One choice: its status, the context, the decision, the consequences, and what was turned down."],
      ["What should an XML doc comment say?", "What the signature cannot: units, limits, what happens at the edges, what is thrown."]
    ],
    quiz: [
      { q: "`log.LogInformation(\"Topic {Id} in {Subject}\", subject, id)` compiles. What is logged?", opts: ["the names are matched, so it is right", "nothing: the names do not match the arguments", "the subject as `Id` and the id as `Subject`", "a FormatException when it runs"], ans: 2, why: "Holes are filled by order, so the two values change places without a word." },
      { q: "`appsettings.json` says `Planner:MaxDay`; the class has `MostDays = 30`. By default the program…", opts: ["runs with 30 and says nothing", "refuses to start", "logs a warning and uses 0", "fails when `.Value` is read"], ans: 0, why: "An unknown key is ignored by the binder, so the property keeps its default." },
      { q: "A singleton needs a setting that may change while it runs. It should ask for…", opts: ["`IOptions<T>`", "`IOptionsSnapshot<T>`", "`IConfigurationRoot`", "`IOptionsMonitor<T>`"], ans: 3, why: "The monitor is a singleton with the latest value; a snapshot is scoped, and a singleton may not hold it." },
      { q: "The planner refuses a confidence of 9 and carries on. Which level fits the log line?", opts: ["`Critical`", "`Warning`", "`Error`", "`Trace`"], ans: 1, why: "Something odd happened and the program went on: no piece of its work failed." },
      { q: "You chose a JSON file over SQLite and want the next reader to know why. Write it…", opts: ["in the log, at `Information`", "in the summary of every storage class", "in a decision record beside the code", "in `appsettings.json`, as a setting"], ans: 2, why: "A decision and what it cost belong to no single member, and they must outlive the code." }
    ]
  });

  /* ================================================================
     retrieval cards (command cards) for D4C
     ================================================================ */
  K.add({ cards: {
    "d4c-lifetimes": { title: "Services and lifetimes", lesson: "D4.11", concepts: ["di-lifetimes"], kind: "command",
      vary: function (r) {
        var pair = pick(r, [["ITopicRepository", "FileTopics"], ["INotifier", "MailNotifier"], ["IExporter", "CsvExporter"]]), i = pair[0], c = pair[1];
        var q = pick(r, [
          ["Register " + c + " for " + i + " on services: one object for the whole program.", "services.AddSingleton<" + i + ", " + c + ">();", ["^services\\.AddSingleton<" + i + ", ?" + c + ">\\(\\);?$"]],
          ["Register " + c + " for " + i + " on services: one object for each web request.", "services.AddScoped<" + i + ", " + c + ">();", ["^services\\.AddScoped<" + i + ", ?" + c + ">\\(\\);?$"]],
          ["Register " + c + " for " + i + " on services: a new object every time it is asked for.", "services.AddTransient<" + i + ", " + c + ">();", ["^services\\.AddTransient<" + i + ", ?" + c + ">\\(\\);?$"]],
          ["Write the expression that gets an " + i + " from provider, and throws when nobody registered it.", "provider.GetRequiredService<" + i + ">()", ["^provider\\.GetRequiredService<" + i + ">\\(\\);?$"]],
          ["Write the constructor parameter, named all, that receives every registered " + i + ".", "IEnumerable<" + i + "> all", ["^IEnumerable<" + i + "> all$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(i).join("a service").split(c).join("a class")), params: [i], answer: q[1], accept: q[2], hint: "services.Add…<What is asked for, What is built>(); · GetRequiredService · IEnumerable<T>." };
      } },
    "d4c-checks": { title: "Is the wiring right?", lesson: "D4.11", concepts: ["di-checks"], kind: "command",
      vary: function (r) {
        var pair = pick(r, [["ReportCache", "PlannerDb"], ["Checkout", "Basket"], ["Scheduler", "UserSession"]]), s = pair[0], d = pair[1];
        var q = pick(r, [
          ["A singleton " + s + " holds a scoped " + d + ". What is this mistake called (two words)?", "captive dependency", ["^(a )?captive dependency$"]],
          ["Which ServiceProviderOptions property finds a scoped " + d + " inside a singleton " + s + "?", "ValidateScopes", ["^ValidateScopes( ?= ?true)?$"]],
          ["Which ServiceProviderOptions property tries every registration when the container is built?", "ValidateOnBuild", ["^ValidateOnBuild( ?= ?true)?$"]],
          ["Write the expression that opens a scope on provider, so that a scoped " + d + " can be asked for.", "provider.CreateScope()", ["^provider\\.Create(Async)?Scope\\(\\);?$"]],
          ["In which environment does a host check scopes by itself (one word)?", "Development", ["^Development$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(s).join("a service").split(d).join("another")), params: [s], answer: q[1], accept: q[2], ci: true, hint: "It is held by something that outlives it · two Validate… properties · CreateScope · the environment you work in." };
      } },
    "d4c-logging": { title: "A useful log line", lesson: "D4.12", concepts: ["logging"], kind: "command",
      vary: function (r) {
        var t = pick(r, ["StudyPlanner", "Importer", "ReportWriter"]), id = pick(r, ["TopicId", "Rows", "Minutes"]), v = pick(r, ["count", "n", "value"]);
        var q = pick(r, [
          ["Write the constructor parameter, named log, that gives " + t + " its own logger.", "ILogger<" + t + "> log", ["^ILogger<" + t + "> log$"]],
          ["Log \"Done: 5\" at Information on log, for any number: the template is Done: and a hole named " + id + ", filled by the variable " + v + ".", "log.LogInformation(\"Done: {" + id + "}\", " + v + ");", ["^log\\.LogInformation\\(\"Done: \\{" + id + "\\}\", ?" + v + "\\);?$"]],
          ["Write the line that logs the caught exception e as an error on log, with the message Import failed.", "log.LogError(e, \"Import failed\");", ["^log\\.LogError\\((exception: ?)?e, ?\"Import failed\\.?\"\\);?$"]],
          ["Which level says: odd, but the program went on (one word)?", "Warning", ["^(LogLevel\\.)?Warning$"]],
          ["Type the environment variable's name that sets the log level of " + t + ".", "Logging__LogLevel__" + t, ["^Logging__LogLevel__" + t + "$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(t).join("a class")), params: [t], answer: q[1], accept: q[2], hint: "ILogger<T> · no $ before the template · the exception goes first · two underscores for each colon." };
      } },
    "d4c-options": { title: "Settings as a class", lesson: "D4.12", concepts: ["options-pattern"], kind: "command",
      vary: function (r) {
        var s = pick(r, ["Planner", "Export", "Mail"]), p = pick(r, ["MostDays", "Folder", "Limit"]);
        var q = pick(r, [
          ["Write the constructor parameter, named options, through which a class gets its " + s + "Options.", "IOptions<" + s + "Options> options", ["^IOptions<" + s + "Options> options$"]],
          ["Finish the line: services.AddOptions<" + s + "Options>() … with the call that fills it from the section " + s + ".", ".BindConfiguration(\"" + s + "\")", ["^\\.?BindConfiguration\\(\"" + s + "\"\\);?$"]],
          ["Type the command-line argument that sets " + p + " in the section " + s + " to 5.", "--" + s + ":" + p + "=5", ["^--" + s + ":" + p + "[= ]\"?5\"?$"]],
          ["Type the environment variable's name for " + p + " in the section " + s + ".", s + "__" + p, ["^" + s + "__" + p + "$"]],
          ["Which call, after .Validate(…), has the rules checked before any work is done?", "ValidateOnStart", ["^\\.?ValidateOnStart(\\(\\))?;?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(s).join("Some").split(p).join("a setting")), params: [s], answer: q[1], accept: q[2], hint: "IOptions<T> · BindConfiguration · --Section:Name=value · Section__Name · ValidateOnStart." };
      } },
    "d4c-written": { title: "Writing it down", lesson: "D4.12", concepts: ["decision-records"], kind: "command",
      vary: function (r) {
        var m = pick(r, ["MostDays", "Score", "StudyPlanner"]);
        var q = pick(r, [
          ["Write the XML doc tag that links to " + m + ", so that a rename follows it.", "<see cref=\"" + m + "\"/>", ["^(/// )?<see cref=\"" + m + "\" ?/>$"]],
          ["Which tag holds one line about what " + m + " is or does (just its name)?", "summary", ["^<?summary>?$"]],
          ["Which project property has the compiler write the doc comments to a file, and warn when a public member has none?", "GenerateDocumentationFile", ["^<?GenerateDocumentationFile>?(true</GenerateDocumentationFile>)?$"]],
          ["Which section of a decision record says what the choice costs and brings (one word)?", "Consequences", ["^(## )?Consequences$"]],
          ["An old decision no longer holds, and record 7 replaces it. Write the old one's new status (three words and the number).", "superseded by record 7", ["^superseded by (record |ADR |number )?0*7$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(m).join("a member")), params: [m], answer: q[1], accept: q[2], ci: true, hint: "see cref · summary · GenerateDocumentationFile · Context, Decision, Consequences · superseded." };
      } }
  } });

  /* ================================================================
     the part's project, built in Rider; its files are generated into
     code-projects-files.js from tools/code-projects/planner-layers/
     ================================================================ */
  K.project("rp-d4c-architect", {
    unit: "D4C", title: "The Revision Planner, re-architected", folder: "planner-layers", solution: "PlannerLayers.sln",
    scaffoldVersion: 1, minValidator: "1.1.0", sdk: ".NET 10 SDK",
    summary: "Capstone 4's planner again, working, but all in one file. Move it into three projects with a container, settings, logs and results, while its tests stay green. Built in Rider.",
    brief: [
      "The planner works, and `src/Planner.Cli/Program.cs` holds all of it: the commands, the rule, the JSON file, the date and an exception for every refusal. Give it a shape **without changing what it does**.",
      { ul: [
        "`tests/Planner.Acceptance` starts the real program, types into it and reads what it prints. It is green before you begin, and every milestone asks that it still is.",
        "`tests/Planner.Layers` reads the project files and the built assemblies: which project references which, and what each one uses. Milestones 1–4 turn it green.",
        "`src/Planner.Core` and `src/Planner.Storage` are there and empty. Work in small moves: move one thing, build, test, commit.",
        "The names, settings and messages the tests look for are all in `BRIEF.md`.",
        "`Directory.Build.props`, both of Kurenai's test projects and `.kurenai/validate.cs` are **protected**."
      ] }
    ],
    milestones: [
      { id: "m1", title: "Three projects, pointing inwards", lessons: ["D4.8", "D4.10"], about: "Topic, ITopicRepository and StudyPlanner in Planner.Core, which references nothing; the JSON file in Planner.Storage; the commands in Planner.Cli. The program does what it did.",
        checks: [{ type: "tests", class: "Milestone0" }, { type: "tests", class: "Milestone1" }] },
      { id: "m2", title: "The container", lessons: ["D4.11"], about: "AddPlanner registers everything, and the container builds with both checks on. The host makes it; nothing in src calls new StudyPlanner.",
        checks: [{ type: "tests", class: "Milestone0" }, { type: "tests", class: "Milestone2" }, { type: "source", path: "src", forbids: ["new\\s+StudyPlanner\\s*\\("] }, { type: "source", path: "src/Planner.Cli", contains: ["Host\\.Create(Empty)?ApplicationBuilder"] }] },
      { id: "m3", title: "Settings and logs", lessons: ["D4.12"], about: "Three settings bound to an options class and checked before the first line is read; logs with templates, on the error stream; quiet by default from any folder.",
        checks: [{ type: "tests", class: "Milestone0" }, { type: "tests", class: "Milestone3" }, { type: "source", path: "src", contains: ["ILogger<StudyPlanner>"], forbids: ["\\.Log(Trace|Debug|Information|Warning|Error|Critical)\\(\\s*(\\w+\\s*,\\s*)?\\$"] }] },
      { id: "m4", title: "Results at the edges", lessons: ["D4.9"], about: "An ordinary refusal is a Result with its reason, and StudyPlanner.cs throws nothing. A broken file is still an exception, caught in one place.",
        checks: [{ type: "tests", class: "Milestone0" }, { type: "tests", class: "Milestone4" }, { type: "source", path: "src/Planner.Core/StudyPlanner.cs", forbids: ["\\bthrow\\b"] }] },
      { id: "m5", title: "Written down, tested and committed", lessons: ["D4.12"], about: "A decision record, XML docs on every public member of the core, eight or more of your own tests, no warnings, committed.",
        checks: [
          { type: "tests", class: "Milestone0" },
          { type: "source", path: "docs/decisions/0001-layers.md", contains: ["(?m)^Status:[ \\t]*[^\\s#]", "(?m)^## Context\\s+[^\\s#]", "(?m)^## Decision\\s+[^\\s#]", "(?m)^## Consequences\\s+[^\\s#]"] },
          { type: "source", path: "src/Planner.Core/Planner.Core.csproj", contains: ["<GenerateDocumentationFile>\\s*true"], forbids: ["NoWarn", "CS1591"] },
          { type: "source", path: "src/Planner.Core", forbids: ["#pragma\\s+warning\\s+disable"] },
          { type: "owntests", prefix: "Planner.Tests.", min: 8 }, { type: "warnings", max: 0 }, { type: "git" }
        ] }
    ],
    protected: ["Directory.Build.props", "tests/Planner.Acceptance/Planner.Acceptance.csproj", "tests/Planner.Acceptance/Terminal.cs", "tests/Planner.Acceptance/Milestone0.cs", "tests/Planner.Layers/Planner.Layers.csproj", "tests/Planner.Layers/Solution.cs", "tests/Planner.Layers/Wiring.cs", "tests/Planner.Layers/Milestone1.cs", "tests/Planner.Layers/Milestone2.cs", "tests/Planner.Layers/Milestone3.cs", "tests/Planner.Layers/Milestone4.cs", ".kurenai/validate.cs"],
    reward: { xp: 150, gold: 40, hp: 8 }
  });
})();
