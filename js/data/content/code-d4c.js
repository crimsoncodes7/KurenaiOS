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
      sh("a project to try things in", "dotnet new console -o Lab\ncd Lab\ndotnet add package Microsoft.Extensions.Hosting"),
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
        "They miss two things: a **transient** held by a singleton, and anything a **factory** asks for."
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
      "In a program that runs for days this is a memory leak. Ask inside a scope, or register a factory that hands objects over (`Func<Buffer>`) and dispose them yourself.",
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
        "**In the Lab:** change `Basket` to a singleton, then `Checkout` to scoped. Say what each prints before you run it.",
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
      } }
  } });
})();
