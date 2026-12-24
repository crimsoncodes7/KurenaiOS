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

})();
