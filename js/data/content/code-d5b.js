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
      sh("the packages", "dotnet new classlib -o Club\ndotnet new xunit -o Club.Tests\ndotnet add Club.Tests reference Club\ndotnet add Club package Microsoft.EntityFrameworkCore.Sqlite --version 10.0.16"),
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
        "**Build Club and its tests.** Change `TestDb` to the InMemory provider, and count which tests go red. Then put it back.",
        "**Find a hole:** `BookAsync` answers *false* for a taken court and also for a member who does not exist. Write the test that shows the difference to a user, then look at `InnerException` to tell them apart.",
        "**Migrations:** add one with `dotnet ef migrations add First`, write the migration test, add a property, and watch it go red."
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
      sh("the app and its tests (the templates are from T2.1)", "dotnet new avalonia.app -o Finder\nfor p in Avalonia Avalonia.Desktop Avalonia.Themes.Fluent Avalonia.Fonts.Inter; do dotnet add Finder package $p --version 12.2.2; done\ndotnet add Finder package CommunityToolkit.Mvvm --version 8.4.2\ndotnet new xunit -o Finder.Tests\ndotnet add Finder.Tests reference Finder\ndotnet remove Finder.Tests package xunit\ndotnet add Finder.Tests package xunit.v3 --version 3.2.2\ndotnet add Finder.Tests package Avalonia.Headless.XUnit --version 12.2.2"),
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
        { line: [[360, 22], [360, 128]], c: "good", w: 1.5 }, { line: [[520, 22], [520, 128]], c: "bad", w: 1.5 },
        { text: [360, 146], t: "right", c: "good" }, { text: [515, 146], t: "wrong again", c: "bad" }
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
        ["that the installed program starts", "one end-to-end check (T2.22)", "headless has no screen, no menus and no files of the system"]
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
        var n = pick(r, [30, 50, 80]), f = pick(r, ["bookings.json", "test.db", "log.txt"]);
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

})();
