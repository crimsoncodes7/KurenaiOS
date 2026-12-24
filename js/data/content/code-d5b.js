/* Kurenai OS — data/content/code-d5b.js
   Code · deepening module D5, Testing in depth · Part B · Testing the real
   thing, D5.5–D5.10 (docs/code-plan.md §3.2), done in Rider with the real
   tools.

   Mocking (D5.5), whole-API tests (D5.6), real databases (D5.7), interface
   tests and tests that flake (D5.8), debugging (D5.9), benchmarks and a
   profiler (D5.10). Rider form (smoke75); COMMAND cards.

   Versions, all built and run on .NET 10 (SDK 10.0.302): NSubstitute 6.2.0,
   Microsoft.AspNetCore.Mvc.Testing 10.0.16, EF Core 10.0.16,
   Avalonia.Headless.XUnit 12.2.2 (xunit.v3 3.2.2), BenchmarkDotNet 0.15.8.
   Testcontainers 4.17.0 needs Docker, so its listing is compiled only, and
   D5.7 says so. Every other listing was run in a scratch project, and every
   output and message is pasted from that run. The part's project, "Test the
   Lending Library's API" (rp-d5b-library-api), is at the end; its files are
   in tools/code-projects/library-api/.                                     */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function xml(cap, src) { return { code: { lang: "xml", src: src, cap: cap } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  var short = function (s) { s = String(s).replace(/^(Type the |Name the |Which |Write the )/, "").replace(/[.?…]$/, ""); return s.length > 52 ? s.slice(0, 50) + "…" : s; };

  /* ================================================================
     D5.5 Mocking with NSubstitute
     ================================================================ */
  K.add({ concepts: {
    "substitutes": { name: "Substitutes", lesson: "D5.5", about: "Substitute.For, Returns, argument matchers, what an unprepared member answers" },
    "call-checks": { name: "Checking calls", lesson: "D5.5", about: "Received and DidNotReceive, when a call is the result, tests that say too much" }
  } });

  lesson("D5.5", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "10.5 swapped the clock and the notifier for **test doubles** written by hand. A clock has one member, so that is quick.",
        "Most interfaces are longer. To test one rule you still have to write every member, and a second test wants different answers, so it needs a second class."
      ] },
      cs("one answer that matters, two members that are only there for the compiler", C`class WetSaturday : IForecast
{
    public int RainChance(DateOnly day) => day == new DateOnly(2026, 5, 2) ? 80 : 20;
    public Task<int> RainChanceAsync(DateOnly day, CancellationToken stop) => throw new NotImplementedException();
    public string Place => throw new NotImplementedException();
}`),
      { ul: [
        "A **mocking library** makes such a class for you while the test runs. You say only what matters: *when asked this, answer that*.",
        "This lesson uses **NSubstitute**. It calls its doubles **substitutes**; most people say *mocks*.",
        "10.5 showed three lines of it. Here is the rest: what it does, where it lets a wrong test pass, and when not to use it."
      ] },
      page("Core idea"),
      sh("a class library and its tests", "dotnet new classlib -o Courts\ndotnet new xunit -o Courts.Tests\ndotnet add Courts.Tests reference Courts\ndotnet add Courts.Tests package NSubstitute --version 6.2.0\ndotnet add Courts.Tests package NSubstitute.Analyzers.CSharp --version 1.0.17\nrm Courts/Class1.cs Courts.Tests/UnitTest1.cs     # the templates' empty files"),
      cs("Courts/RainCheck.cs: a tennis club texts people when rain is likely", C`namespace Courts;

public record Booking(string Phone, int Court, DateOnly Day);

public interface IForecast
{
    int RainChance(DateOnly day);                                     // 0 to 100
    Task<int> RainChanceAsync(DateOnly day, CancellationToken stop = default);
    string Place { get; }
}

public interface ITexts
{
    void Send(string phone, string message);
}

public class RainCheck(IForecast forecast, ITexts texts)
{
    /// <summary>Texts everyone whose day looks wet. Returns how many it texted.</summary>
    public int Warn(IEnumerable<Booking> bookings)
    {
        int sent = 0;
        foreach (Booking b in bookings)
        {
            if (forecast.RainChance(b.Day) < 60) continue;
            texts.Send(b.Phone, $"Court {b.Court}: rain is likely on {b.Day:O}.");
            sent++;
        }
        return sent;
    }
}`),
      cs("Courts.Tests/RainCheckTests.cs: two substitutes, one test", C`using NSubstitute;

namespace Courts.Tests;

public class RainCheckTests
{
    private static readonly DateOnly Saturday = new(2026, 5, 2), Sunday = new(2026, 5, 3);

    [Fact]
    public void Only_the_wet_day_is_warned()
    {
        // arrange
        var forecast = Substitute.For<IForecast>();
        forecast.RainChance(Saturday).Returns(80);
        forecast.RainChance(Sunday).Returns(20);
        var texts = Substitute.For<ITexts>();

        // act
        int sent = new RainCheck(forecast, texts).Warn(
            [new Booking("111", 1, Saturday), new Booking("222", 2, Sunday)]);

        // assert
        Assert.Equal(1, sent);
        texts.Received(1).Send("111", "Court 1: rain is likely on 2026-05-02.");
        texts.DidNotReceive().Send("222", Arg.Any<string>());
    }
}`),
      sh("run it, or press the green mark beside the test in Rider", "dotnet test Courts.Tests\n# Passed!  - Failed:     0, Passed:     1, Skipped:     0, Total:     1"),
      { fig: { w: 560, h: 150, items: [
        { node: "F", at: [90, 45], t: "forecast", shape: "box", w: 120, h: 40, c: "accent2" },
        { node: "R", at: [280, 45], t: "RainCheck", shape: "box", w: 120, h: 40, c: "good" },
        { node: "T", at: [470, 45], t: "texts", shape: "box", w: 120, h: 40, c: "accent3" },
        { edge: ["R", "F"], dir: true }, { edge: ["R", "T"], dir: true },
        { text: [90, 92], t: "Returns(80)", c: "accent2" }, { text: [90, 112], t: "you set the answer", c: "muted" },
        { text: [280, 92], t: "the only real code", c: "good" },
        { text: [470, 92], t: "Received(1)", c: "accent3" }, { text: [470, 112], t: "you check the call", c: "muted" }
      ], cap: "The code under test is real. Questions go to one substitute, and actions go to the other." } },
      { ul: [
        "`Substitute.For<IForecast>()` makes an object that is an `IForecast`. No class of yours is needed.",
        "`forecast.RainChance(Saturday).Returns(80)` reads as it looks. From now on that call answers 80.",
        "`texts.Received(1).Send(…)` is an **assertion**: exactly one such call was made, or the test fails.",
        "`Arg.Any<string>()` means *whatever was passed here*."
      ] },
      page("Rules"),
      { h: "What it answers when you said nothing" },
      cs("ask a substitute nobody prepared", C`using NSubstitute;

var forecast = Substitute.For<IForecast>();
Console.WriteLine($"int:       {forecast.RainChance(1)}");
Console.WriteLine($"string:    \"{forecast.Place}\"");
Console.WriteLine($"Task<int>: {await forecast.RainChanceAsync(1)}");
Console.WriteLine($"array:     {forecast.Hourly(1).Length} items");
Console.WriteLine($"interface: another substitute, whose Hour is {forecast.Clock.Hour}");
Console.WriteLine($"List<int>: null? {forecast.WetDays() is null}");
Console.WriteLine($"record:    null? {forecast.Latest() is null}");

public record Report(int Chance);
public interface IClock { int Hour { get; } }
public interface IForecast
{
    string Place { get; }
    IClock Clock { get; }
    int RainChance(int day);
    Task<int> RainChanceAsync(int day);
    int[] Hourly(int day);
    List<int> WetDays();
    Report Latest();
}`),
      txt("what it prints", "int:       0\nstring:    \"\"\nTask<int>: 0\narray:     0 items\ninterface: another substitute, whose Hour is 0\nList<int>: null? True\nrecord:    null? True"),
      { ul: [
        "Numbers are 0, a `string` is empty, a `Task` is already finished, an array is empty.",
        "A member that returns an **interface** gives you another substitute, so `forecast.Clock.Hour` works with no preparation.",
        "A `List<int>` or a `record` is **null**, even though its type says it never is. If your code throws a `NullReferenceException` in a test, look here first."
      ] },
      { h: "Which call does an answer belong to?" },
      cs("matchers: any value, a condition, or one exact value", C`using NSubstitute;

var tariff = Substitute.For<ITariff>();
tariff.Price(Arg.Any<int>(), Arg.Any<string>()).Returns(10m);          // the general rule first
tariff.Price(Arg.Is<int>(hour => hour >= 18), Arg.Any<string>()).Returns(14m);
tariff.Price(9, "junior").Returns(4m);                                 // then the special case

Console.WriteLine($"noon, adult:  {tariff.Price(12, "adult")}");
Console.WriteLine($"7 pm, adult:  {tariff.Price(19, "adult")}");
Console.WriteLine($"9 am, junior: {tariff.Price(9, "junior")}");

public interface ITariff { decimal Price(int hour, string who); }`),
      txt("what it prints", "noon, adult:  10\n7 pm, adult:  14\n9 am, junior: 4"),
      { ul: [
        "A plain value matches with `Equals`. `Arg.Any<T>()` matches everything, `Arg.Is<T>(x => …)` what passes the test.",
        "Two rules can fit one call. The **last one you wrote** wins, so go from general to special.",
        "Use `Arg.` only while you set an answer or check a call. Never pass one to the code under test."
      ] },
      page("Variations"),
      { h: "Several answers, a worked-out answer, a failure" },
      cs("Returns with a list, with a lambda, and ThrowsAsync", C`using NSubstitute;
using NSubstitute.ExceptionExtensions;

var forecast = Substitute.For<IForecast>();

forecast.RainChanceAsync(1).Returns(30, 60, 90);                       // one after the other
Console.WriteLine($"{await forecast.RainChanceAsync(1)} {await forecast.RainChanceAsync(1)} "
                + $"{await forecast.RainChanceAsync(1)} {await forecast.RainChanceAsync(1)}");

forecast.RainChanceAsync(Arg.Is<int>(d => d > 1)).Returns(call => call.Arg<int>() * 10);
Console.WriteLine(await forecast.RainChanceAsync(4));                  // worked out from the argument

forecast.RainChanceAsync(0).ThrowsAsync(new HttpRequestException("no answer"));
Task<int> asked = forecast.RainChanceAsync(0);
Console.WriteLine("the call itself is fine");
try { await asked; }
catch (HttpRequestException e) { Console.WriteLine("await: " + e.Message); }

public interface IForecast { Task<int> RainChanceAsync(int day); }`),
      txt("what it prints", "30 60 90 90\n40\nthe call itself is fine\nawait: no answer"),
      { ul: [
        "With several values, each call takes the next one, and the last one repeats. A step may be a lambda that throws, and that is how to test a retry: `Returns(_ => throw new TimeoutException(), _ => 30)`.",
        "For an async method, `Returns(30)` is enough: NSubstitute wraps the value in a finished task.",
        "`ThrowsAsync` puts the exception **inside the task**, where a real `HttpClient` puts it. `Throws` would throw at the call, before any `await`."
      ] },
      { h: "Checking the calls" },
      cs("how many, with what, in which order", C`using NSubstitute;

var texts = Substitute.For<ITexts>();
texts.Send("111", "Rain on Saturday.");                                // what the code under test did
texts.Send("222", "Rain on Sunday.");

texts.Received(1).Send("111", Arg.Any<string>());                      // exactly once
texts.Received().Send(Arg.Any<string>(), Arg.Is<string>(m => m.Contains("Sunday")));   // at least once
texts.DidNotReceive().Send("333", Arg.Any<string>());
texts.ReceivedWithAnyArgs(2).Send(default!, default!);                 // two calls, whatever was in them
Received.InOrder(() =>
{
    texts.Send("111", Arg.Any<string>());
    texts.Send("222", Arg.Any<string>());
});
Console.WriteLine("every check passed");

try { texts.Received(1).Send("111", "Rain on Sunday."); }
catch (Exception e) { Console.WriteLine($"{e.GetType().Name}\n{e.Message}"); }

public interface ITexts { void Send(string phone, string message); }`),
      txt("what it prints: a failed check lists what did arrive, with * around the parts that differ", "every check passed\nReceivedCallsException\nExpected to receive exactly 1 call matching:\n    Send(\"111\", \"Rain on Sunday.\")\nActually received no matching calls.\nReceived 2 non-matching calls (non-matching arguments indicated with '*' characters):\n    Send(\"111\", *\"Rain on Saturday.\"*)\n    Send(*\"222\"*, \"Rain on Sunday.\")"),
      { h: "Keeping an argument; a void method that fails" },
      cs("Arg.Do runs on each call, When … Do is for methods that return nothing", C`using NSubstitute;

var texts = Substitute.For<ITexts>();
var phones = new List<string>();
texts.Send(Arg.Do<string>(phones.Add), Arg.Any<string>());             // keep every phone number
texts.When(t => t.Send("000", Arg.Any<string>()))
     .Do(_ => throw new InvalidOperationException("no such number"));  // a void method that fails

texts.Send("111", "Rain");
texts.Send("222", "Rain");
try { texts.Send("000", "Rain"); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

Console.WriteLine($"{phones.Count} calls: {string.Join(" ", phones)}");

public interface ITexts { void Send(string phone, string message); }`),
      txt("what it prints", "no such number\n3 calls: 111 222 000"),
      "Collect the arguments and you can use ordinary asserts on them. That often reads better than a long `Arg.Is`.",
      page("Under the hood"),
      "How can a class exist that nobody wrote? .NET can build types while a program runs. `DispatchProxy` does it with nothing to install: every call on the interface lands in one method, `Invoke`.",
      cs("a mocking library in about fifteen lines", C`using System.Reflection;

IForecast forecast = DispatchProxy.Create<IForecast, Tiny>();          // a class made while we run
var tiny = (Tiny)(object)forecast;                                     // the same object, by its other name
tiny.Answers["RainChance"] = 80;

Console.WriteLine(forecast.RainChance(1));
Console.WriteLine(forecast.WindSpeed(2));
Console.WriteLine(string.Join(", ", tiny.Calls));

public interface IForecast { int RainChance(int day); int WindSpeed(int day); }

public class Tiny : DispatchProxy
{
    public Dictionary<string, object> Answers { get; } = [];
    public List<string> Calls { get; } = [];

    protected override object? Invoke(MethodInfo? method, object?[]? args)
    {
        Calls.Add($"{method!.Name}({string.Join(", ", args!)})");
        return Answers.TryGetValue(method.Name, out object? answer)
            ? answer
            : Activator.CreateInstance(method.ReturnType);             // the default: 0 for an int
    }
}`),
      txt("what it prints", "80\n0\nRainChance(1), WindSpeed(2)"),
      { ul: [
        "Two parts: a table of answers, and a list of calls. `Returns` fills the first, `Received` reads the second.",
        "NSubstitute gets its class from a library named Castle DynamicProxy. The new class **implements your interface**, or **inherits from your class** and overrides what it can.",
        "*What it can* is the whole of the next page's first case: C# lets a child class override only `virtual`, `abstract` or `override` members (8.6)."
      ] },
      page("Pitfalls"),
      { h: "A class whose methods are not virtual" },
      cs("five calls and no calls are both \"true\"", C`using NSubstitute;

var forecast = Substitute.For<Forecast>();                             // a class, not an interface
Console.WriteLine($"asked once: {forecast.RainChance(1)}");
forecast.Received(5).RainChance(1);
forecast.DidNotReceive().RainChance(1);
Console.WriteLine("called five times, and never: both checks pass");
forecast.RainChance(1).Returns(80);

public class Forecast
{
    public int RainChance(int day)                                     // not virtual
    {
        Console.WriteLine("  (the real method ran)");
        return 5;
    }
}`),
      txt("what it prints, shortened", "  (the real method ran)\nasked once: 5\n  (the real method ran)\n  (the real method ran)\ncalled five times, and never: both checks pass\n  (the real method ran)\nUnhandled exception. NSubstitute.Exceptions.CouldNotSetReturnDueToNoLastCallException: Could not find a call to return from.\n…\nIf you substituted for a class rather than an interface, check that the call to your substitute was on a virtual/abstract member.\nReturn values cannot be configured for non-virtual/non-abstract members."),
      { ul: [
        "The substitute cannot override `RainChance`, so the real method runs and NSubstitute never hears of it.",
        "`Returns` at least throws. `Received` is worse: with nothing to check, it **passes, whatever happened**.",
        "Substitute interfaces. The analyzer package you added finds this while you type:"
      ] },
      txt("the build, with NSubstitute.Analyzers.CSharp in the test project", "warning NS1000: Member RainChance can not be intercepted. Only interface members and virtual, overriding, and abstract members can be intercepted."),
      { h: "Half the arguments with matchers" },
      cs("is the Any for the row, or for the column?", C`using NSubstitute;

var grid = Substitute.For<IGrid>();
grid.Cost(0, Arg.Any<int>()).Returns(9);

public interface IGrid { int Cost(int row, int column); }`),
      txt("what it says, shortened", "NSubstitute.Exceptions.AmbiguousArgumentsException: Cannot determine argument specifications to use. Please use specifications for all arguments of the same type."),
      "`Arg.Any<int>()` returns an ordinary 0 and leaves a note for NSubstitute. With another 0 beside it, it cannot tell which one the note is about. Write `grid.Cost(Arg.Is(0), Arg.Any<int>())`: once one argument has a matcher, give every argument of that type one.",
      { h: "Checking an object that has changed since" },
      cs("the list had one phone in it when it was saved", C`using NSubstitute;

var log = Substitute.For<ILog>();
var phones = new List<string> { "111" };
log.Save(phones);                                                      // one phone in it now
phones.Clear();                                                        // the code tidies up after itself

try { log.Received(1).Save(Arg.Is<List<string>>(p => p.Count == 1)); }
catch (Exception e) { Console.WriteLine(e.Message); }

public interface ILog { void Save(List<string> phones); }`),
      txt("what it prints", "Expected to receive exactly 1 call matching:\n    Save(p => (p.Count == 1))\nActually received no matching calls.\nReceived 1 non-matching call (non-matching arguments indicated with '*' characters):\n    Save(*List<String>*)"),
      "A substitute keeps the **reference**, not a copy. By the time you ask, the list is empty. Copy what you need at the time of the call: `log.Save(Arg.Do<List<string>>(p => copy = [.. p]))`.",
      { h: "A test that says how, not what" },
      cs("two bookings on one day; the test counts the questions", "var forecast = Substitute.For<IForecast>();\nnew RainCheck(forecast, Substitute.For<ITexts>()).Warn(\n    [new Booking(\"111\", 1, Saturday), new Booking(\"222\", 2, Saturday)]);\nforecast.Received(2).RainChance(Saturday);"),
      txt("someone makes Warn ask only once a day: faster, still right, and red", "NSubstitute.Exceptions.ReceivedCallsException : Expected to receive exactly 2 calls matching:\n    RainChance(…)\nActually received 1 matching call:\n    RainChance(…)"),
      "Nobody was promised two questions. **Check calls that do something** (a text sent, a card charged). For calls that only ask, set the answer and check the result.",
      { h: "The substitute agrees with your mistake" },
      cs("green in the test, silent for real customers", C`using NSubstitute;

var forecast = Substitute.For<IForecast>();
forecast.RainChance(1).Returns(80);                                    // we believed: a percentage
Console.WriteLine($"with the substitute: wet = {new RainCheck(forecast).IsWet(1)}");
Console.WriteLine($"with the service:    wet = {new RainCheck(new RealForecast()).IsWet(1)}");

public interface IForecast { double RainChance(int day); }
public class RealForecast : IForecast { public double RainChance(int day) => 0.8; }   // it sends a share
public class RainCheck(IForecast forecast) { public bool IsWet(int day) => forecast.RainChance(day) >= 60; }`),
      txt("what it prints", "with the substitute: wet = True\nwith the service:    wet = False"),
      "The substitute says what you **believe** the service says. It can never tell you that you are wrong. Only a test against the real thing, or a saved real answer, can (D5.6, D5.7).",
      page("Choosing"),
      { table: { head: ["The dependency", "In a test, use", "Because"], rows: [
        ["your own quick, pure code", "the real thing", "a double would only hide a fault"],
        ["the clock", "`FakeTimeProvider` (T2.13)", "time must move, not only answer"],
        ["one or two members", "a class by hand (10.5)", "plain C#, and it can check itself"],
        ["a long interface, or an action to check", "a substitute", "one line for each thing that matters"],
        ["a store with rules of its own", "a fake with a list inside, or the real database (D5.7)", "save then load must agree"],
        ["`HttpClient`", "an `HttpMessageHandler` by hand (T1.19)", "the class is not an interface, and `GetAsync` is not virtual"]
      ] } },
      "**Moq** and **FakeItEasy** do the same job with other words. Learn one well; the traps are the same.",
      page("Connections"),
      { ul: [
        "**Back:** 10.5 dummies, stubs, fakes, spies and mocks; 10.9 depend on an interface; 8.6 `virtual`; D1.11 reflection; D5.1 a stand-in cannot test the thing it stands in for.",
        "**Next:** D5.6 puts a substitute into a whole running API.",
        "**The project:** *Test the Lending Library's API* asks for a test with a substitute in it."
      ] },
      page("Good practice"),
      { ul: [
        "Substitute your **own** interfaces, at the edge of the program. Wrap a library you did not write behind one (D4.3) and substitute that.",
        "One `Received` in a test is usually enough. Five mean the class does five jobs, or the test repeats the code.",
        "If the setting-up is longer than the test, the class asks for too much. Listen to it before you reach for a bigger mock.",
        "Watch every new test fail once. A `Received` that cannot fail looks exactly like one that passes."
      ] },
      page("Practise"),
      { ul: [
        "**In Courts.Tests:** write *A failed text does not stop the others*. Make `texts` throw for one phone with `When … Do`, and check that the next one still gets its message. It is red: now change `Warn`.",
        "**Then:** a `[Theory]` for a rain chance of 59, 60 and 61. Which of the three finds `<` written as `<=`?",
        "**Break it:** give a class to `Substitute.For`, and read what the analyzer says."
      ] },
      page("Quick reference"),
      cs("the shapes", C`var forecast = Substitute.For<IForecast>();
forecast.RainChance(day).Returns(80);                      // or 80, 60, 20 in turn
forecast.RainChance(Arg.Any<DateOnly>()).Returns(80);
forecast.RainChanceAsync(day).ThrowsAsync(new HttpRequestException());

texts.Received(1).Send("111", Arg.Any<string>());
texts.DidNotReceive().Send("222", Arg.Any<string>());
texts.DidNotReceiveWithAnyArgs().Send(default!, default!);
texts.When(t => t.Send("000", Arg.Any<string>())).Do(_ => throw new InvalidOperationException());`),
      { ul: [
        "Interfaces, not classes: only virtual members can be replaced.",
        "One matcher in a call: matchers for all arguments of that type.",
        "Questions: `Returns`, then check the result. Actions: `Received`."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["CouldNotSetReturnDueToNoLastCallException", "the member is not virtual, or `Returns(…)` itself set up another substitute"],
        ["AmbiguousArgumentsException", "use `Arg.Is(value)` for the other arguments too"],
        ["ReceivedCallsException", "the check failed; read the calls it lists"],
        ["warning NS1000, NS1001", "this member cannot be replaced or checked"]
      ] } }
    ],
    flashcards: [
      ["In NSubstitute, what does Substitute.For<IForecast>() give you?", "An object that implements IForecast, from a class made while the test runs. It answers defaults and records every call."],
      ["Which NSubstitute call checks that something was sent exactly once?", "texts.Received(1).Send(…). It is an assertion: it throws if the count is wrong."],
      ["Why can NSubstitute not replace an ordinary method of a class?", "It works by inheriting and overriding, and C# overrides only virtual, abstract or override members. The real method runs."],
      ["What does Received(5) do for a method that is not virtual?", "It passes, whatever happened: NSubstitute never saw the call. The analyzer package warns with NS1001."],
      ["Two Returns rules fit the same call. Which one answers?", "The one set up last. So write the general rule first and the special case after it."],
      ["What does a substitute return for a List<int> you did not set up?", "null, even though the type says it is never null. Arrays and strings come back empty."],
      ["When should a test check a call, not a result?", "When the call is the outcome: a text sent, a card charged. A call that only asks should be free to change."],
      ["Throws or ThrowsAsync for an async method?", "ThrowsAsync: the exception sits in the task and appears at the await, as a real one would."],
      ["What can a substitute never tell you?", "That you misunderstood the real thing. It repeats what you believe about it."]
    ],
    quiz: [
      { q: "`Substitute.For<Forecast>()`, where `Forecast` is a class and `RainChance` is not virtual. `forecast.Received(3).RainChance(1)`, with no earlier call…", opts: ["throws a ReceivedCallsException", "passes, and checks nothing", "does not compile", "returns 3"], ans: 1, why: "The call goes to the real method, so NSubstitute never takes part and nothing is compared." },
      { q: "`t.Price(9, \"junior\").Returns(4m);` is followed by `t.Price(Arg.Any<int>(), Arg.Any<string>()).Returns(10m);`. What does `t.Price(9, \"junior\")` give?", opts: ["4, as an exact match always wins", "10, as the later rule wins", "0, as the two rules clash", "an AmbiguousArgumentsException"], ans: 1, why: "The most recent rule that fits is used, so special cases must be written after general ones." },
      { q: "A `Warn` method asks the forecast, then sends texts. Which check is most likely to break when the code is only tidied?", opts: ["`Assert.Equal(1, sent)`", "`texts.Received(1).Send(\"111\", …)`", "`forecast.Received(2).RainChance(day)`", "`texts.DidNotReceive().Send(\"222\", …)`"], ans: 2, why: "How often it asks is a detail nobody was promised; who gets a text is the result." },
      { q: "`grid.Cost(0, Arg.Any<int>())` throws an AmbiguousArgumentsException. The fix:", opts: ["`grid.Cost(Arg.Is(0), Arg.Any<int>())`", "`grid.Cost(0, 0)` with a second Returns", "make `Cost` virtual", "call `Returns` twice"], ans: 0, why: "With a matcher for both ints, NSubstitute knows which argument each one belongs to." },
      { q: "Every test with a substituted payment service is green. In real use each payment is refused. What is the likely reason?", opts: ["substitutes run more slowly than real services do", "`Received` counts every payment a second time", "xUnit ran the payment tests in some other order", "the substitute answers as you imagined it would"], ans: 3, why: "A stand-in holds your belief about the service, so some test has to meet the real thing." }
    ]
  });

  K.add({ cards: {
    "d5b-substitute": { title: "Set up a substitute", lesson: "D5.5", concepts: ["substitutes"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["IForecast", "forecast", "RainChance", "80"], ["IPrices", "prices", "PriceOf", "12"], ["IStock", "stock", "Count", "3"]]), i = p[0], v = p[1], m = p[2], n = p[3];
        var q = pick(r, [
          ["Write the line that makes a substitute for " + i + ", in a variable named " + v + " (use var).", "var " + v + " = Substitute.For<" + i + ">();", ["^var " + v + " = Substitute\\.For<" + i + ">\\(\\);?$"]],
          ["Have " + v + "." + m + "(1) answer " + n + ".", v + "." + m + "(1).Returns(" + n + ");", ["^" + v + "\\." + m + "\\(1\\)\\.Returns\\(" + n + "\\);?$"]],
          ["Have " + v + "." + m + " answer " + n + " for any int.", v + "." + m + "(Arg.Any<int>()).Returns(" + n + ");", ["^" + v + "\\." + m + "\\(Arg\\.Any<int>\\(\\)\\)\\.Returns\\(" + n + "\\);?$", "^" + v + "\\." + m + "\\(default\\)\\.ReturnsForAnyArgs\\(" + n + "\\);?$"]],
          ["Write the matcher that accepts any int above 5; call the lambda's parameter x.", "Arg.Is<int>(x => x > 5)", ["^Arg\\.Is<int>\\(\\(?x\\)? ?=> ?(x ?> ?5|x ?>= ?6)\\)$"]],
          ["A member of a class must have one of three modifiers before a substitute can replace it. Name the most usual one.", "virtual", ["^virtual$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(i).join("a service").split(v + "." + m).join("a call").split(v).join("it")), params: [i], answer: q[1], accept: q[2], hint: "Substitute.For<T>() · call.Returns(value) · Arg.Any<T>() · Arg.Is<T>(x => …) · it must be possible to override it." };
      } },
    "d5b-received": { title: "Was it called?", lesson: "D5.5", concepts: ["call-checks"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["texts", "Send", "111"], ["mail", "Post", "ada"], ["printer", "Print", "ticket"]]), v = p[0], m = p[1], a = p[2];
        var q = pick(r, [
          ["Check that " + v + "." + m + "(\"" + a + "\") was called exactly once.", v + ".Received(1)." + m + "(\"" + a + "\");", ["^" + v + "\\.Received\\(1\\)\\." + m + "\\(\"" + a + "\"\\);?$"]],
          ["Check that " + v + "." + m + "(\"" + a + "\") was never called.", v + ".DidNotReceive()." + m + "(\"" + a + "\");", ["^" + v + "\\.DidNotReceive\\(\\)\\." + m + "\\(\"" + a + "\"\\);?$", "^" + v + "\\.Received\\(0\\)\\." + m + "\\(\"" + a + "\"\\);?$"]],
          ["Check that " + v + "." + m + " was called exactly twice, with any string.", v + ".Received(2)." + m + "(Arg.Any<string>());", ["^" + v + "\\.Received\\(2\\)\\." + m + "\\(Arg\\.Any<string>\\(\\)\\);?$", "^" + v + "\\.ReceivedWithAnyArgs\\(2\\)\\." + m + "\\(default!?\\);?$"]],
          [v + "." + m + " only sends. Do you set an answer with Returns, or check it with Received?", "Received", ["^(check it with )?Received$"]],
          ["Which exception does a failed Received check throw?", "ReceivedCallsException", ["^(NSubstitute\\.Exceptions\\.)?ReceivedCallsException$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(v + "." + m + "(\"" + a + "\")").join("a call").split(v + "." + m).join("a call")), params: [a], answer: q[1], accept: q[2], hint: "substitute.Received(n).Method(arguments) · DidNotReceive() · Arg.Any<string>()." };
      } }
  } });

  /* ================================================================
     D5.6 Integration tests with WebApplicationFactory
     ================================================================ */
  K.add({ concepts: {
    "api-seams": { name: "Swapping one part of an API", lesson: "D5.6", about: "ConfigureTestServices, Replace, a recorded reply behind HttpClient, a test sign-in" },
    "test-host": { name: "The app inside a test", lesson: "D5.6", about: "what WebApplicationFactory runs, what it leaves out, one app for each test" }
  } });

  lesson("D5.6", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "Here is an API with tests for its store, its rules and its handlers. All green. Then it is started, and every request comes back as a 500."
      ] },
      txt("one line was missing in Program.cs: AddSingleton<BookingStore>()", "System.InvalidOperationException : Body was inferred but the method does not allow inferred body parameters.\nBelow is the list of parameters that we found:\n\nParameter           | Source\n---------------------------------------------------------------------------------\nstore               | Body (Inferred)\n\nDid you mean to register the \"Body (Inferred)\" parameter(s) as a Service or apply the [FromServices] or [FromBody] attribute?"),
      { ul: [
        "It compiled. No class was wrong. The fault was in the **wiring**: routes, registrations, settings, the order of the middleware, the names in the JSON.",
        "T1.28 started the whole app in memory with **`WebApplicationFactory`** and gave each test its own database. That finds this bug at its first request.",
        "This lesson asks the next question. The app talks to a weather service, reads the clock and asks who is signed in. How do you run **all of it except one part**?"
      ] },
      page("Core idea"),
      sh("an API and its tests", "dotnet new web -o Courts.Api\ndotnet new xunit -o Courts.ApiTests\ndotnet add Courts.ApiTests reference Courts.Api\ndotnet add Courts.ApiTests package Microsoft.AspNetCore.Mvc.Testing --version 10.0.16\ndotnet add Courts.ApiTests package Microsoft.Extensions.TimeProvider.Testing --version 10.11.1\ndotnet add Courts.ApiTests package NSubstitute --version 6.2.0\nrm Courts.ApiTests/UnitTest1.cs                               # the template's empty test"),
      cs("Courts.Api/Program.cs: book a court, and be told if rain is likely", C`using Courts.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<BookingStore>();
builder.Services.AddHttpClient<IForecast, HttpForecast>(c => c.BaseAddress = new Uri("https://forecast.example/"));

var app = builder.Build();

app.MapGet("/bookings", (BookingStore store) => store.All());

app.MapPost("/bookings", async (BookingIn input, BookingStore store, IForecast forecast, TimeProvider clock, CancellationToken stop) =>
{
    if (input.Day < DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime))
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["day"] = ["That day is over."] });

    if (store.Add(input) is not { } booking) return Results.Conflict();
    double chance = await forecast.RainChanceAsync(input.Day, stop);
    return Results.Created($"/bookings/{booking.Id}", new BookingOut(booking.Id, booking.Court, booking.Day, chance >= 0.6));
});

app.Run();`),
      cs("Courts.Api/Bookings.cs: the store, and the forecast over HTTP", C`namespace Courts.Api;

public record BookingIn(int Court, DateOnly Day);
public record Booking(int Id, int Court, DateOnly Day);
public record BookingOut(int Id, int Court, DateOnly Day, bool RainLikely);

public class BookingStore
{
    private readonly List<Booking> _all = [];

    public IReadOnlyList<Booking> All() { lock (_all) return [.. _all]; }

    /// <summary>The new booking, or null when that court is taken that day.</summary>
    public Booking? Add(BookingIn input)
    {
        lock (_all)
        {
            if (_all.Any(b => b.Court == input.Court && b.Day == input.Day)) return null;
            var booking = new Booking(_all.Count + 1, input.Court, input.Day);
            _all.Add(booking);
            return booking;
        }
    }
}

public interface IForecast { Task<double> RainChanceAsync(DateOnly day, CancellationToken stop = default); }

public class HttpForecast(HttpClient http) : IForecast
{
    private record Reply(double Rain);

    public async Task<double> RainChanceAsync(DateOnly day, CancellationToken stop = default) =>
        (await http.GetFromJsonAsync<Reply>($"days/{day:O}", stop))!.Rain;
}`),
      cs("Courts.ApiTests/CourtsApp.cs: the real app, with two parts swapped", C`using Courts.Api;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Time.Testing;
using NSubstitute;

namespace Courts.ApiTests;

public sealed class CourtsApp : WebApplicationFactory<Program>
{
    public FakeTimeProvider Clock { get; } = new(new DateTimeOffset(2026, 5, 1, 9, 0, 0, TimeSpan.Zero));
    public IForecast Forecast { get; } = Substitute.For<IForecast>();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureTestServices(services =>
        {
            services.Replace(ServiceDescriptor.Singleton<TimeProvider>(Clock));
            services.Replace(ServiceDescriptor.Singleton(Forecast));
        });
    }
}`),
      cs("Courts.ApiTests/BookingTests.cs", C`using System.Net;
using System.Net.Http.Json;
using Courts.Api;
using NSubstitute;

namespace Courts.ApiTests;

public class BookingTests
{
    private static readonly DateOnly Saturday = new(2026, 5, 2);

    [Fact]
    public async Task A_wet_day_is_booked_with_a_warning()
    {
        await using var app = new CourtsApp();
        app.Forecast.RainChanceAsync(Saturday, Arg.Any<CancellationToken>()).Returns(0.8);
        HttpClient client = app.CreateClient();

        HttpResponseMessage response = await client.PostAsJsonAsync("/bookings", new BookingIn(1, Saturday));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("/bookings/1", response.Headers.Location!.OriginalString);
        BookingOut? made = await response.Content.ReadFromJsonAsync<BookingOut>();
        Assert.Equal(new BookingOut(1, 1, Saturday, RainLikely: true), made);
    }

    [Fact]
    public async Task Yesterday_is_refused_and_nothing_is_saved()
    {
        await using var app = new CourtsApp();
        app.Clock.Advance(TimeSpan.FromDays(2));                 // now it is Sunday
        HttpClient client = app.CreateClient();

        HttpResponseMessage response = await client.PostAsJsonAsync("/bookings", new BookingIn(1, Saturday));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty((await client.GetFromJsonAsync<Booking[]>("/bookings"))!);
    }
}`),
      sh("run them", "dotnet test Courts.ApiTests\n# Passed!  - Failed:     0, Passed:     2, Skipped:     0, Total:     2"),
      { ul: [
        "`ConfigureTestServices` runs **after** everything in `Program.cs`, so what it does wins.",
        "`Replace` takes the old registration out and puts yours in (D4.11). The clock now stands at 9 am on 1 May 2026, and the forecast says what the test says.",
        "Everything else is real: the route, the JSON both ways, the rule, the status, the header, the store."
      ] },
      page("Rules"),
      { fig: { w: 560, h: 175, items: [
        { node: "T", at: [60, 60], t: "test", shape: "box", w: 80, h: 40, c: "muted" },
        { node: "P", at: [205, 60], t: "pipeline", shape: "box", w: 100, h: 40, c: "good" },
        { node: "H", at: [350, 60], t: "handler", shape: "box", w: 90, h: 40, c: "good" },
        { node: "F", at: [500, 60], t: "forecast", shape: "box", w: 100, h: 40, c: "accent2" },
        { node: "S", at: [350, 135], t: "store", shape: "box", w: 90, h: 40, c: "good" },
        { edge: ["T", "P"], dir: true }, { edge: ["P", "H"], dir: true }, { edge: ["H", "F"], dir: true }, { edge: ["H", "S"], dir: true },
        { text: [500, 100], t: "swapped", c: "accent2" }, { text: [120, 25], t: "no network", c: "muted" }, { text: [205, 100], t: "your real app", c: "good" }
      ], cap: "Requests go in at the front door, in memory. Only the part at the far edge is a stand-in." } },
      { table: { head: ["In the test", "Real?"], rows: [
        ["`Program.cs`, routes, filters, middleware, JSON, your services", "yes"],
        ["the server", "no: a **TestServer** passes the request in memory; there is no port"],
        ["ports, HTTPS, limits on request size, a proxy in front", "not tested at all"],
        ["`HttpClient`s your app makes for itself", "yes, and they **do** go out to the internet, unless you swap them"]
      ] } },
      { ul: [
        "The app starts when you first ask for a client (or for `app.Services`). Say what you want swapped before that.",
        "Swap at the **outer edge**, and as little as you can. Every part you swap is a part you are not testing.",
        "Make a new `CourtsApp` in each test, with `await using`. Then no test sees another's bookings."
      ] },
      page("Variations"),
      { h: "Keep your HTTP code, swap the network" },
      "The substitute above replaced `HttpForecast` too, so nothing tested its address or its JSON. Go one step further out: keep the class and give its `HttpClient` a saved reply.",
      cs("Courts.ApiTests/ForecastTests.cs", C`using System.Net;
using System.Net.Http.Json;
using System.Text;
using Courts.Api;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Courts.ApiTests;

public class ForecastTests
{
    /// <summary>Answers every request with a reply saved from the real service.</summary>
    private sealed class Recorded(string json) : HttpMessageHandler
    {
        public string? Asked { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken stop)
        {
            Asked = request.RequestUri!.ToString();
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent(json, Encoding.UTF8, "application/json")
            });
        }
    }

    [Fact]
    public async Task The_services_own_reply_is_understood()
    {
        var service = new Recorded("""{ "day": "2126-05-02", "rain": 0.8, "wind": 12 }""");
        await using var app = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services => services.ConfigureHttpClientDefaults(
                http => http.ConfigurePrimaryHttpMessageHandler(() => service))));

        var response = await app.CreateClient().PostAsJsonAsync("/bookings", new BookingIn(1, new DateOnly(2126, 5, 2)));

        Assert.True((await response.Content.ReadFromJsonAsync<BookingOut>())!.RainLikely);
        Assert.Equal("https://forecast.example/days/2126-05-02", service.Asked);
    }
}`),
      { ul: [
        "`ConfigureHttpClientDefaults` touches every client that `AddHttpClient` set up, now or later. Two get past it, and still go out to the internet: a client whose own registration names a primary handler, and a plain `new HttpClient()`.",
        "The reply is copied from the real service once, and kept in the tests. It holds what the service **does** say, not what you think it says. D5.5's last pitfall (80 or 0.8) is caught here.",
        "When the service changes, the copy does not. Run one small test against the real one from time to time, apart from the rest."
      ] },
      { h: "Someone who is signed in" },
      cs("Courts.Api/Program.cs: an endpoint that needs to know who you are", C`builder.Services.AddAuthentication().AddCookie();      // before Build()
builder.Services.AddAuthorization();

app.MapGet("/me", (HttpContext http) => http.User.Identity!.Name).RequireAuthorization();`),
      cs("Courts.ApiTests/SignedIn.cs: a way to sign in that only the tests have", C`using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Courts.ApiTests;

/// <summary>Signs in whoever the X-Test-User header names. No header: not signed in.</summary>
public class SignedIn(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logs, UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logs, encoder)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        string? name = Request.Headers["X-Test-User"];
        if (name is null) return Task.FromResult(AuthenticateResult.NoResult());
        var who = new ClaimsPrincipal(new ClaimsIdentity([new Claim(ClaimTypes.Name, name)], Scheme.Name));
        return Task.FromResult(AuthenticateResult.Success(new AuthenticationTicket(who, Scheme.Name)));
    }
}`),
      cs("Courts.ApiTests/MeTests.cs: swapped for these tests only, with WithWebHostBuilder", C`using System.Net;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Courts.ApiTests;

public class MeTests
{
    [Theory]
    [InlineData("aya", HttpStatusCode.OK)]
    [InlineData(null, HttpStatusCode.Unauthorized)]
    public async Task Me_needs_someone_signed_in(string? user, HttpStatusCode expected)
    {
        await using var app = new CourtsApp().WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services => services
                .AddAuthentication("Test")
                .AddScheme<AuthenticationSchemeOptions, SignedIn>("Test", null)));
        HttpClient client = app.CreateClient();
        if (user is not null) client.DefaultRequestHeaders.Add("X-Test-User", user);

        Assert.Equal(expected, (await client.GetAsync("/me")).StatusCode);
    }
}`),
      { ul: [
        "ASP.NET Core calls a way of proving who you are a **scheme**. The test adds one named *Test* and makes it the default.",
        "Your rules still run: the `null` row proves that `RequireAuthorization` is there. **Never** switch authorisation off to make a test easier."
      ] },
      { h: "Break a part on purpose" },
      cs("Courts.ApiTests/FailTests.cs: what is left behind when the forecast is down?", C`using System.Net.Http.Json;
using Courts.Api;
using NSubstitute;
using NSubstitute.ExceptionExtensions;

namespace Courts.ApiTests;

public class FailTests
{
    private static readonly DateOnly Saturday = new(2026, 5, 2);

    [Fact]
    public async Task When_the_forecast_fails_nothing_is_booked()
    {
        await using var app = new CourtsApp();
        app.Forecast.RainChanceAsync(Saturday, Arg.Any<CancellationToken>())
            .ThrowsAsync(new HttpRequestException("no answer"));
        HttpClient client = app.CreateClient();

        await Assert.ThrowsAsync<HttpRequestException>(
            () => client.PostAsJsonAsync("/bookings", new BookingIn(1, Saturday)));

        Assert.Empty((await client.GetFromJsonAsync<Booking[]>("/bookings"))!);
    }
}`),
      txt("a real bug, in the code you read above", "Assert.Empty() Failure: Collection was not empty\nCollection: [Booking { Id = 1, Court = 1, Day = … }]"),
      { ul: [
        "The booking is saved, **then** the forecast fails. The customer sees an error, tries again, and is told the court is taken.",
        "The cure is one line, moved: ask for the forecast first, then `store.Add`. The test goes green.",
        "No unit test of the store or the forecast could show this. It is about the order of two right pieces."
      ] },
      { h: "A real port, when a browser must come in" },
      cs("Courts.ApiTests/PortTests.cs: new in .NET 10", C`namespace Courts.ApiTests;
public class PortTests
{
    [Fact]
    public async Task It_answers_on_a_real_port()
    {
        await using var app = new CourtsApp();
        app.UseKestrel(0);                                       // any free port
        app.StartServer();

        using var http = new HttpClient { BaseAddress = app.ClientOptions.BaseAddress };
        Assert.Equal("[]", await http.GetStringAsync("/bookings"));
    }
}`),
      "`UseKestrel` starts the server you ship, on this machine. Use it when something outside the test must call the app, such as a browser. For everything else the TestServer is simpler.",
      page("Under the hood"),
      { ul: [
        "`HttpClient` never sends anything itself. It gives the request to an `HttpMessageHandler`, and by default that one opens a connection.",
        "`app.CreateClient()` gives you an ordinary `HttpClient` whose handler calls your app's pipeline directly, as a method. That is why no port is open, and why a debugger can step from the test into the endpoint.",
        "So the host in the address does not matter: `client.GetAsync(\"https://anything.example/bookings\")` also reaches your app.",
        "Both halves of this lesson are the same trick. The test's client has a handler that leads **into** your app, and your app's client has a handler that leads to a saved reply."
      ] },
      page("Pitfalls"),
      { h: "One app for the whole class" },
      cs("two tests, each fine alone", C`public class SharedTests(CourtsApp app) : IClassFixture<CourtsApp>
{
    [Fact] public async Task Court_1_can_be_booked() => Assert.Equal(HttpStatusCode.Created, await Book());
    [Fact] public async Task A_free_court_can_be_booked() => Assert.Equal(HttpStatusCode.Created, await Book());
    // Book() posts court 1 on 2 May
}`),
      txt("run together", "Assert.Equal() Failure: Values differ\nExpected: Created\nActual:   Conflict"),
      "`IClassFixture` starts the app once and shares it, with its singletons and its database. It is faster. Use it for tests that only read, or give each test data of its own (another court, another day).",
      { h: "An exception, not a 500" },
      txt("the forecast throws; this comes out of client.PostAsJsonAsync", "System.Net.Http.HttpRequestException : no answer"),
      "The TestServer hands an exception nobody caught straight back to your test, with its stack trace. A real server would answer 500. Once something in the app does catch it, the test sees that answer: `app.UseExceptionHandler(…)`, or, when the environment is **Development**, the error page that ASP.NET Core adds by itself. So with no environment named you do get a 500.",
      { h: "A status you never wrote" },
      txt("GET /me with the cookie scheme, and nobody signed in", "Assert.Equal() Failure: Values differ\nExpected: OK\nActual:   NotFound"),
      "The app answered *go to the sign-in page*, and the client **followed the redirect** to a page this API does not have. To see the first answer: `app.CreateClient(new() { AllowAutoRedirect = false })`. (Since .NET 10 an endpoint that sends JSON says 401 by itself; `/me` sends plain text.)",
      { h: "The environment you did not choose" },
      { ul: [
        "Name no environment and the factory runs the app as **Development**: it reads your user secrets, and passes on your machine only (T1.28).",
        "With `\"Testing\"` you lose something too. A host checks its container only in Development (D4.11), so a scoped service inside a singleton goes unnoticed.",
        "Ask for the check yourself, in `ConfigureWebHost`:"
      ] },
      cs("now a captive dependency stops every test", "builder.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });"),
      { h: "A substitute nobody prepared" },
      "`Substitute.For<IForecast>()` says 0 until told otherwise (D5.5): no rain, ever, and no error. If a test is about the forecast, set the answer in that test, where the reader can see it.",
      page("Choosing"),
      { table: { head: ["The app needs", "Swap", "Still tested"], rows: [
        ["the time", "`TimeProvider`, for a `FakeTimeProvider`", "every rule about dates"],
        ["a service over HTTP", "the handler behind `HttpClient`", "the address, the JSON, the time limits"],
        ["the same, in tests about something else", "the interface, for a substitute", "less, in one line"],
        ["a signed-in user", "the scheme, never the rules", "who may do what"],
        ["its own database", "the connection, not the database code (D5.7)", "the SQL"],
        ["a payment, a real text message", "the interface, always", "that you asked for it once"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** T1.26 minimal APIs; T1.28 the factory, its settings, a database for each test; D4.11 registrations and scopes; T1.19 `HttpMessageHandler`; D5.1 a test for the joins.",
        "**Next:** D5.7 puts a real database behind it.",
        "**The project:** *Test the Lending Library's API* is mostly this lesson: you write the tests, and bugs are planted in the API for them to catch."
      ] },
      page("Good practice"),
      { ul: [
        "For each endpoint: one success, one refusal, one *not found*, one *not allowed*. The rule's own edges belong in unit tests (D5.1).",
        "After a refusal, look at the state as well: **nothing was saved** is half of the rule.",
        "Check status, headers and body. Send plain JSON at least once, not your own record: if a property is renamed, a record on both ends hides it.",
        "Put the swapping in one class like `CourtsApp`, and let each test say only what is special about it."
      ] },
      page("Practise"),
      { ul: [
        "**Build Courts.Api** and its first two tests. Then take out `AddSingleton<BookingStore>()` and read the message for yourself.",
        "**Add three tests:** a court booked twice is a 409; today is allowed; `{ \"court\": \"one\" }` is a 400. Move the clock, not the date in the request.",
        "**Then:** a reply that says `\"rain\": null`. What should the API do? Decide, write the test, and make it so."
      ] },
      page("Quick reference"),
      cs("the shapes", C`public sealed class CourtsApp : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureTestServices(services =>
        {
            services.Replace(ServiceDescriptor.Singleton<TimeProvider>(Clock));
            services.ConfigureHttpClientDefaults(http => http.ConfigurePrimaryHttpMessageHandler(() => recorded));
        });
    }
}

await using var app = new CourtsApp();
HttpClient client = app.CreateClient();                                  // or new() { AllowAutoRedirect = false }
using IServiceScope scope = app.Services.CreateScope();                  // look inside the running app
var oneOff = app.WithWebHostBuilder(b => b.ConfigureTestServices(s => …));   // one test's own change`),
      { ul: [
        "The whole app is real. The network and the port are not.",
        "Swap the outermost thing you can, and only that.",
        "A new app for each test, or shared data that nobody changes."
      ] },
      { table: { head: ["You see", "Means"], rows: [
        ["Body was inferred but the method does not allow inferred body parameters", "a service in the endpoint is not registered"],
        ["the app's own exception, from `client.…Async`", "nobody caught it; a real server would say 500"],
        ["404 where you expected 401 or 302", "the client followed a redirect"],
        ["409 or extra rows, only when all tests run", "two tests share one app"]
      ] } }
    ],
    flashcards: [
      ["What does WebApplicationFactory replace, and what does it keep?", "It replaces the server with one in memory, with no port. Your Program.cs, routes, middleware, JSON and services are the real ones."],
      ["When does ConfigureTestServices run?", "After all the registrations in Program.cs, so what it replaces wins."],
      ["Your app calls another service through HttpClient. How do you test everything but the network?", "Give the client a handler that answers with a saved reply. Your address and your JSON code still run."],
      ["Which environment does WebApplicationFactory use when you name none?", "Development: the app reads your user secrets, so tests can pass on your machine only."],
      ["The app runs as Testing, an endpoint throws, and nothing catches it. What does the test see?", "The exception itself, out of the client's call. A real server answers 500, and so does the app's error page in Development."],
      ["How do you test an endpoint that needs a signed-in user?", "Add a test authentication scheme and make it the default. Keep the authorisation rules on, and test the refusal too."],
      ["A test expects 401 and gets 404. What may have happened?", "The client followed a redirect to a sign-in page that is not there. Turn AllowAutoRedirect off to see the first answer."],
      ["What does IClassFixture<CourtsApp> share between tests?", "One running app, with its singletons and its data. Good for tests that only read."]
    ],
    quiz: [
      { q: "An API forgets to register `BookingStore`. Which check finds it first?", opts: ["the compiler, as a missing-service error", "a unit test of the `BookingStore` class", "any request through `WebApplicationFactory`", "a coverage report on the endpoints"], ans: 2, why: "The wiring is only tried when the running app gets a request, and the factory runs the app." },
      { q: "You want to test `HttpForecast`'s URL and JSON inside the whole API, with no network. Replace…", opts: ["the handler behind its `HttpClient`", "`IForecast` with a substitute", "`HttpForecast` with a list", "the `/bookings` route"], ans: 0, why: "Everything above the handler, the address and the parsing included, still runs." },
      { q: "Two tests pass alone and one fails when the class runs, with 409 Conflict. The class uses `IClassFixture<CourtsApp>`. Why?", opts: ["the TestServer allows one request at a time", "both tests book the same court in one shared app", "the clock is not a `FakeTimeProvider`", "xUnit runs the two tests on one port"], ans: 1, why: "The fixture makes one app for the class, so the first test's booking is still there." },
      { q: "The forecast call fails after the booking was saved. Which assertion finds the bug?", opts: ["the response is an error", "the forecast was asked once", "the store's own tests pass", "the list of bookings is still empty"], ans: 3, why: "The error is right; what was left behind is wrong, so the test must look at the state." },
      { q: "Which fault can a test with the in-memory server **not** find?", opts: ["a route with the wrong method", "a filter that lets everyone in", "a wrong port or certificate", "a property with the wrong JSON name"], ans: 2, why: "There is no port and no HTTPS in memory; the other three are inside your app." }
    ]
  });

  K.add({ cards: {
    "d5b-seams": { title: "Swap one part", lesson: "D5.6", concepts: ["api-seams"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["ITexts", "texts"], ["IForecast", "forecast"], ["IPayments", "payments"]]), i = p[0], v = p[1];
        var q = pick(r, [
          ["Which IWebHostBuilder method changes the app's services after Program.cs has added its own?", "ConfigureTestServices", ["^(builder\\.)?ConfigureTestServices(\\(.*\\))?;?$"]],
          ["On services, swap the registered " + i + " for the object " + v + " (as a singleton), taking the old one out.", "services.Replace(ServiceDescriptor.Singleton<" + i + ">(" + v + "));", ["^services\\.Replace\\(ServiceDescriptor\\.Singleton(<" + i + ">)?\\(" + v + "\\)\\);?$"]],
          ["You want your own HTTP code to run, but not the network. Which .NET class do you write a stand-in for (its full name)?", "HttpMessageHandler", ["^(System\\.Net\\.Http\\.)?HttpMessageHandler$"]],
          ["Which method on services changes every HttpClient that AddHttpClient sets up?", "ConfigureHttpClientDefaults", ["^(services\\.)?ConfigureHttpClientDefaults(\\(.*\\))?;?$"]],
          ["Which method on a factory gives one test its own changes, and leaves the factory as it was?", "WithWebHostBuilder", ["^(app\\.)?WithWebHostBuilder(\\(.*\\))?;?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(i).join("service").split("object " + v).join("object")), params: [i], answer: q[1], accept: q[2], hint: "ConfigureTestServices · Replace(ServiceDescriptor…) · the handler behind HttpClient · ConfigureHttpClientDefaults · WithWebHostBuilder." };
      } },
    "d5b-host": { title: "The app in a test", lesson: "D5.6", concepts: ["test-host"], kind: "command",
      vary: function (r) {
        var a = pick(r, ["CourtsApp", "LibraryApp", "PlannerApp"]), path = pick(r, ["/bookings", "/loans", "/topics"]);
        var q = pick(r, [
          ["Write the class header: a public sealed class " + a + " that is a factory for the app in Program.", "public sealed class " + a + " : WebApplicationFactory<Program>", ["^public sealed class " + a + " ?: ?WebApplicationFactory<Program>;?$"]],
          ["app is a " + a + ". Write the expression that gives an HttpClient that talks to it.", "app.CreateClient()", ["^app\\.CreateClient\\(\\);?$"]],
          ["Which client option do you set to false to see a redirect's own status?", "AllowAutoRedirect", ["^AllowAutoRedirect( ?= ?false)?$"]],
          ["The app runs as Testing. GET " + path + " throws, and nothing catches it. Does the test get a 500 or the exception?", "the exception", ["^(it gets )?(the |an )?exception$"]],
          ["Which environment does the factory use when you name none (one word)?", "Development", ["^Development$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(a).join("a factory").split(path).join("a page").replace("or the exception", "or something else")), params: [a, path], answer: q[1], accept: q[2], ci: true, hint: "WebApplicationFactory<Program> · CreateClient · AllowAutoRedirect · what comes back is not a status · the one that reads your user secrets." };
      } }
  } });

  /* ================================================================
     D5.7 Real databases in tests
     ================================================================ */
  K.add({ concepts: {
    "test-databases": { name: "Which database for a test", lesson: "D5.7", about: "EF's in-memory provider, SQLite in memory, the real server in a container" },
    "clean-data": { name: "Clean data for every test", lesson: "D5.7", about: "a database each, a transaction rolled back, a new context to look with" }
  } });

  lesson("D5.7", {
    notes: [
      page("The problem it solves"),
      "A tennis club's rule: one booking for each court each day. The table has a **unique index**, so the database itself refuses a second one. The code relies on that.",
      cs("Club/ClubDb.cs", C`using Microsoft.EntityFrameworkCore;

namespace Club;

public class Member
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
}

public class Booking
{
    public int Id { get; set; }
    public int Court { get; set; }
    public DateOnly Day { get; set; }
    public int MemberId { get; set; }
    public Member? Member { get; set; }
}

public class ClubDb(DbContextOptions<ClubDb> options) : DbContext(options)
{
    public DbSet<Member> Members => Set<Member>();
    public DbSet<Booking> Bookings => Set<Booking>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Member>().Property(m => m.Name).HasMaxLength(40);
        model.Entity<Member>().HasIndex(m => m.Email).IsUnique();
        model.Entity<Booking>().HasIndex(b => new { b.Court, b.Day }).IsUnique();   // one booking a court a day
    }
}`),
      cs("Club/BookingDesk.cs: try to save, and see if the database allows it", C`using Microsoft.EntityFrameworkCore;

namespace Club;

public class BookingDesk(ClubDb db)
{
    /// <summary>Books the court. False when somebody has it that day.</summary>
    public async Task<bool> BookAsync(int memberId, int court, DateOnly day)
    {
        db.Bookings.Add(new Booking { MemberId = memberId, Court = court, Day = day });
        try { await db.SaveChangesAsync(); return true; }
        catch (DbUpdateException) { return false; }
    }

    public Task<List<string>> PlayersAsync(DateOnly day) =>
        db.Bookings.Where(b => b.Day == day).OrderBy(b => b.Court).Select(b => b.Member!.Name).ToListAsync();
}`),
      "Entity Framework Core has a provider for tests with a tempting name: *InMemory*. Here is the rule, tested on it.",
      cs("right code, right test, wrong database", C`using Microsoft.EntityFrameworkCore;

namespace Club.Tests;

public class ProviderTests
{
    [Fact]
    public async Task A_court_is_booked_once_a_day()
    {
        var options = new DbContextOptionsBuilder<ClubDb>().UseInMemoryDatabase("club").Options;
        using var db = new ClubDb(options);
        var desk = new BookingDesk(db);
        var saturday = new DateOnly(2026, 5, 2);

        Assert.True(await desk.BookAsync(memberId: 1, court: 1, saturday));
        Assert.False(await desk.BookAsync(memberId: 2, court: 1, saturday));
    }
}`),
      txt("the second booking was accepted", "Assert.False() Failure\nExpected: False\nActual:   True"),
      { ul: [
        "The provider is a set of lists. It has no unique index, so nobody refused.",
        "This time the test was **red for no reason**. More often it is the other way round: green here, and broken on the real database.",
        "A test of database code has to meet a database. The questions are which one, and how each test gets clean data."
      ] },
      page("Core idea"),
      "**SQLite** (T1.9) is a real database in a library. Its data can live in memory, with no file and nothing to install.",
      sh("the packages", "dotnet new classlib -o Club\ndotnet new xunit -o Club.Tests\ndotnet add Club.Tests reference Club\ndotnet add Club package Microsoft.EntityFrameworkCore.Sqlite --version 10.0.16\nrm Club/Class1.cs Club.Tests/UnitTest1.cs     # the templates' empty files"),
      cs("Club.Tests/TestDb.cs: a database for one test", C`using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Club.Tests;

/// <summary>A real, empty SQLite database that lives as long as this object.</summary>
public sealed class TestDb : IDisposable
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    public TestDb()
    {
        _connection.Open();                        // the database exists from here…
        using ClubDb db = New();
        db.Database.EnsureCreated();
        db.Members.AddRange(
            new Member { Name = "Aya", Email = "aya@club.test" },
            new Member { Name = "Ben", Email = "ben@club.test" });
        db.SaveChanges();
    }

    /// <summary>A new context on the same database, remembering nothing.</summary>
    public ClubDb New() => new(new DbContextOptionsBuilder<ClubDb>().UseSqlite(_connection).Options);

    public void Dispose() => _connection.Dispose();   // …to here
}`),
      cs("Club.Tests/BookingDeskTests.cs", C`namespace Club.Tests;

public sealed class BookingDeskTests : IDisposable
{
    private static readonly DateOnly Saturday = new(2026, 5, 2);
    private readonly TestDb _database = new();         // xUnit makes a new object of this class for each test

    public void Dispose() => _database.Dispose();

    [Fact]
    public async Task A_court_is_booked_once_a_day()
    {
        using (ClubDb db = _database.New())
            Assert.True(await new BookingDesk(db).BookAsync(memberId: 1, court: 1, Saturday));
        using (ClubDb db = _database.New())
            Assert.False(await new BookingDesk(db).BookAsync(memberId: 2, court: 1, Saturday));

        using ClubDb look = _database.New();           // a third context: only what was really saved
        Assert.Equal(["Aya"], await new BookingDesk(look).PlayersAsync(Saturday));
    }

    [Fact]
    public async Task Somebody_who_is_not_a_member_cannot_book()
    {
        using ClubDb db = _database.New();
        Assert.False(await new BookingDesk(db).BookAsync(memberId: 99, court: 1, Saturday));
    }
}`),
      sh("run them", "dotnet test Club.Tests\n# Passed!  - Failed:     0, Passed:     2, Skipped:     0, Total:     2"),
      { ul: [
        "An in-memory SQLite database lives **as long as its connection is open**. So `TestDb` opens one, keeps it, and gives it to every context.",
        "`EnsureCreated` builds the tables from your classes, with the index and the foreign key.",
        "xUnit makes a **new object of the test class for every test** (10.2). A new object means a new `TestDb`, so each test starts with two members and no bookings.",
        "The last lines look with a **new context**. The Pitfalls show why."
      ] },
      page("Rules"),
      { h: "The same eight things, on both" },
      { table: { head: ["In the test", "EF InMemory", "SQLite in memory"], rows: [
        ["the same court twice", "saves both", "`UNIQUE constraint failed`"],
        ["a booking for member 99", "saves it", "`FOREIGN KEY constraint failed`"],
        ["a `Where` that calls your own C# method", "runs it", "*could not be translated*"],
        ["`FromSql`, SQL written by hand", "throws", "works"],
        ["`ExecuteDelete`", "throws", "works"],
        ["a transaction", "throws, unless you silence the warning", "works, and rolls back"],
        ["`null` in a required column", "refused", "refused"],
        ["200 letters in a `HasMaxLength(40)`", "saves it", "**saves it**"]
      ] } },
      { ul: [
        "Every cell was run with EF Core 10.0.16.",
        "Rows 1 to 3 are the dangerous ones on the left: the test is green, and the program is wrong.",
        "Microsoft's own advice for the InMemory provider in tests: discouraged, kept for old applications. For a list in place of a database, write a fake repository (D4.8). It is honest about being one.",
        "Look at the last row. SQLite is a **real** database. It is still not **your** database, if yours is PostgreSQL or SQL Server."
      ] },
      { h: "Where SQLite differs from a server" },
      { table: { head: ["", "SQLite", "PostgreSQL"], rows: [
        ["a text longer than its column allows", "stored", "an error"],
        ["`LIKE 'ay%'` on *Aya*", "matches: capitals do not matter for A to Z", "no match: they do"],
        ["writers at the same moment", "one at a time", "many"],
        ["migrations written for the other", "will often not run", "will often not run"]
      ] } },
      page("Variations"),
      { h: "The real server, in a container" },
      { ul: [
        "A **container** is a program packed with all it needs, run apart from the rest of your machine. **Docker** is the usual tool that runs one.",
        "**Testcontainers** is a library that starts such a container from your test, waits until the server answers, gives you its address and throws it away afterwards."
      ] },
      call("info", "This listing was compiled, not run", ["The machine these lessons were made on has no Docker. The code builds without a warning against Testcontainers 4.17.0 and Npgsql 10.0.4. Every other listing on this page was run."]),
      sh("a test project of its own; you need Docker Desktop, or another Docker engine, running", "dotnet add Club.PgTests package Testcontainers.PostgreSql --version 4.17.0\ndotnet add Club.PgTests package Npgsql.EntityFrameworkCore.PostgreSQL --version 10.0.4"),
      cs("Club.PgTests/PostgresTests.cs: one server for all, one database for each test", C`using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace Club.PgTests;

/// <summary>One PostgreSQL server in a container, for every class in the collection.</summary>
public sealed class Postgres : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:18-alpine").Build();

    public Task InitializeAsync() => _container.StartAsync();
    public Task DisposeAsync() => _container.DisposeAsync().AsTask();

    /// <summary>A database of its own for one test, on the shared server.</summary>
    public async Task<ClubDb> NewDatabaseAsync()
    {
        var address = new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = $"test_{Guid.NewGuid():N}"
        };
        var db = new ClubDb(new DbContextOptionsBuilder<ClubDb>().UseNpgsql(address.ConnectionString).Options);
        await db.Database.EnsureCreatedAsync();
        return db;
    }
}

[CollectionDefinition("postgres")]
public class PostgresCollection : ICollectionFixture<Postgres>;

[Collection("postgres")]
public class NameTests(Postgres server)
{
    [Fact]
    public async Task A_name_over_forty_characters_is_refused()
    {
        await using ClubDb db = await server.NewDatabaseAsync();
        db.Members.Add(new Member { Name = new string('x', 41), Email = "long@club.test" });
        await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
    }
}`),
      { ul: [
        "Starting a server takes far longer than one test, so a **collection fixture** starts it once for all the classes that name the collection.",
        "Each test then makes a database with a new name on it. Nothing to clean, and no test sees another's rows.",
        "**Name the version** (`postgres:18-alpine`), the same one you use for real. Without it you get whatever is newest that day."
      ] },
      txt("what it says when Docker is not running: this one was run", "DotNet.Testcontainers.Builders.DockerUnavailableException : Docker is either not running or misconfigured. Please ensure that Docker is running and that the endpoint is properly configured."),
      { h: "Your whole API on a test database" },
      cs("Club.ApiTests/DaysTests.cs: Program.cs says UseNpgsql, this test says SQLite", C`using Club;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Club.ApiTests;

public class DaysTests
{
    [Fact]
    public async Task An_empty_day_has_no_players()
    {
        using var connection = new SqliteConnection("Data Source=:memory:");
        connection.Open();
        await using var app = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IDbContextOptionsConfiguration<ClubDb>>();     // forget UseNpgsql
                services.AddDbContext<ClubDb>(options => options.UseSqlite(connection));
            }));
        using (IServiceScope scope = app.Services.CreateScope())
            scope.ServiceProvider.GetRequiredService<ClubDb>().Database.EnsureCreated();

        Assert.Equal("[]", await app.CreateClient().GetStringAsync("/days/2026-05-02"));
    }
}`),
      { ul: [
        "`AddDbContext` only adds. If you do not take the old choice out, both are there, and EF refuses to start (see the Pitfalls).",
        "Better still, do not change the kind at all: leave `UseNpgsql` and give the app the **container's address** as its connection string (T1.28's `UseSetting`)."
      ] },
      { h: "Do the migrations work?" },
      "`EnsureCreated` builds from your classes and never looks at your migrations (T1.14). The real database is built **only** by migrations. One test closes that gap.",
      cs("Club.Tests/MigrationTests.cs", C`using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace Club.Tests;

public class MigrationTests
{
    [Fact]
    public async Task The_migrations_build_the_database_the_code_expects()
    {
        using var connection = new SqliteConnection("Data Source=:memory:");
        connection.Open();
        using var db = new ClubDb(new DbContextOptionsBuilder<ClubDb>().UseSqlite(connection).Options);

        await db.Database.MigrateAsync();

        Assert.Equal(0, await db.Members.CountAsync());
    }
}`),
      txt("someone added a property and forgot the migration", "System.InvalidOperationException : An error was generated for warning 'Microsoft.EntityFrameworkCore.Migrations.PendingModelChangesWarning': The model for context 'ClubDb' has pending changes. Add a new migration before updating the database."),
      { h: "Three ways to clean data" },
      { table: { head: ["Way", "Good", "Watch for"], rows: [
        ["a new database for each test", "nothing can leak; tests can run side by side", "making it must be cheap: SQLite in memory, or a new name on a shared server"],
        ["a transaction, rolled back at the end", "quick, on one shared database", "the code must use the same connection, and must not commit by itself"],
        ["delete the rows before each test", "works with anything", "the order: bookings before members; and tests cannot share it at the same time"]
      ] } },
      cs("the second way: nothing stays behind", "using ClubDb db = database.New();\nawait using var undo = await db.Database.BeginTransactionAsync();\nAssert.True(await new BookingDesk(db).BookAsync(memberId: 1, court: 1, Saturday));\nawait undo.RollbackAsync();                     // or only dispose it: not committed means undone"),
      page("Under the hood"),
      { ul: [
        "A `DbContext` keeps every object it has loaded or added: the **change tracker** (T1.16). `Add` and a changed property touch only that memory. `SaveChanges` is the moment SQL is sent.",
        "Ask the same context for member 1 again, and the query does go to the database, but EF then hands back **the object it already has**, with your unsaved changes in it.",
        "So a context can tell you something the database does not know. That is what the third context in the test is for.",
        "The database checks the unique index as it writes the row. EF turns the refusal into a `DbUpdateException`, and the database's own words are in its `InnerException`."
      ] },
      page("Pitfalls"),
      { h: "The connection that closed" },
      cs("each time EF closes the connection, the database is gone", "var options = new DbContextOptionsBuilder<ClubDb>().UseSqlite(\"Data Source=:memory:\").Options;\nusing var db = new ClubDb(options);\ndb.Database.EnsureCreated();\nint members = db.Members.Count();"),
      txt("the tables were made, and lost", "Microsoft.Data.Sqlite.SqliteException : SQLite Error 1: 'no such table: Members'."),
      "Give EF a `SqliteConnection` that **you** opened. EF leaves a connection alone if it was open already.",
      { h: "Looking with the same context" },
      cs("the code forgets SaveChanges, and the first check is green", C`static async Task RenameAsync(ClubDb db, int id, string name)
{
    Member member = await db.Members.SingleAsync(m => m.Id == id);
    member.Name = name;                                    // and that is all
}

await RenameAsync(db, 1, "Aiko");
Assert.Equal("Aiko", (await db.Members.SingleAsync(m => m.Id == 1)).Name);       // green
using ClubDb look = database.New();
Assert.Equal("Aiko", (await look.Members.SingleAsync(m => m.Id == 1)).Name);     // red`),
      txt("the second check tells the truth", "Assert.Equal() Failure: Strings differ\n            ↓ (pos 1)\nExpected: \"Aiko\"\nActual:   \"Aya\"\n            ↑ (pos 1)"),
      "One context to set up, one to act, **one to look**.",
      { h: "Two providers at once" },
      txt("AddDbContext a second time, without removing the first choice", "System.InvalidOperationException : Services for database providers 'Npgsql.EntityFrameworkCore.PostgreSQL', 'Microsoft.EntityFrameworkCore.Sqlite' have been registered in the service provider. Only a single database provider can be registered in a service provider."),
      "Many pages on the web say to remove `DbContextOptions<ClubDb>`. We tried it on EF Core 10: the same error. What `UseNpgsql` left behind is an `IDbContextOptionsConfiguration<ClubDb>`, so remove that one.",
      { h: "One database for every test" },
      "A file called `test.db` that all tests share brings back every fault of shared data: the order matters, two classes write at once (*database is locked*), and yesterday's rows are still there. Make it new, or give it a new name.",
      { h: "Testing SQLite when you ship something else" },
      "Everything is green, and the first long name breaks the real site. If you ship on a server, keep a few tests on that server, for the parts that depend on it: lengths, text matching, dates, SQL by hand, two writers at once.",
      page("Choosing"),
      { table: { head: ["You test", "Use", "Because"], rows: [
        ["a rule with no database in it", "no database", "nothing there can go wrong (D5.1)"],
        ["code above a repository", "a fake repository (D4.8)", "quick, and it does not pretend to be SQL"],
        ["queries, and you ship SQLite", "SQLite in memory", "the same engine"],
        ["queries, and you ship a server", "that server, in a container", "only it has its own rules"],
        ["the same, with no Docker at hand", "SQLite now, the container on the build server", "most faults now, the rest before release"],
        ["anything", "EF InMemory: no", "it agrees to things no database allows"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** T1.8 transactions; T1.12 the `DbContext`, with SQLite in memory; T1.14 migrations; T1.16 tracking; T1.28 a database file for each API test; D4.8 one contract for a fake and a real store; D5.6 swapping one part.",
        "**Next:** D5.8 asks why a test fails one time in ten. Shared data is the first suspect.",
        "**The project:** *Test the Lending Library's API* needs clean data in every test."
      ] },
      page("Good practice"),
      { ul: [
        "Say in the test what data it needs. *Two members, no bookings* belongs in `TestDb`; *a court already taken* belongs in the test that is about it.",
        "Test what the **database** decides (unique, foreign key, not null, order, `null`), because nothing else will.",
        "Never point a test at a database that someone uses. Build the address in the test, so that it cannot come from a settings file.",
        "Keep the container tests in a project of their own, so `dotnet test Club.Tests` works on a machine without Docker."
      ] },
      page("Practise"),
      { ul: [
        "**Build Club and its tests.** Change `TestDb` to the InMemory provider (its package is `Microsoft.EntityFrameworkCore.InMemory`), and count which tests go red. Then put it back.",
        "**Find a hole:** `BookAsync` answers *false* for a taken court and also for a member who does not exist. Write the test that shows the difference to a user, then look at `InnerException` to tell them apart.",
        "**Migrations:** as in T1.14, Club needs the package `Microsoft.EntityFrameworkCore.Design` and an `IDesignTimeDbContextFactory<ClubDb>` first. Then `dotnet ef migrations add First --project Club`, write the migration test, add a property, and watch it go red."
      ] },
      page("Quick reference"),
      cs("the shapes", C`// SQLite in memory: the connection is the database
using var connection = new SqliteConnection("Data Source=:memory:");
connection.Open();
var options = new DbContextOptionsBuilder<ClubDb>().UseSqlite(connection).Options;
using (var db = new ClubDb(options)) db.Database.EnsureCreated();     // or Migrate(), to test the migrations

// in a WebApplicationFactory: take the old choice out first
services.RemoveAll<IDbContextOptionsConfiguration<ClubDb>>();
services.AddDbContext<ClubDb>(o => o.UseSqlite(connection));

// the real server
var server = new PostgreSqlBuilder("postgres:18-alpine").Build();
await server.StartAsync();                                            // server.GetConnectionString()`),
      { ul: [
        "SQLite in memory: keep the connection open.",
        "A new database for each test; a new context to look with.",
        "Ship a server? Then some tests run on that server."
      ] },
      { table: { head: ["Message", "Means"], rows: [
        ["no such table", "the in-memory connection closed, or nothing made the tables"],
        ["UNIQUE constraint failed: Bookings.Court, Bookings.Day", "the database did its job"],
        ["Services for database providers … have been registered", "remove `IDbContextOptionsConfiguration<T>` first"],
        ["… has pending changes. Add a new migration …", "the classes and the migrations differ"],
        ["Docker is either not running or misconfigured", "start Docker"]
      ] } }
    ],
    flashcards: [
      ["Why does Microsoft discourage EF Core's InMemory provider for tests?", "It is not a relational database: no unique indexes, no foreign keys, no SQL. Tests can pass on code that a real database refuses."],
      ["How long does an in-memory SQLite database live?", "As long as its connection is open. Open one yourself and give that connection to every context."],
      ["Why look at the result with a new DbContext?", "The old one hands back the object it is tracking, with changes that were perhaps never saved."],
      ["Name three ways to give each test clean data.", "A new database for each test, a transaction that is rolled back, or deleting the rows first, children before parents."],
      ["What does Testcontainers do?", "It starts a real server in a Docker container from your test, gives you its address, and removes it afterwards."],
      ["Name two things PostgreSQL refuses or treats differently from SQLite.", "It refuses text longer than the column allows, and its LIKE minds capital letters. It also allows many writers at once."],
      ["What does EnsureCreated not test?", "Your migrations. It builds the tables straight from the classes, but the real database is built by migrations."],
      ["You swap UseNpgsql for UseSqlite in an API test. What must you remove first?", "The IDbContextOptionsConfiguration of your context, or EF finds two providers and refuses to start."]
    ],
    quiz: [
      { q: "A test on EF's InMemory provider saves two bookings for one court and day, though the model has a unique index. Why?", opts: ["`SaveChanges` was called only once", "the provider has no unique indexes", "the index needs a migration first", "the second booking replaced the first"], ans: 1, why: "The provider keeps lists of objects and ignores what only a relational database enforces." },
      { q: "`UseSqlite(\"Data Source=:memory:\")`, then `EnsureCreated()`, then a query: *no such table*. The cure:", opts: ["call `EnsureCreated()` twice", "add a migration for the table", "pass a connection that you opened and keep", "use `AsNoTracking()` on the query"], ans: 2, why: "The database ends when its connection closes, and EF closes a connection that it opened itself." },
      { q: "You ship on PostgreSQL. Which fault can SQLite tests **not** show you?", opts: ["a name that is too long for its column", "a booking for a member who is not there", "two bookings of one court", "a query that EF cannot translate"], ans: 0, why: "SQLite stores text of any length, while PostgreSQL refuses it." },
      { q: "A test changes a member, reads it back through the same `DbContext`, and is green. In real use the change is lost. What was missing?", opts: ["a foreign key between the two tables", "a transaction around the whole test", "a unique index on the member's name", "`SaveChanges`, and a new context to look"], ans: 3, why: "The tracked object had the new value; the database never did." },
      { q: "Container tests take long to start. What is the usual answer?", opts: ["one container for each test method", "one container for all, one database for each test", "one database for all, with no cleaning", "the InMemory provider in their place"], ans: 1, why: "The slow part happens once, and tests still cannot see each other's rows." }
    ]
  });

  K.add({ cards: {
    "d5b-databases": { title: "A database for a test", lesson: "D5.7", concepts: ["test-databases"], kind: "command",
      vary: function (r) {
        var t = pick(r, ["ClubDb", "LibraryDb", "ShopDb"]);
        var q = pick(r, [
          ["Type the SQLite connection string for a database that lives in memory.", "Data Source=:memory:", ["^\"?Data ?Source=:memory:;?\"?$"]],
          ["Which method on db.Database builds the tables of a " + t + " straight from its classes?", "EnsureCreated", ["^(db\\.Database\\.)?EnsureCreated(Async)?(\\(\\))?;?$"]],
          ["Which method on db.Database builds them by running the migrations?", "Migrate", ["^(db\\.Database\\.)?Migrate(Async)?(\\(\\))?;?$"]],
          ["Write the line that takes the old provider out of services before you choose another for " + t + ".", "services.RemoveAll<IDbContextOptionsConfiguration<" + t + ">>();", ["^services\\.RemoveAll<IDbContextOptionsConfiguration<" + t + ">>\\(\\);?$"]],
          ["Which library starts a real database server in Docker from a test (one word)?", "Testcontainers", ["^Testcontainers(\\.PostgreSql)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(t).join("your context")), params: [t], answer: q[1], accept: q[2], ci: true, hint: "Data Source=… · from the classes, or by the migrations · IDbContextOptionsConfiguration<T> · Test + containers." };
      } },
    "d5b-clean-data": { title: "Clean data every time", lesson: "D5.7", concepts: ["clean-data"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["bookings", "members"], ["loans", "readers"], ["orders", "customers"]]), child = p[0], par = p[1], n = 3 + r(5);
        var q = pick(r, [
          ["Each of the " + child + " points at one of the " + par + ". You empty both tables before a test. Which goes first?", child, ["^(the )?" + child + "$"]],
          ["You wrap a test in a transaction on db. Write the expression that begins it (async).", "await db.Database.BeginTransactionAsync()", ["^await db\\.Database\\.BeginTransactionAsync\\(\\);?$"]],
          ["The transaction is in undo. Write the line that throws the test's changes away (async).", "await undo.RollbackAsync();", ["^await undo\\.(Rollback|Dispose)Async\\(\\);?$"]],
          ["A test reads what it saved through the same context, and gets its own object back. Which part of EF keeps that object (two words)?", "change tracker", ["^(the )?change ?tracker$"]],
          ["An xUnit test class has " + n + " [Fact] methods. How many objects of the class does one run make?", String(n), ["^" + n + "$"]]
        ]);
        return { prompt: q[0], label: short(q[0].replace(/\d+/, "some").split(child).join("rows").split(par).join("others")), params: [child], answer: q[1], accept: q[2], ci: true, hint: "Rows that point at others must go before them · BeginTransactionAsync · RollbackAsync · it tracks changes · a new object for every test." };
      } }
  } });

  /* ================================================================
     D5.8 Interface tests, and tests that flake
     ================================================================ */
  K.add({ concepts: {
    "window-tests": { name: "Driving a window", lesson: "D5.8", about: "headless input, a stand-in that answers on command, waiting for the result and not for a time" },
    "flaky-tests": { name: "Tests that flake", lesson: "D5.8", about: "the causes, how to make one fail on purpose, and why a retry is not a cure" }
  } });

  lesson("D5.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A search box asks for results at every key. Type *d*, then *du*: the list shows what fits *du*.",
        "Its test is green. An hour later it is red. You run it again, and it is green. Nobody touched anything.",
        "A test that passes and fails on the same code is called **flaky**. People learn to press *run again*, and soon they do it for real bugs too."
      ] },
      txt("the same hundred runs of one test, three times, on an Apple M4 Mac; your numbers will differ", "Failed!  - Failed:     4, Passed:    96, Skipped:     0, Total:   100\nFailed!  - Failed:     9, Passed:    91, Skipped:     0, Total:   100\nFailed!  - Failed:     6, Passed:    94, Skipped:     0, Total:   100"),
      { ul: [
        "Interface tests flake more than most, because windows, timers and answers from far away all move at their own speed.",
        "T2.11 drove a window with no screen. This lesson drives one that **waits for something**, and then hunts the flake. It turns out to be a bug that real users meet."
      ] },
      page("Core idea"),
      sh("the app and its tests (the templates are from T2.1)", "dotnet new avalonia.app -o Finder\nfor p in Avalonia Avalonia.Desktop Avalonia.Themes.Fluent Avalonia.Fonts.Inter; do dotnet add Finder package $p --version 12.2.2; done\ndotnet add Finder package CommunityToolkit.Mvvm --version 8.4.2\ndotnet new xunit -o Finder.Tests\ndotnet add Finder.Tests reference Finder\ndotnet remove Finder.Tests package xunit\ndotnet add Finder.Tests package xunit.v3 --version 3.2.2\ndotnet add Finder.Tests package Avalonia.Headless.XUnit --version 12.2.2\nrm Finder.Tests/UnitTest1.cs     # the template's empty test"),
      "Name the version of `xunit.v3`. Avalonia.Headless.XUnit 12.2.2 asks for 3.2.2 or later, and **below 4.0**.",
      cs("Finder/FinderViewModel.cs: it looks right", C`using System.Collections.Generic;
using System.Threading.Tasks;
using CommunityToolkit.Mvvm.ComponentModel;

namespace Finder;

public interface ISearch { Task<IReadOnlyList<string>> FindAsync(string text); }

public partial class FinderViewModel(ISearch search) : ObservableObject
{
    [ObservableProperty] public partial string Text { get; set; } = "";
    [ObservableProperty] public partial IReadOnlyList<string> Found { get; set; } = [];
    [ObservableProperty] public partial bool Busy { get; set; }

    partial void OnTextChanged(string value) => _ = FindAsync(value);     // runs at every key

    private async Task FindAsync(string text)
    {
        Busy = true;
        Found = await search.FindAsync(text);
        Busy = false;
    }
}`),
      { code: { lang: "xaml", cap: "Finder/MainWindow.axaml", src: C`<Window xmlns="https://github.com/avaloniaui"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:vm="using:Finder"
        x:Class="Finder.MainWindow" x:DataType="vm:FinderViewModel"
        Title="Finder" Width="400" Height="300">
    <DockPanel Margin="12">
        <TextBox x:Name="Query" DockPanel.Dock="Top" Text="{Binding Text}" />
        <TextBlock x:Name="Waiting" DockPanel.Dock="Top" Text="Looking…" IsVisible="{Binding Busy}" />
        <ListBox x:Name="Found" ItemsSource="{Binding Found}" />
    </DockPanel>
</Window>` } },
      cs("Finder.Tests/TestApp.cs: the app with no screen (T2.11)", C`using Avalonia;
using Avalonia.Headless;

[assembly: AvaloniaTestApplication(typeof(Finder.Tests.TestApp))]

namespace Finder.Tests;

public static class TestApp
{
    public static AppBuilder BuildAvaloniaApp() =>
        AppBuilder.Configure<App>().UseHeadless(new AvaloniaHeadlessPlatformOptions());
}`),
      cs("Finder.Tests/FinderTests.cs: the test holds the answers in its hand", C`using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Headless.XUnit;
using Avalonia.Threading;

namespace Finder.Tests;

/// <summary>A search that answers when the test says so, and not before.</summary>
public class HeldSearch : ISearch
{
    private readonly Dictionary<string, TaskCompletionSource<IReadOnlyList<string>>> _asked = [];

    public Task<IReadOnlyList<string>> FindAsync(string text) => (_asked[text] = new()).Task;

    public void Answer(string text, params string[] found)
    {
        _asked[text].SetResult(found);
        Dispatcher.UIThread.RunJobs();                    // let the window catch up
    }
}

public class FinderTests
{
    private readonly HeldSearch _search = new();
    private readonly MainWindow _window;

    public FinderTests()
    {
        _window = new MainWindow { DataContext = new FinderViewModel(_search) };
        _window.Show();
        Query.Focus();
    }

    private TextBox Query => _window.FindControl<TextBox>("Query")!;
    private TextBlock Waiting => _window.FindControl<TextBlock>("Waiting")!;
    private IEnumerable<string> Found => _window.FindControl<ListBox>("Found")!.Items.Cast<string>();

    private void Type(string text)
    {
        _window.KeyTextInput(text);
        Dispatcher.UIThread.RunJobs();
    }

    [AvaloniaFact]
    public void It_says_that_it_is_looking_until_the_answer_comes()
    {
        Type("d");
        Assert.True(Waiting.IsVisible);

        _search.Answer("d", "Dune", "Dracula");

        Assert.False(Waiting.IsVisible);
        Assert.Equal(["Dune", "Dracula"], Found);
    }

    [AvaloniaFact]
    public void The_last_thing_typed_wins_however_late_the_first_answer_is()
    {
        Type("d");
        Type("u");                                        // the box now says "du"

        _search.Answer("du", "Dune");
        _search.Answer("d", "Dune", "Dracula");           // the slow one, at last

        Assert.Equal(["Dune"], Found);
    }
}`),
      txt("the second test is red, every single time", "Assert.Equal() Failure: Collections differ\nExpected: <generated>                     [\"Dune\"]\nActual:   CastICollectionIterator<string> [\"Dune\", \"Dracula\"]\n                                                   ↑ (pos 1)"),
      { ul: [
        "`HeldSearch` gives out a task that is not finished. A `TaskCompletionSource` is the other end of that task: `SetResult` finishes it, when **the test** decides (D2.2).",
        "So the test can put the answers in the unlucky order. A fault that came one time in twenty now comes every time.",
        "Here is the bug: the answer for *d* arrives last, and wipes out the answer for *du*. The box says one thing and the list another."
      ] },
      cs("the cure: an old answer is dropped", C`private int _latest;

private async Task FindAsync(string text)
{
    int mine = ++_latest;
    Busy = true;
    IReadOnlyList<string> found = await search.FindAsync(text);
    if (mine != _latest) return;                      // somebody typed on: this answer is old
    Found = found;
    Busy = false;
}`),
      sh("and the flaky one too, a hundred times over", "dotnet test Finder.Tests\n# Passed!  - Failed:     0, Passed:   102, Skipped:     0, Total:   102"),
      page("Rules"),
      { fig: { w: 560, h: 170, items: [
        { text: [60, 40], t: "typed d", c: "accent2" }, { line: [[110, 40], [520, 40]], c: "accent2", w: 3 }, { text: [470, 58], t: "answer for d", c: "accent2" },
        { text: [175, 90], t: "typed du", c: "accent3" }, { line: [[225, 90], [360, 90]], c: "accent3", w: 3 }, { text: [330, 108], t: "answer for du", c: "accent3" },
        { line: [[360, 22], [360, 128]], c: "good", w: 1.5 }, { line: [[520, 22], [520, 128]], c: "danger", w: 1.5 },
        { text: [360, 146], t: "right", c: "good" }, { text: [515, 146], t: "wrong again", c: "danger" }
      ], cap: "Two questions are out at once. Nothing says that the first answer comes first." } },
      { table: { head: ["Where flakes come from", "Example", "Take it away by"], rows: [
        ["**waiting for a time**", "`await Task.Delay(40)`, then assert", "waiting for the result, or holding it (above)"],
        ["**the clock**", "a test at midnight, on 29 February", "`FakeTimeProvider` (T2.13)"],
        ["**shared things**", "one file, one static list, one database", "each test makes its own (D5.7)"],
        ["**order**", "it needs another test to have run first", "the same"],
        ["**chance**", "`Random`, a new `Guid`, `GetHashCode` of a string", "a seed that is printed (D5.2); an `OrderBy`"],
        ["**the machine**", "the culture, the time zone, the path, the network", "say it in the test; swap the network (D5.6)"]
      ] } },
      { ul: [
        "A flaky test is telling you one of two things: the **test** guesses, or the **program** has a race. Find out which before you touch it.",
        "In a window test, do what a person does (type, press, click), then `Dispatcher.UIThread.RunJobs()`, then look at what a person sees."
      ] },
      page("Variations"),
      { h: "Make it fail: repeat it" },
      cs("one test, a hundred times, in one run", C`public class SlowSearch : ISearch
{
    public async Task<IReadOnlyList<string>> FindAsync(string text)
    {
        await Task.Delay(Random.Shared.Next(1, 25));
        return text == "d" ? ["Dune", "Dracula"] : ["Dune"];
    }
}

public static IEnumerable<object[]> Hundred => Enumerable.Range(1, 100).Select(n => new object[] { n });

[Theory, MemberData(nameof(Hundred))]
public async Task The_last_thing_typed_wins(int run)
{
    _ = run;
    var finder = new FinderViewModel(new SlowSearch());
    finder.Text = "d";
    await Task.Delay(15);                             // the user types on
    finder.Text = "du";
    await Task.Delay(40);                             // long enough… surely
    Assert.Equal(["Dune"], finder.Found);
}`),
      sh("or repeat the whole run until it breaks (zsh or bash)", "for i in {1..50}; do dotnet test Finder.Tests --no-build --filter FinderTests || break; done"),
      { ul: [
        "In Rider: select the tests in the Unit Tests window, then **Tests | Run Selected Tests Until Failure**.",
        "Repeating **finds** a flake. It does not explain it. Once you have a guess, write the test that forces that order, as `HeldSearch` does."
      ] },
      { h: "How many greens are enough?" },
      { table: { head: ["A test that fails 1 time in 10", "Chance that it is all green anyway"], rows: [
        ["10 runs", "35%"], ["20 runs", "12%"], ["50 runs", "0.5%"]
      ] } },
      "Each run is green with a chance of 0.9, so ten in a row have 0.9 × 0.9 × …, ten times over: 0.35. Ten greens after a \"fix\" prove very little. A test that forces the order proves it in one.",
      { h: "When you cannot hold the answer" },
      cs("ask again and again, with a limit", C`static async Task UntilAsync(Func<bool> ready)
{
    var clock = Stopwatch.StartNew();
    while (!ready())
    {
        Assert.True(clock.Elapsed < TimeSpan.FromSeconds(5), "still not ready after 5 seconds");
        await Task.Delay(10);                         // let other work run, then look again
        Dispatcher.UIThread.RunJobs();
    }
}

window.KeyTextInput("d");
await UntilAsync(() => window.FindControl<ListBox>("Found")!.ItemCount == 2);`),
      { ul: [
        "It goes on the moment the result is there, so the usual run is quick. The five seconds matter only when something is broken.",
        "Compare `Task.Delay(40)`: too short on a busy machine, and wasted time on a quick one."
      ] },
      { h: "A clock read twice" },
      cs("a clock that moves one second at each reading makes the rare moment certain", C`using Microsoft.Extensions.Time.Testing;

// each time the clock is read, it moves on by one second
var clock = new FakeTimeProvider(new DateTimeOffset(2026, 5, 2, 23, 59, 59, TimeSpan.Zero))
{
    AutoAdvanceAmount = TimeSpan.FromSeconds(1)
};
Console.WriteLine(Label(clock));

static string Label(TimeProvider clock)
{
    string day = clock.GetUtcNow().ToString("yyyy-MM-dd");          // read once…
    string time = clock.GetUtcNow().ToString("HH:mm");              // …and again
    return $"{day} {time}";
}`),
      txt("what it prints: a whole day early", "2026-05-02 00:00"),
      "With a real clock this fails for an instant each night. Read the clock **once**, keep it in a variable, and use that. (`FakeTimeProvider` is in the package Microsoft.Extensions.TimeProvider.Testing, 10.11.1.)",
      { h: "A machine that writes numbers another way" },
      cs("the same line, on a British and on a German computer", C`using System.Globalization;

foreach (string name in new[] { "en-GB", "de-DE" })
{
    CultureInfo.CurrentCulture = CultureInfo.GetCultureInfo(name);
    Console.WriteLine($"{name}: {2.5m} or {2.5m.ToString(CultureInfo.InvariantCulture)}");
}`),
      txt("what it prints", "en-GB: 2.5 or 2.5\nde-DE: 2,5 or 2.5"),
      "*Works on my machine* is a flake as well: it only changes when the machine does. Set the culture in the test, or format with `InvariantCulture` when the text is for a program.",
      page("Under the hood"),
      { ul: [
        "`[AvaloniaFact]` runs the test on the headless app's **UI thread**, the constructor of the class included. That is why the test may touch controls directly.",
        "`KeyTextInput` sends a real input event to the focused control. The text goes through the box, then the binding, then the view model.",
        "Bindings, layout and the lines after an `await` are **jobs in a queue** on that thread. While your test runs, nobody works through the queue. `RunJobs()` does all that is waiting, and returns.",
        "xUnit runs the tests of **one class** one after another, and **different classes at the same time**. Two classes that write one file are a race that you did not mean to start."
      ] },
      page("Pitfalls"),
      { h: "Retrying until it is green" },
      "Some tools can run a red test again and report only the last try. For the search box that would have hidden a real bug. If a flake must wait, **take the test out in plain sight**: `[Fact(Skip = \"flaky: #214\")]`, with a task to repair it, and a date.",
      { h: "A longer delay" },
      "`Delay(40)` becomes `Delay(400)`. For the search box it changes nothing: the wrong answer is still the last to arrive. Where a slow answer **was** the cause, the red now comes less often, so it is harder to find, and every run is slower.",
      { h: "Looking for something that was never drawn" },
      cs("a thousand books in the list; how many rows exist?", "var list = window.FindControl<ListBox>(\"Found\")!;\nint items = list.ItemCount;\nint drawn = list.GetVisualDescendants().OfType<ListBoxItem>().Count();"),
      txt("in this small window", "1000 items, 7 drawn"),
      "A list makes controls only for the rows you can see. Check the **items**, or call `list.ScrollIntoView(999)` and then `RunJobs()`, before you look for row 999.",
      { h: "An answer that never comes" },
      { ul: [
        "`_ = FindAsync(value);` starts work and forgets it. If the search **throws**, nobody hears of it (11.8).",
        "In the window, *Looking…* then stays for ever. No test above asks about it. Give `HeldSearch` a `Fail(text)` that calls `SetException`, and see it red."
      ] },
      { h: "Turning everything off to make it pass" },
      cs("no two classes at the same time, in the whole project", "[assembly: CollectionBehavior(DisableTestParallelization = true)]"),
      "A good **question**: does the flake stop? Then two classes share something. A poor **answer**: the shared thing is still there, and every run is slower.",
      page("Choosing"),
      { table: { head: ["You want to know", "Test", "Because"], rows: [
        ["a rule of the view model", "`[Fact]`, no window", "quick, and it says where (T2.11)"],
        ["that a key or a button reaches it", "`[AvaloniaFact]`", "bindings and focus are real"],
        ["what happens when answers come late or out of order", "either, with a held answer", "you choose the order"],
        ["how it looks", "your eyes, or a picture to compare", "fonts and edges differ between machines"],
        ["that the installed program starts", "one end-to-end check, on the packaged app (T2.20)", "headless has no screen, no menus and no files of the system"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** T2.11 the headless kit; T2.13 async view models and `FakeTimeProvider`; D2.2 what `await` does; D2.3 races, step by step; D5.1 tests that share something; D5.7 a database each.",
        "**Next:** D5.9 is for the bug that you can repeat but not explain.",
        "**The project:** no test in *Test the Lending Library's API* may flake."
      ] },
      page("Good practice"),
      { ul: [
        "No `Task.Delay` and no `Thread.Sleep` in a test, except inside one waiting helper with a limit.",
        "A red test that turns green by itself is written down the first time, not the tenth.",
        "Print what chance or the clock decided (a seed, a time) in the failure message. Then the red run can be repeated.",
        "Find controls by name (`x:Name`), not by where they stand. Moving a button should not break a test."
      ] },
      page("Practise"),
      { ul: [
        "**Build Finder.** See the second test red, then add `_latest` and see it green.",
        "**One more test:** type *d*, let the search fail, and expect *Looking…* to go away. Mend the view model with a `try` and a `finally`, and take care that an old answer does not end a new wait.",
        "**Hunt:** take a test of your own that has ever failed for no reason. Name its row in the table of causes, then make it fail on purpose."
      ] },
      page("Quick reference"),
      cs("the shapes", C`// hold the answer
var answer = new TaskCompletionSource<string>();          // hand out answer.Task
answer.SetResult("Dune");                                 // or SetException(…): now
Dispatcher.UIThread.RunJobs();

// drive the window
window.Show();
window.FindControl<TextBox>("Query")!.Focus();
window.KeyTextInput("du");
window.KeyPressQwerty(PhysicalKey.Enter, RawInputModifiers.None);
Dispatcher.UIThread.RunJobs();

// one clock reading, one culture
DateTimeOffset now = clock.GetUtcNow();
CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;`),
      { ul: [
        "Wait for a result, never for a time.",
        "Repeat to find it; force the order to prove it.",
        "A flake is a bug in the test or in the program. A retry mends neither."
      ] },
      { table: { head: ["It fails…", "Look at"], rows: [
        ["one time in twenty, anywhere", "a delay, or two answers in a race"],
        ["only when all tests run", "something shared between tests"],
        ["only on the build server", "culture, time zone, paths, a slower machine"],
        ["only at night, or at the month's end", "the clock"],
        ["never, when you step through it", "a race: the debugger changes the timing (D5.9)"]
      ] } }
    ],
    flashcards: [
      ["What is a flaky test?", "One that both passes and fails on the same code. Either the test guesses, or the program has a race."],
      ["Why is await Task.Delay(40) before an assert a bad wait?", "It guesses how long the work takes. A busy machine is slower, and a quick one waits for nothing."],
      ["How do you make two async answers arrive in the order you choose?", "Hand out tasks from a TaskCompletionSource, and call SetResult on each when the test decides."],
      ["In a headless window test, what does Dispatcher.UIThread.RunJobs() do?", "It works through everything waiting on the UI thread: bindings, layout, and the lines after an await."],
      ["Name four causes of flaky tests.", "Waiting for a time, reading the real clock, sharing data or files, and chance. Order and the machine's settings are two more."],
      ["A test fails one time in ten. How sure are you after ten green runs?", "Not very: it would do that about one time in three by luck, as 0.9 to the power 10 is 0.35."],
      ["Which tests does xUnit run at the same time?", "Those in different classes. The tests of one class run one after another."],
      ["What is wrong with retrying a flaky test until it passes?", "It hides the cause, and the cause may be a real race in the program."],
      ["A list holds 1,000 items, but the test finds 7 rows. Why?", "The list makes controls only for the rows in view. Check the items, or scroll the row into view first."]
    ],
    quiz: [
      { q: "A test fails about once in fifteen runs with `await Task.Delay(50)` before its assert. The best first step:", opts: ["raise the delay to 500", "hold the answer and force the unlucky order", "let the build server retry it three times", "delete it, as it is not reliable"], ans: 1, why: "Forcing the order shows whether the program has a race, and gives a test that never guesses." },
      { q: "Two searches are out. The answer to the **older** one arrives last. What should the view model do?", opts: ["show it, as it is the newest answer", "show both lists, one after the other", "wait until both have come", "drop it, as a later search was started"], ans: 3, why: "The list must fit what the box says now, and the older answer does not." },
      { q: "Tests pass one class at a time and fail when the whole project runs. The likely cause:", opts: ["the clock passed midnight", "a missing `RunJobs()`", "two classes use the same file", "a delay that is too long"], ans: 2, why: "Different classes run at the same time, so a shared file is a race between them." },
      { q: "A label is made from `clock.GetUtcNow()` twice: once for the day, once for the time. When is it wrong?", opts: ["when midnight falls between the two readings", "every time, since the readings differ", "only on a computer set to German", "never, as both use UTC"], ans: 0, why: "The day comes from before midnight and the time from after it, so the label is a day out." },
      { q: "After `window.KeyTextInput(\"d\")` the view model has the text, but the list on screen has not changed yet. What is missing?", opts: ["a second `window.Show()`", "a real screen", "`Dispatcher.UIThread.RunJobs()`", "a `[Fact]` in place of `[AvaloniaFact]`"], ans: 2, why: "Bindings and layout wait in the UI thread's queue until something works through it." }
    ]
  });

  K.add({ cards: {
    "d5b-window": { title: "Drive a window", lesson: "D5.8", concepts: ["window-tests"], kind: "command",
      vary: function (r) {
        var p = pick(r, [["Query", "du"], ["Title", "Plans"], ["Email", "aya"]]), b = p[0], t = p[1];
        var q = pick(r, [
          ["Type the text " + t + " into the focused control of window, headless.", "window.KeyTextInput(\"" + t + "\");", ["^window\\.KeyTextInput\\(\"" + t + "\"\\);?$"]],
          ["Write the line that works through everything waiting on Avalonia's UI thread.", "Dispatcher.UIThread.RunJobs();", ["^Dispatcher\\.UIThread\\.RunJobs\\(\\);?$"]],
          ["Write the expression that finds the TextBox named " + b + " in window (it may be null).", "window.FindControl<TextBox>(\"" + b + "\")", ["^window\\.FindControl<TextBox>\\(\"" + b + "\"\\)!?;?$"]],
          ["Which attribute marks a test that needs a window (no brackets needed)?", "AvaloniaFact", ["^\\[?AvaloniaFact\\]?$"]],
          ["Which .NET class hands out a task that finishes when your test says so?", "TaskCompletionSource", ["^TaskCompletionSource(<\\w+>)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(t).join("something").split(b).join("a box")), params: [b, t], answer: q[1], accept: q[2], hint: "KeyTextInput · Dispatcher.UIThread · FindControl<T>(name) · its own kind of Fact · SetResult belongs to it." };
      } },
    "d5b-flaky": { title: "Why does it flake?", lesson: "D5.8", concepts: ["flaky-tests"], kind: "command",
      vary: function (r) {
        var n = pick(r, [30, 50, 90]), f = pick(r, ["bookings.json", "test.db", "log.txt"]);
        var q = pick(r, [
          ["A test does await Task.Delay(" + n + "), then asserts. Should it wait for a time, or for the result?", "the result", ["^(for )?(the |a )?result$"]],
          ["Two test classes write to " + f + ". Does xUnit run different classes one by one, or at the same time?", "at the same time", ["^at the same time$"]],
          ["Write the assembly attribute's setting that stops tests of different classes running together, with its value.", "DisableTestParallelization = true", ["^DisableTestParallelization ?= ?true$"]],
          ["Which TimeProvider from Microsoft's testing package gives a test its own clock?", "FakeTimeProvider", ["^FakeTimeProvider$"]],
          ["A test compares \"" + (n / 20) + "\" with a formatted number and fails on a German machine. Which culture gives the same text everywhere?", "InvariantCulture", ["^(CultureInfo\\.)?Invariant(Culture)?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(f).join("one file").replace(/\d[\d.]*/g, "n").replace(", or for the result", "").replace(", or at the same time", "")), params: [n], answer: q[1], accept: q[2], ci: true, hint: "Never guess how long · one class in order, several together · Disable… · the fake clock · the culture that belongs to no country." };
      } }
  } });

  /* ================================================================
     D5.9 Debugging a hard bug
     ================================================================ */
  K.add({ concepts: {
    "halving": { name: "Narrowing by halves", lesson: "D5.9", about: "a repeatable case, a check that says right or wrong, half the input each time" },
    "smart-breakpoints": { name: "Breakpoints that wait", lesson: "D5.9", about: "conditions, hit counts, logging and exception breakpoints, and what a debugger changes" }
  } });

  lesson("D5.9", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "An easy bug throws, and the stack trace names the line (6.8). You step through it once (B.4), and it is done.",
        "A hard bug gives no message. The answer is simply wrong, by a little, far from the line that made it wrong, and only with a lot of data."
      ] },
      cs("Program.cs: a town's bus fares. Two ways to add up one rule", C`List<Tap> taps = Taps.Make(10_000);
Console.WriteLine($"quick: {Fares.Quick(taps)}p");
Console.WriteLine($"slow:  {Fares.Slow(taps)}p");

/// <summary>A card touched on a reader: which card, in which zone, at which minute of the week.</summary>
record Tap(int Card, int Zone, int Minute);

static class Fares
{
    const int Price = 180;

    /// <summary>180p a tap; a tap in the same zone within an hour of the last paid one is free.</summary>
    public static int Quick(IReadOnlyList<Tap> taps)
    {
        int total = 0;
        var paidAt = new Dictionary<string, int>();
        foreach (Tap tap in taps)
        {
            string key = $"{tap.Card}{tap.Zone}";
            if (paidAt.TryGetValue(key, out int then) && tap.Minute - then < 60) continue;
            paidAt[key] = tap.Minute;
            total += Price;
        }
        return total;
    }

    /// <summary>The same rule with nothing clever in it: look back through every tap.</summary>
    public static int Slow(IReadOnlyList<Tap> taps)
    {
        var paid = new List<Tap>();
        foreach (Tap tap in taps)
            if (!paid.Any(p => p.Card == tap.Card && p.Zone == tap.Zone && tap.Minute - p.Minute < 60)) paid.Add(tap);
        return paid.Count * Price;
    }
}

static class Taps
{
    /// <summary>The same taps on every machine: each number is worked out from the one before.</summary>
    public static List<Tap> Make(int count)
    {
        var taps = new List<Tap>();
        uint x = 2026;
        int Next(int below) { x = x * 1664525 + 1013904223; return (int)(x >> 16) % below; }
        for (int i = 0; i < count; i++) taps.Add(new Tap(1 + Next(900), 1 + Next(12), i));
        return taps;
    }
}`),
      txt("what it prints: 540p are missing, somewhere in 10,000 taps", "quick: 1789920p\nslow:  1790460p"),
      { ul: [
        "Can you see the bug in `Quick`? Many people cannot, even here, and here it is one method.",
        "Stepping through does not help either: it goes right thousands of times before it goes wrong.",
        "6.7 gave the method: make it happen, guess, test the guess. This lesson is about making each test throw away **half** of what is left."
      ] },
      page("Core idea"),
      { ol: [
        "**Repeat it.** The same input, the same wrong answer, at the press of a key. Without this, nothing else works.",
        "**Get a check** that says *right* or *wrong* without you. Here `Slow` is the check: plain, and too slow to ship.",
        "**Cut it in half.** Is the first half enough to go wrong? Keep the half where the fault is, and cut again.",
        "**Explain it**, before you change a line. Then write the test, then the cure."
      ] },
      cs("put this in place of the first three lines", C`List<Tap> taps = Taps.Make(10_000);
int right = 0, wrong = taps.Count;                       // no taps: right. All of them: wrong.
while (wrong - right > 1)
{
    int middle = (right + wrong) / 2;
    List<Tap> some = taps[..middle];
    bool ok = Fares.Quick(some) == Fares.Slow(some);
    Console.WriteLine($"the first {middle}: {(ok ? "right" : "wrong")}");
    if (ok) right = middle; else wrong = middle;
}
Console.WriteLine($"it goes wrong at tap {wrong - 1}: {taps[wrong - 1]}");`),
      txt("what it prints: thirteen questions, one row", "the first 5000: wrong\nthe first 2500: wrong\nthe first 1250: wrong\nthe first 625: right\nthe first 937: right\nthe first 1093: right\nthe first 1171: right\nthe first 1210: right\nthe first 1230: wrong\nthe first 1220: wrong\nthe first 1215: wrong\nthe first 1212: right\nthe first 1213: wrong\nit goes wrong at tap 1212: Tap { Card = 561, Zone = 2, Minute = 1212 }"),
      { ul: [
        "It is binary search (12.3), looking for the place where *right* turns into *wrong*. Each answer throws half away, so 10,000 rows need about 14 questions, and a million need 20.",
        "It keeps one promise: the first `right` rows are right, and the first `wrong` rows are wrong. So it must end on a tap that turns one into the other.",
        "Tap 1212 is not wrong in itself. It goes wrong **together with** an earlier one. Try each tap of the hour before, with only that one beside it:"
      ] },
      cs("from 1,213 taps to two", C`List<Tap> taps = Taps.Make(10_000);
Tap bad = taps[1212];
foreach (Tap other in taps[..1212].Where(t => bad.Minute - t.Minute < 60))
    if (Fares.Quick([other, bad]) != Fares.Slow([other, bad])) Console.WriteLine($"{other} and {bad}");`),
      txt("what it prints", "Tap { Card = 56, Zone = 12, Minute = 1204 } and Tap { Card = 561, Zone = 2, Minute = 1212 }"),
      { ul: [
        "Now read them side by side. Card **56** in zone **12**. Card **561** in zone **2**. The key in `Quick` is the card's digits, then the zone's: `5612`, both times.",
        "Two different cards share one key, so the second rides free. That is the **explanation**: it says why these two, why so seldom, and why the total is too small.",
        "The cure is a key that keeps the parts apart: `Dictionary<(int Card, int Zone), int>`, with `var key = (tap.Card, tap.Zone);`. Both totals are then 1790460p.",
        "The two taps are now a unit test, with no 10,000 rows in it."
      ] },
      page("Rules"),
      { fig: { w: 560, h: 165, items: [
        { line: [[20, 25], [540, 25]], c: "danger", w: 6 }, { text: [280, 45], t: "10,000 taps: wrong", c: "muted" },
        { line: [[20, 70], [280, 70]], c: "danger", w: 6 }, { line: [[280, 70], [540, 70]], c: "muted", w: 2 }, { text: [410, 90], t: "never looked at again", c: "muted" },
        { line: [[20, 115], [150, 115]], c: "danger", w: 6 }, { line: [[150, 115], [540, 115]], c: "muted", w: 2 },
        { line: [[20, 150], [52, 150]], c: "good", w: 6 }, { line: [[52, 150], [85, 150]], c: "danger", w: 6 }, { line: [[85, 150], [540, 150]], c: "muted", w: 2 }
      ], cap: "Keep the half that still goes wrong. When a half comes out right, the fault is in the rest." } },
      { table: { head: ["You can halve", "The question"], rows: [
        ["the **input**", "does it still go wrong with half the rows?"],
        ["the **road**", "is the value already wrong in the middle of the program?"],
        ["the **history**", "was it wrong in the commit half-way back? `git bisect` asks for you (D6.4)"],
        ["the **parts**", "does it go wrong with this service swapped out (D5.6)?"],
        ["the **difference**", "it works there and not here: give one side half of the other's settings"]
      ] } },
      { ul: [
        "Change **one thing** at a time, and put it back before the next.",
        "Write two lists: *what I have checked* and *what I believe*. Long hunts end when something moves from the second list to the first.",
        "You are not finished when the wrong answer goes away. You are finished when you can say why it was there."
      ] },
      page("Variations"),
      { h: "Breakpoints that do the waiting" },
      "You know that tap 1212 matters. You do not want to press *Resume* 1,212 times. In Rider, right-click a line number or a breakpoint:",
      { table: { head: ["In Rider", "What it does", "Here"], rows: [
        ["**Add Conditional Breakpoint**", "stops only when a C# expression is true", "`tap.Minute == 1212`"],
        ["**Hit count** (under More)", "stops on every n-th time", "each thousandth tap, to watch the total grow"],
        ["**Add Logging Breakpoint**", "does not stop: writes a value to the Debug Output tab", "log `key`, with no `WriteLine` in your code"],
        ["**Disabled until selected breakpoint is hit**", "sleeps until another breakpoint was reached", "stop at `continue`, but only after tap 1212"],
        ["**Exception breakpoint** (in the Breakpoints window)", "stops where an exception is thrown, with all its variables", "any place that throws"],
        ["**Set Data Breakpoint**", "stops when one property of one object changes", "Windows only"]
      ] } },
      { h: "Once you have stopped" },
      { ul: [
        "**Evaluate Expression** runs a line of C# there: `paidAt.Count`, or `paidAt[key]`. Test your guess before you change the program.",
        "Click an earlier frame in the call stack to see who called, and with which values.",
        "Go back a few lines by dragging the yellow execution pointer up, and step through them again. It cannot leave the method, and what has already happened (a file, a list) is not undone."
      ] },
      { h: "Make your objects easy to read" },
      cs("what the debugger shows for a Tap: card 56, zone 12, at 1204", "using System.Diagnostics;\n\n" + C`[DebuggerDisplay("card {Card}, zone {Zone}, at {Minute}")]
class Tap(int card, int zone, int minute)
{
    public int Card => card;
    public int Zone => zone;
    public int Minute => minute;
}`),
      "A plain class shows only its name, *Tap*, a hundred times in a list. A `record` prints its values already. For a class, one attribute does it.",
      { h: "Hear every exception, caught or not" },
      cs("an exception breakpoint, written as code", C`AppDomain.CurrentDomain.FirstChanceException += (_, e) =>
    Console.WriteLine($"  thrown: {e.Exception.GetType().Name}: {e.Exception.Message}");

Console.WriteLine($"minutes: {MinutesOr0("12")}");
Console.WriteLine($"minutes: {MinutesOr0("1O")}");                 // a letter O, not a nought

static int MinutesOr0(string text)
{
    try { return int.Parse(text); }
    catch (FormatException) { return 0; }                          // and nobody hears of it
}`),
      txt("what it prints", "minutes: 12\n  thrown: FormatException: The input string '1O' was not in a correct format.\nminutes: 0"),
      "Somebody caught the exception and answered 0, so the program looks healthy. This event is raised at the **throw**, before any `catch` runs. Put it in for one hour of hunting, then take it out.",
      page("Under the hood"),
      { ul: [
        "The compiler writes two files: `Fares.dll` with the instructions, and `Fares.pdb`, a map from instructions to lines and variable names. No fitting map, no breakpoint, and no line numbers in a stack trace.",
        "For a **conditional** breakpoint the program stops every time; the debugger works out the condition and lets it go on. In a loop of millions that is slow. Rider's own help warns of it.",
        "In a hot loop write the condition in C#, and take it out again: `if (tap.Minute == 1212 && Debugger.IsAttached) Debugger.Break();`",
        "In a **Release** build the compiler may put a value in a register, join methods or skip a variable. Steps then jump about, and variables are missing. Hunt in Debug, unless the bug lives only in Release."
      ] },
      page("Pitfalls"),
      { h: "throw e; in place of throw;" },
      cs("the catch block prints a line and passes the exception on", C`try { Importer.Import("12,x"); }
catch (Exception e) { Console.WriteLine(e.StackTrace); }

static class Importer
{
    public static void Import(string line)
    {
        try { Read(line); }
        catch (FormatException e)
        {
            Console.WriteLine($"could not read '{line}'");
            throw e;
        }
    }

    static void Read(string line)
    {
        foreach (string part in line.Split(',')) Number(part);
    }

    static int Number(string part) => int.Parse(part);
}`),
      txt("the trace starts at the catch: who failed?", "could not read '12,x'\n   at Importer.Import(String line) in Program.cs:line 12\n   at Program.<Main>$(String[] args) in Program.cs:line 1"),
      txt("the same with throw;", "could not read '12,x'\n   at System.Number.ThrowFormatException[TChar](ReadOnlySpan`1 value)\n   at System.Int32.Parse(String s)\n   at Importer.Number(String part) in Program.cs:line 21\n   at Importer.Read(String line) in Program.cs:line 18\n   at Importer.Import(String line) in Program.cs:line 8\n   at Program.<Main>$(String[] args) in Program.cs:line 1"),
      "`throw e;` starts the trace again from there, and the way down is lost. `throw;` passes on the exception as it was. The build tells you:",
      txt("the compiler's own analysis", "warning CA2200: Re-throwing caught exception changes stack information"),
      { h: "It fails only in Release" },
      cs("work inside an assertion", C`using System.Diagnostics;

var seats = new Queue<int>([1, 2, 3]);
Debug.Assert(seats.Dequeue() == 1, "seat 1 is the first");
Console.WriteLine($"{seats.Count} seats left");`),
      txt("dotnet run, then dotnet run -c Release", "2 seats left\n3 seats left"),
      "`Debug.Assert` is left out of a Release build, **and everything between its brackets with it**. Do the work first, in a line of its own; then assert.",
      { h: "It goes away when you look" },
      { ul: [
        "Stop one thread, and the race is over before it starts (D2.3). A pause can also run into a time limit and give you a new fault.",
        "Use a **logging** breakpoint, or a log line (D4.12), and read the order afterwards. Even that changes the timing a little.",
        "Better: force the unlucky order in a test, as D5.8 does."
      ] },
      { h: "Looking changes something" },
      "To show an object, the debugger **runs its properties**. A property that counts, loads or caches is then run by you, by looking. Keep `get` free of side effects. In Rider you can also turn such evaluation off (Settings, Build, Execution, Deployment, Debugger).",
      { h: "Mending the row, not the reason" },
      "`if (tap.Card == 561) …` makes this total right. So does *run it twice*. If you cannot say **why** it was wrong, it still is.",
      page("Choosing"),
      { table: { head: ["You have", "Reach for", "Because"], rows: [
        ["an exception with a trace", "the trace, then one breakpoint", "it names the line"],
        ["a wrong answer, repeatable, with much data", "halving, then a condition", "the computer does the waiting"],
        ["a wrong answer since last week", "`git bisect` (D6.4)", "twenty tries cover a million commits"],
        ["it happens at a user's, not at yours", "logs (D4.12), their input, their settings", "first make it happen here"],
        ["one time in ten", "D5.8", "a debugger hides it"],
        ["right, but slow", "a profiler (D5.10)", "this is another kind of question"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 6.7 a debugging method; 6.8 stack traces; B.4 breakpoints and stepping; 12.3 binary search; D5.2 shrinking a failing case by program; D2.3 races.",
        "**Next:** D5.10 finds the slow part in place of the wrong one. D6.4 halves the history.",
        "**The project:** each planted bug in *Test the Lending Library's API* is a small hunt. Say why it is wrong before you write the test."
      ] },
      page("Good practice"),
      { ul: [
        "Write the failing test **before** the cure, and see it fail for the reason you think.",
        "Keep a slow and simple version of anything clever, in the tests. It is the best check there is (D5.2).",
        "Stuck for half an hour? Explain it aloud, line by line, to anyone or anything. You will hear the line you never checked.",
        "When it is mended, ask: where else did I glue two numbers together like that?"
      ] },
      page("Practise"),
      { ul: [
        "**Build Fares** in Rider and run the halving. Then set a breakpoint on the `if` in `Quick`, with the condition `tap.Card == 561 && tap.Minute == 1212`. Step over the `if` once, so that `then` is filled, and read `key` and `then`. Whose minute is `then`?",
        "**Swap it** for a logging breakpoint that logs `key`, and run again without stopping.",
        "**Mend it** with the tuple, and leave a unit test with two taps.",
        "**Plant your own:** ask a friend, or yourself a week ago, to change one character in a program of yours that has a slow twin. Find it by halving, and count the questions."
      ] },
      page("Quick reference"),
      cs("halving, with anything that can say right or wrong", C`int right = 0, wrong = rows.Count;              // rows[..right] is right, rows[..wrong] is wrong
while (wrong - right > 1)
{
    int middle = (right + wrong) / 2;
    if (IsRight(rows[..middle])) right = middle; else wrong = middle;
}
// rows[wrong - 1] is where it turns

[DebuggerDisplay("card {Card}, zone {Zone}")]       // how the debugger shows a class
if (tap.Minute == 1212 && Debugger.IsAttached) Debugger.Break();
AppDomain.CurrentDomain.FirstChanceException += (_, e) => Console.WriteLine(e.Exception);`),
      { ul: [
        "Repeat it, get a check, halve it, explain it, test it, mend it.",
        "Condition, hit count, log, depends on: let the breakpoint wait.",
        "`throw;`, never `throw e;`. No work inside `Debug.Assert`."
      ] },
      { table: { head: ["Symptom", "Look at"], rows: [
        ["the trace starts in a `catch`", "`throw e;`"],
        ["right in Debug, wrong in Release", "work inside `Debug.Assert`; a race"],
        ["gone when you step through", "a race; use a log, not a stop"],
        ["the breakpoint is never hit", "the line does not run, or the `.pdb` is from another build"]
      ] } }
    ],
    flashcards: [
      ["What do you need before you can halve a bug?", "A case that goes wrong every time, and a check that says right or wrong without you."],
      ["About how many halvings find one row in a million?", "Twenty: each answer throws away half of what is left, and two to the power 20 is about a million."],
      ["Which kind of breakpoint writes a value and does not stop?", "A logging breakpoint, or tracepoint. In Rider: right-click the line number, Add Logging Breakpoint."],
      ["Why can a conditional breakpoint be slow in a hot loop?", "The program stops every time, and the debugger works out the condition before it goes on."],
      ["What does throw e; lose that throw; keeps?", "The stack trace below the catch: which method really failed, and how the program got there."],
      ["Why must a Debug.Assert contain no work?", "A Release build leaves out the call and everything inside its brackets, so the work is never done there."],
      ["What does an exception breakpoint do?", "It stops at the moment of the throw, with all variables still there, even if a catch would hide it."],
      ["A bug vanishes when you step through the code. What does that suggest?", "A race: stopping changes the timing. Log the order, or force it in a test."],
      ["When is a bug hunt finished?", "When you can say why the answer was wrong, and a test fails without the cure."]
    ],
    quiz: [
      { q: "A report over 8,000 rows is wrong. You have a slow version that is right. The best next step:", opts: ["step through `Main` from the start", "compare the two on the first 4,000 rows", "rewrite the quick version", "print all 8,000 rows"], ans: 1, why: "One question throws away half the rows, whichever way it comes out." },
      { q: "You know the fault shows at the row with `Id == 7031`. Which breakpoint do you want?", opts: ["a plain one, resumed 7,030 times", "an exception breakpoint", "one with the condition `row.Id == 7031`", "a temporary one on the first line"], ans: 2, why: "The debugger does the waiting, and stops only on the row that matters." },
      { q: "`Debug.Assert(rows.Remove(old));` and then `Save(rows)`. In a Release build…", opts: ["`old` is saved with the rest", "the assertion throws an exception", "it works as in Debug, only faster", "`old` is removed twice"], ans: 0, why: "The whole call is left out of the build, with the work that was inside its brackets." },
      { q: "A log shows a stack trace that starts at `Save()`'s catch block, and names nothing below it. The likely cause:", opts: ["the build has no `.pdb` file", "the exception was thrown on another thread", "the log level is set too high", "`Save` passes it on with `throw e;`"], ans: 3, why: "Throwing the variable starts the trace again at that line; a bare throw keeps it." },
      { q: "Halving ends at row 1212, but row 1212 on its own gives the right answer. That means…", opts: ["the halving stopped a step too soon", "it goes wrong only beside an earlier row", "the check cannot be trusted at all", "row 1213 is the one to look at"], ans: 1, why: "The program keeps something from an earlier row, so look for the partner of this one." }
    ]
  });

  K.add({ cards: {
    "d5b-halving": { title: "Narrow it down", lesson: "D5.9", concepts: ["halving"], kind: "command",
      vary: function (r) {
        var k = pick(r, [[1000, 10], [16000, 14], [1000000, 20]]), n = k[0], q2 = k[1], ok = 100 * (2 + r(5)), bad = ok + 100;
        var q = pick(r, [
          ["About how many yes-or-no questions find one bad row in " + n + " by halving?", String(q2), ["^(about |~ ?)?(" + (q2 - 1) + "|" + q2 + "|" + (q2 + 1) + ")$"]],
          ["The first " + ok + " rows are right, the first " + bad + " are wrong. How many rows do you try next?", String((ok + bad) / 2), ["^(the first )?" + ((ok + bad) / 2) + "$"]],
          ["Which Git command halves the history to find the commit that broke something?", "git bisect", ["^git bisect$"]],
          ["You have a wrong answer, but not every time. What must you get first: a cure, or a case that repeats?", "a case that repeats", ["^(a |the )?case that repeats$"]]
        ]);
        return { prompt: q[0], label: short(q[0].replace(/ in \d+/, " in many").replace(/\d+/g, "n").replace(": a cure, or a case that repeats", "")), params: [n, ok], answer: q[1], accept: q[2], ci: true, hint: "Two to the power 10 is about a thousand · half-way between right and wrong · bisect · it must go wrong each time you ask." };
      } },
    "d5b-breakpoints": { title: "Let the breakpoint wait", lesson: "D5.9", concepts: ["smart-breakpoints"], kind: "command",
      vary: function (r) {
        var v = pick(r, ["row", "tap", "order"]), n = 100 + r(900);
        var q = pick(r, [
          ["Write the condition that stops a breakpoint only when " + v + "'s Id is " + n + ".", v + ".Id == " + n, ["^" + v + "\\.Id ?== ?" + n + "$"]],
          ["You want to see " + v + ".Id at a line, a thousand times, without stopping. What kind of breakpoint is that (one word before breakpoint)?", "logging", ["^(a )?logging( breakpoint)?$", "^(a )?tracepoint$"]],
          ["A FormatException is caught somewhere and hidden. Which kind of breakpoint stops where it is thrown?", "exception", ["^(an )?exception( breakpoint)?$"]],
          ["In a catch block, write the statement that passes the exception on with its stack trace whole.", "throw;", ["^throw;$"]],
          ["Which attribute decides how the debugger shows an object of your class?", "DebuggerDisplay", ["^\\[?DebuggerDisplay(\\(.*\\))?\\]?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(v).join("a row").replace(/\d+/g, "n").replace(/^A FormatException/, "A failure").replace(/exception on/, "error on")), params: [v], answer: q[1], accept: q[2], ci: true, hint: "A C# expression that is true once · it writes and goes on · named after what it waits for · one word and a semicolon · Debugger… plus Display." };
      } }
  } });

  /* ================================================================
     D5.10 Measuring with BenchmarkDotNet and a profiler
     ================================================================ */
  K.add({ concepts: {
    "benchmarks": { name: "Benchmarks", lesson: "D5.10", about: "BenchmarkDotNet: a baseline, parameters, memory, and reading Mean, Error and Ratio" },
    "profiling": { name: "Profiling first", lesson: "D5.10", about: "where the time goes, total and self time, and what a cure can gain at most" }
  } });

  lesson("D5.10", {
    notes: [
      page("The problem it solves"),
      "A report on a text of 20,000 words feels slow. Read the code, and say which part you would mend.",
      cs("Bench/WordReport.cs", C`public static class WordReport
{
    /// <summary>How many different words, and the ten that come most often.</summary>
    public static string Make(string text)
    {
        string[] words = text.ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
        List<string> different = Different(words);
        return $"{different.Count} different words\n" + TopTen(words);
    }

    public static List<string> Different(string[] words)
    {
        var seen = new List<string>();
        foreach (string word in words)
            if (!seen.Contains(word)) seen.Add(word);
        return seen;
    }

    public static string TopTen(string[] words)
    {
        string table = "";
        foreach (var g in words.GroupBy(w => w).OrderByDescending(g => g.Count()).ThenBy(g => g.Key).Take(10))
            table += $"{g.Key}: {g.Count()}\n";              // += in a loop: surely this is the slow part?
        return table;
    }

    /// <summary>A text of made-up words, the same on every machine.</summary>
    public static string Sample(int words)
    {
        uint x = 2026;
        return string.Join(' ', Enumerable.Range(0, words).Select(_ =>
        {
            x = x * 1664525 + 1013904223;
            return "w" + (x >> 16) % 8000;
        }));
    }
}`),
      { ul: [
        "Nearly everyone points at the `+=` in the loop. *Building strings that way is slow*, every book says so.",
        "So you spend an evening on `TopTen`. Here is what that could ever win: **under two per cent**. The time is somewhere else.",
        "Two tools stop you guessing. A **profiler** says **where** the time goes. A **benchmark** says whether a change **helped**, and by how much. Use them in that order."
      ] },
      call("info", "Every figure in this lesson", ["Measured with BenchmarkDotNet 0.15.8 on an Apple M4 Mac, macOS 27, .NET 10.0.10, with other programs running. **Yours will differ.** Look at how the figures compare, not at the nanoseconds."]),
      page("Core idea"),
      { h: "First: where does the time go?" },
      "A **sampling profiler** looks at the program many times a second and writes down which methods are running at that moment. Methods that are often there are where the time is.",
      sh("a project for measuring", "dotnet new console -o Bench\ndotnet add Bench package BenchmarkDotNet --version 0.15.8"),
      cs("Bench/Program.cs: runs the benchmarks you name on the command line", C`using BenchmarkDotNet.Running;

BenchmarkSwitcher.FromAssembly(typeof(Reports).Assembly).Run(args);`),
      cs("Bench/Reports.cs: run it, and take samples meanwhile", C`using BenchmarkDotNet.Attributes;
using BenchmarkDotNet.Diagnosers;

[ShortRunJob, EventPipeProfiler(EventPipeProfile.CpuSampling)]
public class Reports
{
    private readonly string _text = WordReport.Sample(20_000);

    [Benchmark] public string Make() => WordReport.Make(_text);
}`),
      sh("always -c Release", "dotnet run -c Release --project Bench -- --filter '*Reports*'\n# Exported 1 trace file(s). Example:\n# BenchmarkDotNet.Artifacts/Reports.Make-….speedscope.json"),
      txt("the samples added up (the site speedscope.app opens the file and draws it)", "method                       total    self\nWordReport.Make             100.0%    0.0%\n  WordReport.Different       97.8%   67.9%\n    SpanHelpers.SequenceEqual 27.2%  27.2%\n  WordReport.TopTen           1.8%    0.0%"),
      { ul: [
        "**Total** time: the method and all it calls. **Self** time: only its own lines. Follow the large totals down, until most of the time is self.",
        "`Different` is 97.8%. It asks `List.Contains` for each word, and that compares with up to 7,300 words, one after another. `SequenceEqual` is the comparing of two strings.",
        "`TopTen`, with its `+=`, is 1.8%. The loop goes round ten times. The books are right about long loops, and this one is short."
      ] },
      { h: "Then: did the change help?" },
      cs("one line for four: a set finds a word without looking at the rest (12.10)", "public static List<string> Different(string[] words) => [.. new HashSet<string>(words)];"),
      txt("a benchmark of the whole report, before and after; some columns left out", "| Method | Mean      | Error     | StdDev    | Ratio | Allocated |\n|------- |----------:|----------:|----------:|------:|----------:|\n| Before | 89.814 ms | 0.8876 ms | 0.8302 ms |  1.00 |   2.28 MB |\n| After  |  2.558 ms | 0.0165 ms | 0.0138 ms |  0.03 |   2.62 MB |"),
      "Thirty-five times as fast, for a little more memory. And the change is one line.",
      page("Rules"),
      { h: "A benchmark, part by part" },
      cs("Bench/Joining.cs: the += question, asked properly", C`using System.Text;
using BenchmarkDotNet.Attributes;

[MemoryDiagnoser]
public class Joining
{
    [Params(10, 100, 1000)] public int Lines;
    private string[] _lines = [];

    [GlobalSetup]
    public void Prepare() => _lines = [.. Enumerable.Range(1, Lines).Select(n => $"line {n}")];     // not measured

    [Benchmark(Baseline = true)]
    public string Plus()
    {
        string all = "";
        foreach (string line in _lines) all += line + "\n";
        return all;
    }

    [Benchmark]
    public string Builder()
    {
        var all = new StringBuilder();
        foreach (string line in _lines) all.Append(line).Append('\n');
        return all.ToString();
    }

    [Benchmark]
    public string Join() => string.Join('\n', _lines);
}`),
      txt("what it prints; three columns left out", "BenchmarkDotNet v0.15.8, macOS 27.0.1 [Darwin 27.0.0]\nApple M4, 1 CPU, 10 logical and 10 physical cores\n.NET SDK 10.0.302\n\n| Method  | Lines | Mean          | Error        | StdDev       | Ratio | Allocated |\n|-------- |------ |--------------:|-------------:|-------------:|------:|----------:|\n| Plus    | 10    |      71.64 ns |     0.304 ns |     0.238 ns |  1.00 |    1024 B |\n| Builder | 10    |      70.51 ns |     0.691 ns |     0.577 ns |  0.98 |     712 B |\n| Join    | 10    |      23.71 ns |     0.119 ns |     0.106 ns |  0.33 |     168 B |\n|         |       |               |              |              |       |           |\n| Plus    | 100   |   3,114.52 ns |    23.436 ns |    20.775 ns |  1.00 |   81664 B |\n| Builder | 100   |     351.14 ns |     0.527 ns |     0.440 ns |  0.11 |    4160 B |\n| Join    | 100   |     236.83 ns |     0.514 ns |     0.429 ns |  0.08 |    1608 B |\n|         |       |               |              |              |       |           |\n| Plus    | 1000  | 300,755.23 ns | 5,766.778 ns | 6,170.388 ns | 1.000 | 8827864 B |\n| Builder | 1000  |   3,847.83 ns |    80.471 ns |   225.650 ns | 0.013 |   50984 B |\n| Join    | 1000  |   2,367.65 ns |    46.982 ns |    46.143 ns | 0.008 |   17808 B |"),
      { table: { head: ["Column", "Says", "How to use it"], rows: [
        ["**Mean**", "the average time of one call", "1 ms = 1,000 μs = 1,000,000 ns"],
        ["**Error**", "how far the mean may be off: half of a 99.9% confidence interval", "read *mean ± error*; if two of those overlap, you have not shown a difference"],
        ["**StdDev**", "how much single runs were spread", "large beside the mean: a noisy machine, or work that varies"],
        ["**Ratio**", "the time as a share of the baseline's", "the column to quote: it travels better than nanoseconds"],
        ["**Allocated**", "bytes made on the heap by one call (D1.7)", "hardly changes from run to run, so trust it most"]
      ] } },
      { ul: [
        "Ten lines: `Plus` and `Builder` are the same for every practical purpose. *Always use a StringBuilder* is not a law.",
        "Now look **down** the table. Ten times the lines makes `Builder` 11 times slower, and `Plus` **97 times** slower. Each `+=` copies all the text so far, so it grows with the square (12.1).",
        "That is why `[Params]` matters. One size is one point; three sizes show the shape.",
        "`Join` leaves out the last line break, so it is not quite the same job. A fair race gives everybody the same work."
      ] },
      page("Variations"),
      { h: "Why not a Stopwatch?" },
      cs("the same report, six times, with a Stopwatch", C`using System.Diagnostics;

string text = WordReport.Sample(20_000);
for (int i = 0; i < 6; i++)
{
    var clock = Stopwatch.StartNew();
    WordReport.Make(text);
    Console.WriteLine($"{clock.Elapsed.TotalMilliseconds:F1} ms");
}`),
      txt("one run in Release", "101.4 ms\n101.2 ms\n100.7 ms\n87.8 ms\n87.8 ms\n89.6 ms"),
      { ul: [
        "Which one is *the* time? The first runs are slower: .NET compiles a method quickly at first, and again with more care once it is used a lot.",
        "BenchmarkDotNet starts a **new process**, warms up until that has settled, repeats short work until a clock can see it, takes away the cost of its own loop, and does the statistics.",
        "A Stopwatch is enough for *is it one second or one minute?* It is no judge between 88 and 85."
      ] },
      { h: "A quick look and a proper one" },
      { ul: [
        "`[ShortRunJob]` measures three times, not fifteen or more. The report came out as 91.94 ms with an **Error of 27.91**. Good enough to find your way; useless to compare 90 with 80.",
        "The nine benchmarks of `Joining` took four and a half minutes. Name the ones you want: `--filter '*Joining.Plus*'`."
      ] },
      { h: "The profiler in Rider" },
      { ol: [
        "Choose the run configuration, then **Run | Switch Profiling Configuration**: *Sampling* to begin with.",
        "**Run | Profile … with Sampling**. The **dotTrace Profiler** window opens.",
        "Do the slow thing in your program, then press **Get Snapshot**.",
        "Open the snapshot. **Top Methods** (also called *Hotspots*) is the best place to start; **Call Tree** shows who called them. *Jump to Source* takes you to the code."
      ] },
      "This needs a licence that has dotTrace in it (dotUltimate or the All Products Pack), so your Rider may not have it. The profiler in BenchmarkDotNet above costs nothing and answers the same question.",
      page("Under the hood"),
      { h: "What a cure can win" },
      { ul: [
        "If a part takes a share *p* of the time, and you make it cost **nothing**, the whole becomes 1 ÷ (1 − p) times as fast. This is **Amdahl's law**. It holds for work split over cores too (D2.9).",
        "`TopTen`, 1.8%: at the very best **1.02 times**. `Different`, 97.8%: at the very best about **45 times**. We got 35.",
        "Work it out **before** you start. A clever change to two per cent is a hobby."
      ] },
      { fig: { w: 560, h: 120, items: [
        { line: [[20, 30], [529, 30]], c: "danger", w: 10 }, { line: [[531, 30], [540, 30]], c: "accent2", w: 10 },
        { text: [250, 54], t: "Different: 97.8%", c: "danger" }, { text: [480, 54], t: "TopTen: 1.8%", c: "accent2" },
        { line: [[20, 90], [35, 90]], c: "good", w: 10 }, { text: [130, 94], t: "after: 2.6 ms of 89.8", c: "good" }
      ], cap: "The whole report as one bar, before and after. The small end is where everybody wanted to start." } },
      { ul: [
        "The compiler may **join** a small method into the one that calls it. So `Contains` hardly shows in the profile: most of it is counted as *self* time of `Different`. When a method has more self time than its lines explain, look at what it calls."
      ] },
      page("Pitfalls"),
      { h: "A Debug build" },
      txt("dotnet run, without -c Release", "// Validating benchmarks:\n//    * Assembly Bench which defines benchmarks is non-optimized\nBenchmark was built without optimization enabled (most probably a DEBUG configuration). Please, build it in RELEASE."),
      "In Debug the compiler keeps your code easy to step through and does not make it fast. BenchmarkDotNet refuses. A Stopwatch does not: it just gives you the wrong answer.",
      { h: "Work that nobody uses" },
      cs("the same four square roots, twice", C`[Benchmark] public void RootsLost() => Math.Sqrt(Math.Sqrt(Math.Sqrt(Math.Sqrt(_x))));
[Benchmark] public double RootsKept() => Math.Sqrt(Math.Sqrt(Math.Sqrt(Math.Sqrt(_x))));`),
      txt("one of them was hardly done at all", "| Method    | Mean      | Error     | StdDev    |\n|---------- |----------:|----------:|----------:|\n| RootsLost | 0.1165 ns | 0.0272 ns | 0.0544 ns |\n| RootsKept | 1.0122 ns | 0.0493 ns | 0.1272 ns |"),
      "The first throws its result away, so the compiler may leave the work out. **Return the result** from every benchmark. A time close to 0 ns is a warning, never good news.",
      { h: "The first run spoils the second" },
      cs("Prepare fills _numbers with 10,000 mixed numbers, once", C`[Benchmark] public void SortTheSame() => Array.Sort(_numbers);
[Benchmark] public int[] SortACopy() { int[] copy = [.. _numbers]; Array.Sort(copy); return copy; }`),
      txt("does copying make sorting four times slower?", "| Method      | Mean          | Error        | StdDev        |\n|------------ |--------------:|-------------:|--------------:|\n| SortTheSame |  43,046.28 ns |    846.65 ns |   1,318.13 ns |\n| SortACopy   | 175,903.05 ns |  6,032.49 ns |  17,786.93 ns |"),
      "No. After its very first call, `SortTheSame` sorts numbers that are **already sorted**. If a benchmark changes its data, give it a fresh copy each time.",
      { h: "The set-up inside the measurement" },
      "Read a file, or build the list, in `[GlobalSetup]`. Otherwise you measure the disk, and both methods look alike.",
      { h: "Quick, and wrong" },
      "Nothing in the table says that the answers are right. Keep the tests, run them on the new version, and compare it with the old one on made-up data (D5.2).",
      page("Choosing"),
      { table: { head: ["You ask", "Use", "Not"], rows: [
        ["what is slow in this program?", "a profiler, with real data", "a benchmark of what you suspect"],
        ["is A faster than B?", "BenchmarkDotNet", "a Stopwatch in Debug"],
        ["how does it grow?", "`[Params]` with three sizes, or count the steps (D3.1)", "one size"],
        ["does it make rubbish for the collector?", "`[MemoryDiagnoser]`", "a guess"],
        ["is this page of the site slow for users?", "times in the log (D4.12), and the queries (T1.17)", "nanoseconds on your own machine"],
        ["is it quick enough already?", "then stop", "any of these"]
      ] } },
      page("Connections"),
      { ul: [
        "**Back:** 12.1 Big O; 12.10 hash tables; D1.7 the heap and the collector; D2.9 splitting work, and what it costs; T1.17 slow queries, where the time is often the number of round trips; D5.9 halving.",
        "**Next:** this ends Module D5. D6 is Git with other people.",
        "**The project:** *Test the Lending Library's API* asks for a BenchmarkDotNet project with a result you can explain."
      ] },
      page("Good practice"),
      { ul: [
        "Write down the goal first: *under 100 ms for 20,000 words*. When you reach it, stop.",
        "Change one thing, measure, keep it or put it back.",
        "Quote a figure with its machine, its .NET version and its Error. A bare *35 times faster* is an advertisement.",
        "Close other programs, plug the laptop in, and do not run benchmarks as tests: a build server is noisy, and the red would mean nothing (D5.8).",
        "The clear version stays, unless a measurement says that it matters here."
      ] },
      page("Practise"),
      { ul: [
        "**Build Bench** and run `Joining`. Which method wins at 10 lines on your machine? Is *mean ± error* apart from the next one?",
        "**Guess first:** in `Different`, how much slower is 40,000 words than 20,000, with the list and with the set? Write it down, add `[Params]`, and compare.",
        "**Your own:** take the slowest thing in one of your projects. Profile it, work out the most a cure can win, and only then decide."
      ] },
      page("Quick reference"),
      cs("a benchmark class", C`[MemoryDiagnoser]                                   // bytes made by each call
// [ShortRunJob]                                    // a quick look: large Error
// [EventPipeProfiler(EventPipeProfile.CpuSampling)]   // where does the time go?
public class Joining
{
    [Params(10, 100, 1000)] public int Lines;       // one row for each
    [GlobalSetup] public void Prepare() { }         // not measured
    [Benchmark(Baseline = true)] public string Plus() => "";      // Ratio 1.00
    [Benchmark] public string Builder() => "";      // return the result
}
// dotnet run -c Release -- --filter '*Joining*'`),
      { ul: [
        "Profile, work out what can be won, change one thing, benchmark, test.",
        "Read *mean ± error*, then the ratio, then down the sizes.",
        "Most that a part can win: 1 ÷ (1 − its share)."
      ] },
      { table: { head: ["You see", "Means"], rows: [
        ["Benchmark was built without optimization enabled", "add `-c Release`"],
        ["a mean close to 0 ns, or *ZeroMeasurement*", "the work was left out: return the result"],
        ["an Error as large as the difference", "nothing was shown: measure longer, on a quiet machine"],
        ["a sort, or a remove, that is strangely quick", "the data was changed by the first call"]
      ] } }
    ],
    flashcards: [
      ["Profiler or benchmark: which comes first, and why?", "The profiler: it says where the time goes. A benchmark then says whether your change helped."],
      ["What is the difference between total time and self time in a profile?", "Total counts the method and everything it calls. Self counts only its own lines."],
      ["In a BenchmarkDotNet table, what does Error tell you?", "How far the mean may be off: half of a 99.9% confidence interval. Overlapping ranges show no clear difference."],
      ["Why must a benchmark return its result?", "If nobody uses the result, the compiler may leave the work out, and you measure nothing."],
      ["What does [Params(10, 100, 1000)] show that one size cannot?", "How the time grows. Ten times the data and a hundred times the time points to n squared."],
      ["A part takes 2% of the time. What is the most you can win by mending it?", "About 1.02 times as fast: 1 divided by 0.98, even if the part becomes free."],
      ["Why does BenchmarkDotNet refuse a Debug build?", "Debug code is not optimised, so its times say little about the program you ship."],
      ["What belongs in [GlobalSetup]?", "Making or loading the data. It runs before the measuring and is not counted."],
      ["Why is a first Stopwatch reading often too slow?", "Methods are compiled when first used, and again with more care once they are used a lot."]
    ],
    quiz: [
      { q: "Two rows say 250 ns with Error 40, and 230 ns with Error 35. What have you shown?", opts: ["the second is 8% faster", "nothing clear, as the ranges overlap", "the first makes more rubbish", "the machine is broken"], ans: 1, why: "The means may be off by more than the 20 ns between them, so measure longer." },
      { q: "From 100 items to 1,000, method A goes from 3 μs to 300 μs and B from 9 μs to 90 μs. For large data…", opts: ["A, as it is quicker at 100", "either, as both are slower", "neither can be judged from two sizes", "B, as it grows in step with the data"], ans: 3, why: "A grows with the square, a hundred times for ten; B grows ten times for ten." },
      { q: "A profile: `Load` 5% total, `Match` 90% total and 88% self, `Print` 4% total. Where do you look?", opts: ["at the lines of `Match` itself", "at what `Match` calls", "at `Load`, as it comes first", "at `Print`, as output is slow"], ans: 0, why: "Nearly all the time is self time of Match, so it is in its own lines or in small methods joined into it." },
      { q: "A benchmark sorts the same array field on every call and looks four times as quick as one that sorts a copy. Why?", opts: ["copying takes most of the time", "the copy is on another heap", "the array is sorted after one call", "the baseline is always quicker"], ans: 2, why: "The benchmark changed its own data, so all later calls measured an easier job." },
      { q: "A step takes 10% of a program's time. Someone makes that step 100 times faster. The program is now…", opts: ["100 times faster", "about 1.1 times faster", "10 times faster", "about 2 times faster"], ans: 1, why: "The other 90% is untouched, so the whole can never be more than 1 divided by 0.9 times as fast." }
    ]
  });

  K.add({ cards: {
    "d5b-benchmark": { title: "Write a benchmark", lesson: "D5.10", concepts: ["benchmarks"], kind: "command",
      vary: function (r) {
        var m = pick(r, ["Joining", "Sorting", "Parsing"]), a = pick(r, [[10, 100], [100, 1000], [50, 5000]]);
        var q = pick(r, [
          ["Run only the benchmarks of the class " + m + ", from the Bench folder. Type the whole dotnet command.", "dotnet run -c Release -- --filter '*" + m + "*'", ["^dotnet run (-c|--configuration) Release -- (--filter|-f) ['\"]?\\*" + m + "\\*['\"]?$"]],
          ["Write the attribute that runs a benchmark class with the sizes " + a[0] + " and " + a[1] + ".", "[Params(" + a[0] + ", " + a[1] + ")]", ["^\\[Params\\(" + a[0] + ", ?" + a[1] + "\\)\\]$"]],
          ["Write the attribute for the method that the others are compared with.", "[Benchmark(Baseline = true)]", ["^\\[Benchmark\\(Baseline ?= ?true\\)\\]$"]],
          ["Which attribute on the class adds the Allocated column?", "[MemoryDiagnoser]", ["^\\[?MemoryDiagnoser(\\(\\))?\\]?$"]],
          ["Which attribute marks the method that makes the data and is not measured?", "[GlobalSetup]", ["^\\[?GlobalSetup\\]?$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(m).join("one").replace(/\d+/g, "n")), params: [m, a[0]], answer: q[1], accept: q[2], hint: "-c Release -- --filter '*Name*' · Params · Baseline = true · MemoryDiagnoser · GlobalSetup." };
      } },
    "d5b-profile": { title: "Read the numbers", lesson: "D5.10", concepts: ["profiling", "benchmarks"], kind: "command",
      vary: function (r) {
        var s = pick(r, [[50, "2"], [75, "4"], [80, "5"], [90, "10"]]), p = s[0], w = s[1], t = 20 + 10 * r(6), self = 5 + r(10);
        var q = pick(r, [
          ["A part takes " + p + "% of the time. If it cost nothing at all, how many times as fast would the program be?", w, ["^(about )?" + w + "( ?times)?( as fast)?$"]],
          ["A method has " + t + "% total and " + self + "% self time. How many per cent are spent in what it calls?", String(t - self), ["^" + (t - self) + " ?(%|per ?cent)?$"]],
          ["Which column says how far the mean may be off?", "Error", ["^Error$"]],
          ["Before you change anything: which tool says where the time goes, a benchmark or a profiler?", "a profiler", ["^(a |the )?profiler$"]],
          ["Which build configuration must you measure?", "Release", ["^(-c )?Release$"]]
        ]);
        return { prompt: q[0], label: short(q[0].replace(/\d+/g, "n").replace(", a benchmark or a profiler", "")), params: [p, t], answer: q[1], accept: q[2], ci: true, hint: "1 ÷ (1 − share) · total less self · half of a confidence interval · where, before how much · not the one you debug." };
      } }
  } });

  /* ---------------- the part's project, built in Rider ----------------
     The bugs the validator plants, one at a time, in a throw-away copy. Each
     is one line, compiles, and breaks a sentence of the project's README.   */
  var API_BUGS = [
    { id: "given-back-still-listed", find: ".Where(l => l.Member == member && l.Returned == null)", replace: ".Where(l => l.Member == member)" },
    { id: "last-due-first", find: ".OrderBy(l => l.Due).ThenBy(l => l.Id)", replace: ".OrderByDescending(l => l.Due).ThenBy(l => l.Id)" },
    { id: "a-sixth-loan", find: "if (now >= MostLoans)", replace: "if (now > MostLoans)" },
    { id: "wrong-address", find: "Results.Created($\"/loans/{loan.Id}\"", replace: "Results.Created($\"/loan/{loan.Id}\"" },
    { id: "renewal-not-saved", find: "await db.SaveChangesAsync(stop);                      // the new date", replace: "" },
    { id: "refusal-is-a-500", find: "statusCode: StatusCodes.Status409Conflict", replace: "statusCode: StatusCodes.Status500InternalServerError" },
    { id: "bad-night-file-is-a-500", find: "catch (FormatException e)", replace: "catch (ArithmeticException e)" },
    { id: "the-real-clock", find: "DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime)", replace: "DateOnly.FromDateTime(DateTime.UtcNow)" }
  ];
  var REMINDER_BUGS = [
    { id: "due-today-is-late", find: "l.Due < today", replace: "l.Due <= today" },
    { id: "given-back-is-late", find: "l.Returned is null && ", replace: "" },
    { id: "last-due-first", find: "late.OrderBy(l => l.Due)", replace: "late.OrderByDescending(l => l.Due)" },
    { id: "counts-titles", find: "sent++;", replace: "sent += late.Count();" },
    { id: "one-failure-stops-all", find: "catch (IOException)", replace: "catch (TimeoutException)" }
  ];
  var NIGHT_BUGS = [
    { id: "hill-road", find: "text.Replace(\"\\\\\", \"\\\\\\\\\").", replace: "text." },
    { id: "harbour", find: ".Replace(\";\", \"\\\\;\")", replace: "" },
    { id: "mill-lane", find: "fields.Add(field.ToString());", replace: "fields.Add(field.ToString().Trim());" },
    { id: "station", find: "text.Split('\\n')", replace: "text.Split('\\n', StringSplitOptions.RemoveEmptyEntries)" },
    { id: "old-town", find: "loan.Due.ToString(\"yyyy-MM-dd\", CultureInfo.InvariantCulture)", replace: "loan.Due.ToString(\"yyyy-MM-dd\")" }
  ];
  /* nothing in a test may sleep, wait a guessed time or read the real clock */
  var NO_LUCK = ["Thread\\.Sleep", "Task\\.Delay", "DateTime(Offset)?\\.(Now|UtcNow|Today)", "TimeProvider\\.System"];
  K.project("rp-d5b-library-api", {
    unit: "D5B", title: "Test the Lending Library's API", folder: "library-api", solution: "LibraryApi.sln",
    scaffoldVersion: 1, minValidator: "1.1.0", sdk: ".NET 10 SDK",
    summary: "The Lending Library has a web API that works and has no tests. Write them: the whole app in a test, a substitute, a property, a mutation score and a benchmark. Then see which planted bugs they catch. Built in Rider.",
    brief: [
      "`src/Library` holds the rules and `src/Library.Api` the API. Both work, and `README.md` says exactly what they promise. **You write the tests**: of the rules in `tests/Library.Tests`, of the whole app in `tests/Library.ApiTests`, and a benchmark in `bench/Library.Bench`.",
      { ul: [
        "For milestones 1 to 3 the validator plants **18 bugs**, one at a time, in a throw-away copy, and runs your tests on each. It names the ones you missed. This takes a few minutes.",
        "Leave `src` as it is, except `Popular.cs` in milestone 5. A bug can only be planted in a line that is still there.",
        "Stryker.NET and BenchmarkDotNet run on your computer. You copy their two reports into `reports/`, and the validator reads them there.",
        "`Directory.Build.props`, `.config/dotnet-tools.json`, `tests/Library.Tests/stryker-config.json`, `tests/Library.Acceptance/` and `.kurenai/validate.cs` are **protected**."
      ] }
    ],
    milestones: [
      { id: "m1", title: "The whole app in a test", lessons: ["D5.6", "D5.7"], about: "Start the real app in at least six tests, each with its own SQLite database and a clock you set. They catch seven of eight bugs planted in LoanEndpoints.cs.",
        checks: [
          { type: "owntests", prefix: "Library.ApiTests.", min: 6 },
          { type: "source", path: "tests/Library.ApiTests", contains: ["WebApplicationFactory<Program>", "TimeProvider", "ConnectionStrings(:|__)Library|UseSqlite"], forbids: ["UseInMemoryDatabase"] },
          { type: "mutants", file: "src/Library.Api/LoanEndpoints.cs", tests: "tests/Library.ApiTests/Library.ApiTests.csproj", min: 7, mutants: API_BUGS }
        ] },
      { id: "m2", title: "One substitute", lessons: ["D5.5"], about: "Test Reminders with a substitute for INotifier: who was sent what, and who was sent nothing. Four of five planted bugs.",
        checks: [
          { type: "source", path: "tests/Library.Tests", contains: ["Substitute\\.For<INotifier>", "\\.Received(WithAnyArgs)?\\(", "\\.(DidNotReceive(WithAnyArgs)?\\(|Received(WithAnyArgs)?\\(0\\)|ReceivedCalls\\()"] },
          { type: "mutants", file: "src/Library/Reminders.cs", tests: "tests/Library.Tests/Library.Tests.csproj", min: 4, mutants: REMINDER_BUGS }
        ] },
      { id: "m3", title: "A rule for every night file", lessons: ["D5.2", "D5.9"], about: "Five messages about old versions, and no code. Work out what was wrong, and catch four of the five with a CsCheck property and an example or two.",
        checks: [
          { type: "source", path: "tests/Library.Tests", contains: ["\\.Sample\\("] },
          { type: "mutants", file: "src/Library/NightFile.cs", tests: "tests/Library.Tests/Library.Tests.csproj", min: 4, mutants: NIGHT_BUGS }
        ] },
      { id: "m4", title: "The mutation score", lessons: ["D5.4"], about: "Run Stryker.NET on src/Library, read the survivors and write the missing tests, at least eight in all, until reports/mutation.md says 80% or more.",
        checks: [
          { type: "source", path: "reports/mutation.md", contains: ["final mutation score is (100|[89]\\d)([.,]\\d+)? ?%", "LateFees\\.cs", "Loan\\.cs", "NightFile\\.cs", "Popular\\.cs", "Reminders\\.cs"] },
          { type: "owntests", prefix: "Library.Tests.", min: 8 }
        ] },
      { id: "m5", title: "Measure, then mend", lessons: ["D5.10"], about: "Benchmark Popular.Top as it was against a quicker one, at two sizes or more, with the memory column. The answers stay the same.",
        checks: [
          { type: "source", path: "bench/Library.Bench", contains: ["Baseline\\s*=\\s*true", "MemoryDiagnoser", "\\[Params(\\([^)]*,|Source\\()"] },
          { type: "source", path: "reports/benchmark.md", contains: ["BenchmarkDotNet v", "\\| *Method", "\\| *Ratio", "\\| *Allocated"] },
          { type: "tests", class: "Milestone5" }
        ] },
      { id: "m6", title: "Steady, clean and committed", lessons: ["D5.8"], about: "No test sleeps, waits a guessed time or asks the real clock; no warnings; the reports and your work committed with Git.",
        checks: [
          { type: "source", path: "tests/Library.Tests", forbids: NO_LUCK },
          { type: "source", path: "tests/Library.ApiTests", forbids: NO_LUCK },
          { type: "owntests", prefix: "Library.ApiTests.", min: 6 },
          { type: "source", path: "reports/mutation.md", contains: ["final mutation score"] },
          { type: "source", path: "reports/benchmark.md", contains: ["BenchmarkDotNet v"] },
          { type: "warnings", max: 0 }, { type: "git" }
        ] }
    ],
    protected: ["Directory.Build.props", ".config/dotnet-tools.json", "tests/Library.Tests/stryker-config.json", "tests/Library.Acceptance/Library.Acceptance.csproj", "tests/Library.Acceptance/Milestone5.cs", ".kurenai/validate.cs"],
    reward: { xp: 150, gold: 40, hp: 8 }
  });

})();
