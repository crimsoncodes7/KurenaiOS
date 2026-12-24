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
   output and message is pasted from that run.                              */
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
      sh("a class library and its tests", "dotnet new classlib -o Courts\ndotnet new xunit -o Courts.Tests\ndotnet add Courts.Tests reference Courts\ndotnet add Courts.Tests package NSubstitute --version 6.2.0\ndotnet add Courts.Tests package NSubstitute.Analyzers.CSharp --version 1.0.17"),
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
        "With several values, each call takes the next one, and the last one repeats. That is how to test a retry: fail, fail, work.",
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
        "Here is an API with tests for its store, its rules and its handlers. All green. Then it is started, and it does not start."
      ] },
      txt("one line was missing in Program.cs: AddSingleton<BookingStore>()", "System.InvalidOperationException : Body was inferred but the method does not allow inferred body parameters.\nBelow is the list of parameters that we found:\n\nParameter           | Source\n---------------------------------------------------------------------------------\nstore               | Body (Inferred)\n\nDid you mean to register the \"Body (Inferred)\" parameter(s) as a Service or apply the [FromServices] or [FromBody] attribute?"),
      { ul: [
        "It compiled. No class was wrong. The fault was in the **wiring**: routes, registrations, settings, the order of the middleware, the names in the JSON.",
        "T1.28 started the whole app in memory with **`WebApplicationFactory`** and gave each test its own database. That finds this bug at the first request.",
        "This lesson asks the next question. The app talks to a weather service, reads the clock and asks who is signed in. How do you run **all of it except one part**?"
      ] },
      page("Core idea"),
      sh("an API and its tests", "dotnet new web -o Courts.Api\ndotnet new xunit -o Courts.ApiTests\ndotnet add Courts.ApiTests reference Courts.Api\ndotnet add Courts.ApiTests package Microsoft.AspNetCore.Mvc.Testing --version 10.0.16\ndotnet add Courts.ApiTests package Microsoft.Extensions.TimeProvider.Testing --version 10.11.1\ndotnet add Courts.ApiTests package NSubstitute --version 6.2.0"),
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
        "`ConfigureHttpClientDefaults` touches **every** client the app makes. So this is also a promise: no test here can reach the real internet.",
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
      "The TestServer hands an exception nobody caught straight back to your test, with its stack trace. A real server would answer 500. Once the app has an exception handler (`app.UseExceptionHandler(…)`), the test sees its answer too.",
      { h: "A status you never wrote" },
      txt("GET /me with the cookie scheme, and nobody signed in", "Assert.Equal() Failure: Values differ\nExpected: OK\nActual:   NotFound"),
      "The app answered *go to the sign-in page*, and the client **followed the redirect** to a page this API does not have. To see the first answer: `app.CreateClient(new() { AllowAutoRedirect = false })`.",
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
      ["What does a test see when an endpoint throws and nothing catches it?", "The exception itself, out of the client's call. A real server would answer 500."],
      ["How do you test an endpoint that needs a signed-in user?", "Add a test authentication scheme and make it the default. Keep the authorisation rules on, and test the refusal too."],
      ["A test expects 401 and gets 404. What may have happened?", "The client followed a redirect to a sign-in page that is not there. Turn AllowAutoRedirect off to see the first answer."],
      ["What does IClassFixture<CourtsApp> share between tests?", "One running app, with its singletons and its data. Good for tests that only read."]
    ],
    quiz: [
      { q: "An API forgets to register `BookingStore`. Which check finds it first?", opts: ["the compiler, as a missing-service error", "a unit test of the `BookingStore` class", "any request through `WebApplicationFactory`", "a coverage report on the endpoints"], ans: 2, why: "The wiring is only tried when the app starts, and the factory starts it." },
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
          ["Which method on services changes every HttpClient the app makes?", "ConfigureHttpClientDefaults", ["^(services\\.)?ConfigureHttpClientDefaults(\\(.*\\))?;?$"]],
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
          ["GET " + path + " throws, and nothing catches it. Through the in-memory server, does the test get a 500 or the exception?", "the exception", ["^(it gets )?(the |an )?exception$"]],
          ["Which environment does the factory use when you name none (one word)?", "Development", ["^Development$"]]
        ]);
        return { prompt: q[0], label: short(q[0].split(a).join("a factory").split(path).join("a page").replace("or the exception", "or something else")), params: [a, path], answer: q[1], accept: q[2], ci: true, hint: "WebApplicationFactory<Program> · CreateClient · AllowAutoRedirect · what comes back is not a status · the one that reads your user secrets." };
      } }
  } });

})();
