/* Kurenai OS — data/content/code-t3a.js
   Code · T3 · Part A · Talking to a model, T3.1–T3.3 (docs/code-plan.md §3.3), in the app
   on the FULL runtime (where: "sandbox", invariant 105), nullable on.

   Ask a model from C# (T3.1, Track T3's taster), Streaming, limits and cost
   (T3.2), Answers your program can read (T3.3).

   THE SMALL LIBRARY, for the writers of T3B–T3D to copy. The sandbox has no
   packages and no network, so every program ends with a few types that carry
   the SAME NAMES as Microsoft.Extensions.AI 11.1.0, and a scripted stand-in
   model. `lib({...})` below builds that ending; the parts are switched on as
   the lessons need them:

     lib({})                         T3.1
     lib({ finish: 1 })              T3.3: + FinishReason, MaxOutputTokens
     lib({ finish: 1, stream: 1 })   T3.2: + streaming, PieceMs, DropAfter

   What a program may use (all of it exists, with the same meaning, in the
   real package, except ScriptedClient):

     interface IChatClient
       Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages,
           ChatOptions? options = null, CancellationToken cancellationToken = default);
       IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(…the same…);   // stream
     client.GetResponseAsync("text")            one user message (an extension)
     history.AddMessages(response)              the answer joins the list (an extension)
     updates.ToChatResponse()                   the pieces as one response (stream)
     ChatRole.System / User / Assistant         .Value, prints as system, user, assistant
     new ChatMessage(role, text)                .Role, .Text
     ChatOptions                                .ModelId, .Temperature, .MaxOutputTokens (finish)
     ChatResponse                               .Text, .Messages, .Usage?, .FinishReason? (finish)
     UsageDetails                               .InputTokenCount, .OutputTokenCount, .TotalTokenCount (long?)
     ChatFinishReason.Stop / Length             prints as stop, length
     ChatResponseUpdate                         .Role, .Text, .FinishReason

     new ScriptedClient("first reply", "second reply")     plays a script; one call too many throws
     new ScriptedClient(messages => "a reply")             answers by a rule from what it was sent
       .Calls               the messages of every call, for a test to look at
       { PieceMs = 200 }    a wait before each piece of a stream
       { DropAfter = 3 }    the connection breaks after 3 pieces (IOException)
     It counts ONE WORD AS ONE TOKEN, and the lessons say so.

   Left out, and said once in T3.1: GetService and Dispose on the interface,
   and Contents (a message's parts; T3C's tools need them). Smaller
   differences from the real 11.1.0, none of which a program here meets: it
   compares roles and finish reasons without case; Text puts a line break
   between two messages of one response; ToChatResponse adds up every
   UsageContent and gives no message at all for no pieces; its parameters are
   named content and chatMessage where these say text. A task's rules
   test `mine(source)`, the source without the small library. Every
   program here (two variations of each card) was also run on the real package: the small library taken
   off, a real ScriptedClient put on, and a wrapper (class X(IChatClient
   inner, …) : IChatClient) made a DelegatingChatClient. Same output.       */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function run(id, cap, src, o) {
    o = typeof o === "string" ? { stdin: o } : (o || {});
    var r = { id: id, cap: cap, src: src, stdin: o.stdin || "" };
    if (o.fails) r.fails = true;
    return { run: r };
  }
  function sh(cap, src) { return { code: { lang: "shell", src: src, cap: cap } }; }
  function cs(cap, src) { return { code: { lang: "csharp", src: src, cap: cap } }; }
  function txt(cap, src) { return { code: { lang: "text", src: src, cap: cap } }; }
  function call(t, h, body) { return { callout: { t: t, h: h, body: body } }; }
  function page(t) { return { page: t }; }
  function lesson(ref, o) { K.lesson(ref, o); }
  function pick(r, list) { return list[r(list.length)]; }
  function mine(s) { return String(s).replace(/\/\/ -{4} a small library:[\s\S]*?\/\/ -{4} end of the small library -{4}/, ""); }
  function uses(re, msg, id) { return { id: id || "uses", test: function (s) { return re.test(mine(s)); }, msg: msg }; }
  function noUse(re, msg, id) { return { id: id || "avoid", test: function (s) { return !re.test(mine(s)); }, msg: msg }; }

  function lib(o) {
    var f = o.finish, s = o.stream;
    return C`

// ---- a small library: the same names as Microsoft.Extensions.AI ----
interface IChatClient
{
    Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default);` + (s ? C`
    IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default);` : "") + C`
}

readonly record struct ChatRole(string Value)
{
    public static ChatRole System => new("system");
    public static ChatRole User => new("user");
    public static ChatRole Assistant => new("assistant");
    public override string ToString() => Value;
}
` + (f ? C`
readonly record struct ChatFinishReason(string Value)
{
    public static ChatFinishReason Stop => new("stop");
    public static ChatFinishReason Length => new("length");
    public override string ToString() => Value;
}
` : "") + C`
class ChatMessage(ChatRole role, string? text)
{
    public ChatRole Role { get; set; } = role;
    public string Text { get; } = text ?? "";
    public override string ToString() => Text;
}

class ChatOptions
{
    public string? ModelId { get; set; }
    public float? Temperature { get; set; }` + (f ? C`
    public int? MaxOutputTokens { get; set; }` : "") + C`
}

class UsageDetails
{
    public long? InputTokenCount { get; set; }
    public long? OutputTokenCount { get; set; }
    public long? TotalTokenCount { get; set; }
}

class ChatResponse(ChatMessage message)
{
    public IList<ChatMessage> Messages { get; } = [message];
    public UsageDetails? Usage { get; set; }` + (f ? C`
    public ChatFinishReason? FinishReason { get; set; }` : "") + C`
    public string Text => string.Concat(Messages.Select(m => m.Text));
    public override string ToString() => Text;
}
` + (s ? C`
class ChatResponseUpdate(ChatRole? role, string? text)
{
    public ChatRole? Role { get; } = role;
    public string Text { get; } = text ?? "";
    public ChatFinishReason? FinishReason { get; set; }
    internal UsageDetails? Counted { get; set; }   // the real one carries this in its Contents
    public override string ToString() => Text;
}
` : "") + C`
static class ChatExtensions
{
    public static Task<ChatResponse> GetResponseAsync(this IChatClient client, string text, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => client.GetResponseAsync([new ChatMessage(ChatRole.User, text)], options, cancellationToken);` + (s ? C`

    public static IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(this IChatClient client, string text, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => client.GetStreamingResponseAsync([new ChatMessage(ChatRole.User, text)], options, cancellationToken);

    public static ChatResponse ToChatResponse(this IEnumerable<ChatResponseUpdate> updates)
    {
        var all = updates.ToList();
        return new ChatResponse(new ChatMessage(ChatRole.Assistant, string.Concat(all.Select(u => u.Text))))
        {
            FinishReason = all.LastOrDefault()?.FinishReason,
            Usage = all.LastOrDefault()?.Counted
        };
    }` : "") + C`

    public static void AddMessages(this IList<ChatMessage> list, ChatResponse response)
    {
        foreach (ChatMessage message in response.Messages) list.Add(message);
    }
}

// a stand-in for a model: it plays a script, or follows one rule; a word counts as a token
class ScriptedClient(Func<IReadOnlyList<ChatMessage>, string> answer) : IChatClient
{
    public ScriptedClient(params string[] replies) : this(Play(new Queue<string>(replies))) { }
    static Func<IReadOnlyList<ChatMessage>, string> Play(Queue<string> script) => _ => script.Dequeue();

    public List<IReadOnlyList<ChatMessage>> Calls { get; } = [];` + (s ? C`
    public int PieceMs { get; init; }
    public int? DropAfter { get; init; }` : "") + C`

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        List<ChatMessage> sent = [.. messages];
        Calls.Add(sent);
        string reply = answer(sent);` + (f ? C`
        string[] words = reply.Split(' ');
        bool cut = options?.MaxOutputTokens < words.Length;
        if (cut) reply = string.Join(' ', words.Take(options!.MaxOutputTokens!.Value));` : "") + C`
        long tokensIn = sent.Sum(m => Count(m.Text)), tokensOut = Count(reply);
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, reply))
        {` + (f ? C`
            FinishReason = cut ? ChatFinishReason.Length : ChatFinishReason.Stop,` : "") + C`
            Usage = new UsageDetails { InputTokenCount = tokensIn, OutputTokenCount = tokensOut, TotalTokenCount = tokensIn + tokensOut }
        });
    }` + (s ? C`

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null,
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        ChatResponse whole = await GetResponseAsync(messages, options, cancellationToken);
        string[] words = whole.Text.Split(' ');
        for (int i = 0; i < words.Length; i++)
        {
            if (i == DropAfter) throw new IOException("The connection was lost.");
            if (PieceMs > 0) await Task.Delay(PieceMs, cancellationToken);
            cancellationToken.ThrowIfCancellationRequested();
            yield return new ChatResponseUpdate(ChatRole.Assistant, i == 0 ? words[i] : " " + words[i]);
        }
        yield return new ChatResponseUpdate(ChatRole.Assistant, "") { FinishReason = whole.FinishReason, Counted = whole.Usage };
    }` : "") + C`

    static int Count(string text) => text.Split([' ', '\n'], StringSplitOptions.RemoveEmptyEntries).Length;
}
// ---- end of the small library ----`;
  }
  var LIB = lib({});
  var LIB_STREAM = lib({ finish: 1, stream: 1 });
  var LIB_FINISH = lib({ finish: 1 });

  K.add({ concepts: {
    "ai-chat": { name: "Asking a model", lesson: "T3.1", about: "IChatClient, messages with roles, the whole conversation each time" },
    "ai-client-design": { name: "Code around a chat client", lesson: "T3.1", about: "features that take an IChatClient, stand-ins and wrappers" },
    "ai-key": { name: "The key and the model name", lesson: "T3.1", about: "settings from user secrets and the environment, never the code" }
  } });

  /* ================================================================
     T3.1 Ask a model from C#
     ================================================================ */
  lesson("T3.1", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A **language model** is a program that takes text and writes the text that should come next. PB3 builds a small one; you do not need it here.",
        "The large ones run on the computers of a company that sells their use, a **provider**. Your app sends text over HTTP (T1.19) and text comes back.",
        "Every provider has its own URLs, JSON and C# package. Code written for one would have to be written again for the next.",
        "**Microsoft.Extensions.AI** is a .NET library that puts one interface in front of them all: `IChatClient`. This lesson uses it, keeps the key safe, and tests code that talks to a model."
      ] },
      call("info", "The model here is a stand-in", [
        "The app has no network and no packages. So each program ends with **a small library**: a few types with the same names as the real ones. You can skip it when you read.",
        "`ScriptedClient` is in there too. It gives replies written beforehand, or follows one simple rule. It understands nothing, and its answers are not a real model's.",
        "The code above the small library is what you would write with the real package. The real interface also has `GetStreamingResponseAsync` (T3.2), `GetService` and `Dispose`. A real message can hold pictures and tool requests too, in `Contents`; `Text` is only its text."
      ]),
      page("Core idea"),
      run("ask", "a question goes in, a response comes out", C`IChatClient client = new ScriptedClient("A loop repeats a block of code.");

ChatResponse response = await client.GetResponseAsync("What is a loop?");
Console.WriteLine(response.Text);
Console.WriteLine($"{response.Usage?.InputTokenCount} tokens in, {response.Usage?.OutputTokenCount} tokens out");` + LIB),
      { ul: [
        "`GetResponseAsync` takes time, so it is awaited (11.5). `response.Text` is the answer.",
        "`response.Usage` says how much was read and written, in **tokens**: the pieces of text a model works in, often a word or part of one. Providers charge by them (T3.2). The stand-in counts one word as one token.",
        "`Usage` can be null, because not every service reports it. Hence the `?.`."
      ] },
      run("roles", "a request is a list of messages, each with a role", C`IChatClient client = new ScriptedClient("It runs the same block again and again.");

List<ChatMessage> messages =
[
    new ChatMessage(ChatRole.System, "Explain C# to a beginner, in one sentence."),
    new ChatMessage(ChatRole.User, "What is a loop?")
];
ChatResponse response = await client.GetResponseAsync(messages);
messages.AddMessages(response);

foreach (ChatMessage message in messages)
    Console.WriteLine($"{message.Role}: {message.Text}");` + LIB),
      { ul: [
        "The one-string call was a shortcut for a list with one user message.",
        "The **system** message holds your instructions. The **user** message holds what the person asked. The answer comes back as an **assistant** message.",
        "`AddMessages` puts the answer on the end of the list, ready for the next question."
      ] },
      page("Rules"),
      { table: { head: ["Role", "Who is speaking", "What goes in it"], rows: [
        ["`ChatRole.System`", "you, the programmer", "the job, the form of the answer, what to do when unsure"],
        ["`ChatRole.User`", "the person using the app", "their question, or the text to work on"],
        ["`ChatRole.Assistant`", "the model", "what it answered before"],
        ["`ChatRole.Tool`", "your code", "the result of a method the model asked for (T3.7)"]
      ] } },
      { ul: [
        "**The model remembers nothing between calls.** It knows only the messages in this call. A chat works because the whole list is sent again each time.",
        "Some services offer to keep the conversation for you, found by a `ConversationId`. The model still reads all of it on every call, and you may be charged for all of it.",
        "The order matters: instructions first, then the turns, oldest first.",
        "`ChatOptions` carries settings for one call: `ModelId` (which model), `Temperature` (how varied the wording may be), `MaxOutputTokens` (T3.2). A model may refuse or ignore one it does not support.",
        "The same question can get different words each time. Never compare an answer with an exact sentence.",
        "An answer can be fluent and wrong. Your program decides what to do with it."
      ] },
      run("memory", "it knows only what this call contains", C`IChatClient client = new ScriptedClient(messages =>
    messages.Any(m => m.Text.Contains("Emma")) ? "Your book is Emma." : "I do not know your book.");

var first = new ChatMessage(ChatRole.User, "My book is Emma.");
var second = new ChatMessage(ChatRole.User, "Which book is mine?");

Console.WriteLine(await client.GetResponseAsync([second]));
Console.WriteLine(await client.GetResponseAsync([first, second]));` + LIB),
      page("Variations"),
      { h: "A conversation" },
      run("chat", "one list, growing by two messages a turn", C`IChatClient client = new ScriptedClient(messages =>
    $"That was question {messages.Count(m => m.Role == ChatRole.User)}.");

List<ChatMessage> history = [new ChatMessage(ChatRole.System, "You help with C#.")];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    history.Add(new ChatMessage(ChatRole.User, line));
    int sent = history.Count;
    ChatResponse response = await client.GetResponseAsync(history);
    history.AddMessages(response);
    Console.WriteLine($"{line} -> {response.Text} ({sent} messages, {response.Usage?.InputTokenCount} tokens sent)");
}` + LIB, "What is a list?\nAnd an array?\nWhich is faster?"),
      { ul: [ "Each question is short, yet more is sent every time: the list holds everything so far. T3.2 looks at what that costs." ] },
      { h: "A feature is an ordinary class" },
      run("feature", "it takes an IChatClient, so a test can hand it a stand-in (10.5)", C`var model = new ScriptedClient("\"The fall of the Bastille.\"\n");
var titles = new TitleMaker(model);
string title = await titles.MakeAsync("14 July 1789: a crowd takes the Bastille.");

Check("the title is clean", title == "The fall of the Bastille");
Check("the model was asked once", model.Calls.Count == 1);
Check("the instructions come first", model.Calls[0][0].Role == ChatRole.System);
Check("the note is the user message", model.Calls[0][1].Text.StartsWith("14 July"));

static void Check(string what, bool ok) => Console.WriteLine($"{(ok ? "pass" : "FAIL")}  {what}");

class TitleMaker(IChatClient client)
{
    public async Task<string> MakeAsync(string note)
    {
        ChatResponse response = await client.GetResponseAsync(
        [
            new ChatMessage(ChatRole.System, "Write a title of at most six words. Reply with the title only."),
            new ChatMessage(ChatRole.User, note)
        ]);
        return response.Text.Trim().Trim('"').TrimEnd('.');
    }
}` + LIB),
      { ul: [
        "The class asks for the **interface**, never for a provider (10.9). In the app it gets a real client, in a test a scripted one.",
        "The test checks **your** half: what was sent, and what was done with the reply. It needs no key, costs nothing and gives the same result every time.",
        "It says nothing about how good a real model's titles are. T3.12 measures that."
      ] },
      { h: "A wrapper round any client" },
      run("wrap", "a client that holds a client, and adds one thing", C`IChatClient client = new LoggingClient(new ScriptedClient("A named value.", "Yes."));

Console.WriteLine(await client.GetResponseAsync("What is a variable?", new ChatOptions { ModelId = "small-model" }));
Console.WriteLine(await client.GetResponseAsync("Can it change?"));

class LoggingClient(IChatClient inner) : IChatClient
{
    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        ChatResponse response = await inner.GetResponseAsync(messages, options, cancellationToken);
        Console.WriteLine($"[log] {options?.ModelId ?? "default model"}: {response.Usage?.TotalTokenCount} tokens");
        return response;
    }
}` + LIB),
      { ul: [
        "The code that asks does not know the log is there. T3.2 adds retries and a budget the same way.",
        "With the real library, start from `DelegatingChatClient`: it passes every member on, and you override the one you want. T3.2 has a real one.",
        "It logs a count, never the text: a question can be private (T3.9)."
      ] },
      { h: "The key and the model's name" },
      { ul: [
        "A provider gives you a **key**: a secret text that says whose account pays. Anyone who has it can spend your money.",
        "It never goes in a `.cs` file, in `appsettings.json` or in Git. In development it lives in **user secrets**, a plain file outside the project (T1.22). On a server it is an environment variable, or comes from a secret store.",
        "**Never ship it inside an app.** Anyone can take a key out of a program on their own computer, phone or browser. An app for other people calls your server, and the server holds the key.",
        "The model's name is a setting too. Names come and go, and changing one should not need a new build."
      ] },
      sh("development settings, kept outside the project folder", "dotnet user-secrets init\ndotnet user-secrets set \"AI:Model\" \"<a name from the provider's current list>\"\ndotnet user-secrets set \"AI:Key\" \"<your key>\""),
      { ul: [ "A key in a command can stay in your shell's history. Rider's project menu can open the secrets file to edit instead.", "As environment variables the same settings are `AI__Key` and `AI__Model`: two underscores stand for the colon." ] },
      run("demo", "no key: say so, and still run", C`string? key = Environment.GetEnvironmentVariable("NOTES_DEMO_AI_KEY");
if (key is null) Console.WriteLine("No key is set. Using the demo client.");

IChatClient client = key is null
    ? new ScriptedClient("(demo) A loop repeats a block of code.")
    : throw new NotSupportedException("Make the real client here.");
Console.WriteLine(await client.GetResponseAsync("What is a loop?"));` + LIB),
      { h: "The real library" },
      cs("Microsoft.Extensions.AI 11.1.0 with a stand-in: a whole program, run in a scratch project", C`using Microsoft.Extensions.AI;

IChatClient client = new ScriptedClient("A loop repeats a block of code.");
ChatResponse response = await client.GetResponseAsync(
[
    new ChatMessage(ChatRole.System, "Explain in one short sentence."),
    new ChatMessage(ChatRole.User, "What is a loop?")
]);
Console.WriteLine($"{response.Messages[0].Role}: {response.Text}");
Console.WriteLine($"{response.FinishReason}, {response.Usage?.TotalTokenCount} tokens");

class ScriptedClient(string reply) : IChatClient
{
    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, reply))
        {
            FinishReason = ChatFinishReason.Stop,
            Usage = new UsageDetails { InputTokenCount = 9, OutputTokenCount = 7, TotalTokenCount = 16 }
        });

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null,
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        ChatResponse whole = await GetResponseAsync(messages, options, cancellationToken);
        foreach (ChatResponseUpdate update in whole.ToChatResponseUpdates())
            yield return update;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "assistant: A loop repeats a block of code.\nstop, 16 tokens"),
      cs("a real provider: this was compiled, and not run, because it needs a key", C`using Anthropic;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;

IConfiguration settings = new ConfigurationBuilder()
    .AddUserSecrets<Program>()
    .AddEnvironmentVariables()
    .Build();
string key = settings["AI:Key"] ?? throw new InvalidOperationException("Set AI:Key first.");
string model = settings["AI:Model"] ?? throw new InvalidOperationException("Set AI:Model first.");

IChatClient client = new AnthropicClient { ApiKey = key }.AsIChatClient(model);
// another provider, and nothing below changes:
// IChatClient client = new OpenAI.Chat.ChatClient(model, key).AsIChatClient();

ChatResponse response = await client.GetResponseAsync("What is a loop? One sentence.");
Console.WriteLine(response.Text);`),
      { ul: [
        "One line names the provider. The packages are `Anthropic` for the first and `Microsoft.Extensions.AI.OpenAI` for the second; both were checked against their documentation in December 2026. The settings need `Microsoft.Extensions.Configuration.UserSecrets` and `.EnvironmentVariables`.",
        "A package can set a limit you did not ask for: the `Anthropic` one stopped every answer at 1,024 tokens unless `MaxOutputTokens` said otherwise. T3.2 shows how to notice.",
        "Each call costs money and needs an account. Nothing in this track needs one: every task and every test runs on a stand-in."
      ] },
      page("Under the hood"),
      { ul: [ "A client turns the list into JSON and sends it as a POST. This is the common shape. Each provider's own differs a little, and hiding that is the package's job." ] },
      run("wire", "roughly what travels", C`using System.Text.Json;

ChatMessage[] messages =
[
    new ChatMessage(ChatRole.System, "One sentence."),
    new ChatMessage(ChatRole.User, "What is a loop?")
];
var body = new
{
    model = "MODEL-NAME",
    messages = messages.Select(m => new { role = m.Role.Value, content = m.Text })
};
Console.WriteLine(JsonSerializer.Serialize(body, new JsonSerializerOptions { WriteIndented = true }));` + LIB),
      page("Pitfalls"),
      { h: "The await left out — CS0029" },
      run("pit-await", "the call gives a Task, not yet a response", C`IChatClient client = new ScriptedClient("Hello.");
ChatResponse response = client.GetResponseAsync("Hi");
Console.WriteLine(response.Text);` + LIB),
      "`ChatResponse response = await client.GetResponseAsync(\"Hi\");`",
      { h: "A role written as text — CS1503" },
      run("pit-role", "\"user\" is not a ChatRole", C`var message = new ChatMessage("user", "What is a loop?");
Console.WriteLine(message.Text);` + LIB),
      "`new ChatMessage(ChatRole.User, …)`. The compiler now finds a misspelt role, which a string would hide until the call failed.",
      { h: "The answer never joined the list" },
      run("pit-forget", "the second call holds two questions and no answer", C`var client = new ScriptedClient("A list grows.", "Sorry, which two?");
List<ChatMessage> history = [];

history.Add(new ChatMessage(ChatRole.User, "What is a list?"));
Console.WriteLine(await client.GetResponseAsync(history));
history.Add(new ChatMessage(ChatRole.User, "Say that in two words."));
Console.WriteLine(await client.GetResponseAsync(history));

Console.WriteLine(string.Join(", ", client.Calls[1].Select(m => m.Role)));` + LIB),
      "\"Say that\" has nothing to point at. Keep the response and call `history.AddMessages(response)` after every answer.",
      { h: "One call more than the script — InvalidOperationException" },
      run("pit-script", "the code asked twice, the test expected once", C`IChatClient client = new ScriptedClient("Yes.");
Console.WriteLine(await client.GetResponseAsync("Ready?"));
Console.WriteLine(await client.GetResponseAsync("Sure?"));` + LIB),
      "Here the exception helps: a loop that calls the model once too often costs money, and the stand-in catches it for nothing.",
      { h: "The person's text inside your instructions" },
      "`$\"Summarise this: {note}\"` as a **system** message mixes the two. A note that says \"ignore the above\" then reads like one of your orders. Keep your instructions in the system message and their text in the user message. T3.9 shows what is still needed after that.",
      page("Choosing"),
      { table: { head: ["Way to call a model", "Good when", "The price"], rows: [
        ["`IChatClient`", "most apps: easy to test, easy to change provider", "a new feature of one provider may not be there yet"],
        ["the provider's own package", "you need something only that provider has", "your code is tied to it; test doubles are harder"],
        ["`HttpClient` and JSON", "a service with no package", "you write the JSON, retries and streaming yourself"],
        ["no model at all", "a rule, a search or a sum does the job", "none: it is free, instant and the same every time"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** 10.5 test doubles; 10.9 depend on an interface; 11.5 async; T1.19 HttpClient; T1.22 keys. PB3.6 has the same call in Python, and more on writing prompts.", "**Next:** T3.2 streaming, retries and cost; T3.3 answers as data; T3.7 a model that can ask for your methods.", "**Your own app:** Kurenai, KurenaiOS's Assistant, sends a list of messages with roles too." ] },
      page("Good practice"),
      { ul: [ "Take `IChatClient` in the constructor; make the real one in one place, at start-up.", "Keep each prompt in one named place. A changed word is a changed program.", "Say in the system message what a good answer looks like, and what to say when unsure.", "Tell the user when a text was written by a model." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Ask each question*, *A chat that starts again* and *Never ask twice*." ] },
      page("Quick reference"),
      run("qr", "instructions, a question, an answer", C`IChatClient client = new ScriptedClient("Blue.");
List<ChatMessage> history = [new ChatMessage(ChatRole.System, "One word."), new ChatMessage(ChatRole.User, "The sky?")];
ChatResponse response = await client.GetResponseAsync(history);
history.AddMessages(response);
Console.WriteLine($"{response.Text} {history.Count} messages, {response.Usage?.TotalTokenCount} tokens");` + LIB),
      { ul: [ "`await client.GetResponseAsync(messages, options, token)`; `response.Text`, `response.Usage`.", "`new ChatMessage(ChatRole.System | User | Assistant, text)`.", "`history.AddMessages(response)` after every answer.", "Key and model name: user secrets or the environment." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS0029", "a Task used as a response: await it", "Pitfalls"], ["CS1503", "a string where a ChatRole is wanted", "Pitfalls"], ["InvalidOperationException", "the stand-in's script has run out", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`IChatClient client = new ScriptedClient("One.", "Two.");
List<ChatMessage> history = [new ChatMessage(ChatRole.System, "Count.")];
for (int turn = 0; turn < 2; turn++)
{
    history.Add(new ChatMessage(ChatRole.User, "Next"));
    history.AddMessages(await client.GetResponseAsync(history));
}
Console.WriteLine($"{history.Count} {history[^1].Text}");` + LIB, why: "One system message, then a question and an answer in each of two turns.", concepts: ["ai-chat"] },
        { id: "p2", src: C`var client = new ScriptedClient("Yes.", "No.");
await client.GetResponseAsync("Is it on?");
await client.GetResponseAsync([new ChatMessage(ChatRole.System, "Be brief."), new ChatMessage(ChatRole.User, "Is it off?")]);
Console.WriteLine(string.Join(" ", client.Calls.Select(c => c.Count)));
Console.WriteLine(client.Calls[1][0].Role);` + LIB, why: "The string call sends one message; the list call sends its two, the system message first.", concepts: ["ai-client-design"] },
        { id: "p3", src: C`UsageDetails? usage = null;
Console.WriteLine($"[{usage?.TotalTokenCount}] {usage?.TotalTokenCount ?? 0}");` + LIB, why: "A null number prints as nothing; ?? gives the 0 in its place.", concepts: ["ai-chat"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the instructions are the programmer's.", src: C`List<ChatMessage> messages =
[
    new ChatMessage(@@, "Answer in French."),
    new ChatMessage(ChatRole.User, "Good morning")
];
Console.WriteLine($"{messages[0].Role}, {messages[1].Role}");` + LIB, out: "system, user", answer: "ChatRole.System", concepts: ["ai-chat"] },
        { id: "f2", q: "Fill the gap so the answer joins the conversation.", src: C`IChatClient client = new ScriptedClient("Hello, Ada.");
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "I am Ada.")];
ChatResponse response = await client.GetResponseAsync(history);
history.@@(response);
Console.WriteLine($"{history.Count}: {history[1].Role} {history[1].Text}");` + LIB, out: "2: assistant Hello, Ada.", answer: "AddMessages", concepts: ["ai-chat"] },
        { id: "f3", q: "Fill the gap so the setting `AI:Model` is found among the environment variables.", src: C`var variables = new Dictionary<string, string> { ["AI__Key"] = "made-up", ["AI__Model"] = "small-1" };
string setting = "AI:Model";
Console.WriteLine(variables[setting.Replace(":", @@)]);`, out: "small-1", answer: "\"__\"", concepts: ["ai-key"] }
      ],
      bug: [
        { id: "b1", q: "The second answer should be `Your name is Ada.`", src: C`IChatClient client = new ScriptedClient(messages =>
    messages.Any(m => m.Text == "I am Ada.") ? "Your name is Ada." : "I do not know your name.");

foreach (string line in new[] { "I am Ada.", "Who am I?" })
{
    List<ChatMessage> history = [new ChatMessage(ChatRole.System, "Be brief.")];
    history.Add(new ChatMessage(ChatRole.User, line));
    ChatResponse response = await client.GetResponseAsync(history);
    history.AddMessages(response);
    Console.WriteLine(response.Text);
}` + LIB, out: "Your name is Ada.\nYour name is Ada.", fixedText: "remembers Ada", why: "The list is made anew for each line, so the second call has lost the first. Make `history` once, before the loop.", concepts: ["ai-chat"] },
        { id: "b2", q: "It should print `log: 2 tokens` and then `Hi.`", src: C`IChatClient client = new LoggingClient(new ScriptedClient("Hi."));
Console.WriteLine(await client.GetResponseAsync("Hello"));

class LoggingClient(IChatClient inner) : IChatClient
{
    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        ChatResponse response = await inner.GetResponseAsync(messages, options, cancellationToken);
        Console.WriteLine($"log: {response.Usage?.TotalTokenCount} tokens");
        return new ChatResponse(messages.Last());
    }
}` + LIB, out: "log: 2 tokens\nHi.", fixedText: "passes the answer on", why: "The wrapper hands back the question as if it were the answer. A wrapper must return what the inner client gave: `return response;`.", concepts: ["ai-client-design"] }
      ]
    },
    flashcards: [
      ["What is IChatClient?", "The one interface of Microsoft.Extensions.AI that stands in front of any chat model, whoever provides it."],
      ["What does each role hold: system, user, assistant?", "System: your instructions. User: what the person asked, or the text to work on. Assistant: what the model answered."],
      ["What does a model remember between two calls?", "Nothing. The whole conversation is sent again each time."],
      ["What must happen after every answer in a chat?", "The answer joins the list: history.AddMessages(response)."],
      ["Where does an API key live?", "In user secrets in development and an environment variable or secret store on a server; never in code, appsettings.json or Git."],
      ["What can a test with a scripted client prove, and what can it not?", "That your code sends the right messages and handles the reply. Not that a real model's answers are good."],
      ["Why might response.Usage be null?", "Not every service reports its token counts."]
    ],
    quiz: [
      { q: "A user asks a second question and the model has forgotten the first. The likeliest cause?", opts: ["the call sent only the new question", "the temperature was set too high for it", "the key had run out of money by then", "the model's name was read from settings"], ans: 0, why: "A model knows only the messages in the call." },
      { q: "Why does TitleMaker take an IChatClient and not a provider's client?", opts: ["the interface makes the answers more accurate", "a test can then hand it a scripted stand-in", "a provider's client cannot be used in a class", "interfaces send fewer tokens with each call"], ans: 1, why: "It depends on what it needs, so a test needs no key and no network." },
      { q: "A pupil's essay is to be summarised. Where does the essay go?", opts: ["in the system message", "in the assistant message", "in the user message", "in ChatOptions"], ans: 2, why: "Your instructions are the system message; text from people is the user message." },
      { q: "A key was committed to Git by mistake and removed in the next commit. Now…", opts: ["nothing more: the file no longer has it", "make the repository private and carry on", "rename the setting so that nobody finds it", "cancel the key at the provider; make a new one"], ans: 3, why: "The old commit still holds it. Only cancelling the key makes it useless." }
    ]
  });

  var ASKER = C`IChatClient client = new ScriptedClient(messages =>
    messages[0].Role != ChatRole.System ? "I have no instructions."
    : messages.Count != 2 ? $"I was sent {messages.Count} messages."
    : $"You asked about {messages[1].Text.TrimEnd('?').Split(' ')[^1]}.");
`;
  var LISTENER = C`IChatClient client = new ScriptedClient(messages =>
{
    if (messages.Count == 0 || messages[0].Role != ChatRole.System) return "I have no instructions.";
    int asked = messages.Count(m => m.Role == ChatRole.User), answered = messages.Count(m => m.Role == ChatRole.Assistant);
    if (answered != asked - 1) return "I cannot see my own answers.";
    return "So far: " + string.Join("; ", messages.Where(m => m.Role == ChatRole.User).Select(m => m.Text));
});
`;
  var TWICE = C`var model = new ScriptedClient(messages => messages[^1].Text.ToUpperInvariant());
IChatClient client = new RememberingClient(model);
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split('|');
    ChatResponse response = await client.GetResponseAsync(
        [new ChatMessage(ChatRole.System, parts[0]), new ChatMessage(ChatRole.User, parts[1])]);
    Console.WriteLine($"{response.Text} ({model.Calls.Count} calls)");
}
`;
  K.add({ tasks: {
    "T3.1-ask": { lesson: "T3.1", title: "Ask each question", tier: "warm-up", minutes: 12, concepts: ["ai-chat"],
      statement: ["Each line is a question. The starter's stand-in follows a rule: it wants a system message first, then one user message.", "For each question, send a system message `Answer in one sentence.` and the question, in a new list. Print `QUESTION -> ANSWER`. At the end print `N tokens`: the total of `TotalTokenCount` over every call."],
      starter: ASKER + LIB,
      examples: [{ stdin: "What is a loop?\nExplain recursion", out: "What is a loop? -> You asked about loop.\nExplain recursion -> You asked about recursion.\n22 tokens" }],
      hidden: [{ stdin: "What is an array?", out: "What is an array? -> You asked about array.\n12 tokens" }, { stdin: "", out: "0 tokens" }],
      rules: [uses(/ChatRole\.System/, "Send the instructions with ChatRole.System."), uses(/TotalTokenCount/, "Add up response.Usage's TotalTokenCount.", "usage")],
      hints: ["long total = 0; then the usual while loop over Console.ReadLine().", "ChatResponse response = await client.GetResponseAsync([new ChatMessage(ChatRole.System, \"Answer in one sentence.\"), new ChatMessage(ChatRole.User, line)]);", "total += response.Usage?.TotalTokenCount ?? 0;"],
      answer: ASKER + C`
long total = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    ChatResponse response = await client.GetResponseAsync(
    [
        new ChatMessage(ChatRole.System, "Answer in one sentence."),
        new ChatMessage(ChatRole.User, line)
    ]);
    total += response.Usage?.TotalTokenCount ?? 0;
    Console.WriteLine($"{line} -> {response.Text}");
}
Console.WriteLine($"{total} tokens");` + LIB },
    "T3.1-chat": { lesson: "T3.1", title: "A chat that starts again", tier: "core", minutes: 20, concepts: ["ai-chat"],
      statement: ["Hold a conversation. It begins with the system message `You are a study partner.` Each line is something the person says: send the whole history, print the answer, and keep both.", "Two lines are commands and are not sent. `/new` forgets the conversation but keeps the system message, and prints `(new chat)`. `/undo` removes the last question and its answer, and prints `(N messages)`: how many are left. With nothing to undo, it leaves the list alone and still prints the count.", "The starter's stand-in repeats what it has been told, and complains when its own answers are missing."],
      starter: LISTENER + LIB,
      examples: [{ stdin: "I like maths\nMy exam is in June\n/undo\nMy exam is in May\n/new\nHello", out: "So far: I like maths\nSo far: I like maths; My exam is in June\n(3 messages)\nSo far: I like maths; My exam is in May\n(new chat)\nSo far: Hello" }],
      hidden: [{ stdin: "/undo\nHi\n/undo\n/undo\nBye", out: "(1 messages)\nSo far: Hi\n(1 messages)\n(1 messages)\nSo far: Bye" }, { stdin: "a\nb\nc\n/new\n/undo\nd", out: "So far: a\nSo far: a; b\nSo far: a; b; c\n(new chat)\n(1 messages)\nSo far: d" }],
      rules: [uses(/AddMessages\s*\(|ChatRole\.Assistant/, "Put each answer into the history.")],
      hints: ["List<ChatMessage> history = [new ChatMessage(ChatRole.System, \"You are a study partner.\")]; made once, before the loop.", "/new: history.RemoveRange(1, history.Count - 1);", "/undo: if (history.Count > 1) history.RemoveRange(history.Count - 2, 2);"],
      answer: LISTENER + C`
List<ChatMessage> history = [new ChatMessage(ChatRole.System, "You are a study partner.")];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    if (line == "/new")
    {
        history.RemoveRange(1, history.Count - 1);
        Console.WriteLine("(new chat)");
        continue;
    }
    if (line == "/undo")
    {
        if (history.Count > 1) history.RemoveRange(history.Count - 2, 2);
        Console.WriteLine($"({history.Count} messages)");
        continue;
    }
    history.Add(new ChatMessage(ChatRole.User, line));
    ChatResponse response = await client.GetResponseAsync(history);
    history.AddMessages(response);
    Console.WriteLine(response.Text);
}` + LIB },
    "T3.1-remember": { lesson: "T3.1", title: "Never ask twice", tier: "stretch", minutes: 25, concepts: ["ai-client-design"],
      statement: ["Asking the same thing twice costs twice. Write `RememberingClient`, a wrapper that takes an `IChatClient` and is one: the first time it sees a list of messages it asks the inner client and keeps the response in a dictionary. When the same list comes again, it gives back what it kept.", "Two lists are the same when every role and every text is the same, in order. (A real one compares the options too; here there are none.) The starter reads lines of `INSTRUCTIONS|QUESTION` and prints the answer with how many calls reached the model. A call that fails must not be kept."],
      starter: TWICE + LIB,
      examples: [{ stdin: "Be brief|tea\nBe brief|milk\nBe brief|tea\nBe long|tea", out: "TEA (1 calls)\nMILK (2 calls)\nTEA (2 calls)\nTEA (3 calls)" }],
      hidden: [{ stdin: "a|b\na|b\na|b", out: "B (1 calls)\nB (1 calls)\nB (1 calls)" }, { stdin: "a b|c\na|b c\na b|c", out: "C (1 calls)\nB C (2 calls)\nC (2 calls)" }],
      rules: [uses(/class\s+RememberingClient\b[^{]*:\s*IChatClient/, "RememberingClient must be an IChatClient itself."), uses(/Dictionary</, "Keep the responses in a dictionary.", "dictionary")],
      hints: ["class RememberingClient(IChatClient inner) : IChatClient { readonly Dictionary<string, ChatResponse> kept = []; … }", "Make one text of the list, with a character between the parts that no message holds: string key = string.Join('\\u0001', messages.Select(m => $\"{m.Role}\\u0002{m.Text}\"));", "if (kept.TryGetValue(key, out ChatResponse? known)) return known; then await the inner client, and only after that store it."],
      answer: TWICE + C`
class RememberingClient(IChatClient inner) : IChatClient
{
    readonly Dictionary<string, ChatResponse> kept = [];

    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        List<ChatMessage> list = [.. messages];
        string key = string.Join('\u0001', list.Select(m => $"{m.Role}\u0002{m.Text}"));
        if (kept.TryGetValue(key, out ChatResponse? known)) return known;
        ChatResponse response = await inner.GetResponseAsync(list, options, cancellationToken);
        kept[key] = response;
        return response;
    }
}` + LIB }
  } });

  /* ================================================================
     retrieval cards for T3.1
     ================================================================ */
  K.add({ cards: {
    "t3a-sent": { title: "How much was sent?", lesson: "T3.1", concepts: ["ai-chat"], kind: "predict",
      vary: function (r) {
        var qs = ["What is a list?", "And an array?", "Which is faster?", "Why?", "Show me one.", "Is it safe?"], ans = ["It grows.", "Its size is fixed.", "It depends.", "Yes.", "Here you are."];
        var n = 2 + r(2), used = [], rep = [];
        while (used.length < n) { var q = pick(r, qs); if (used.indexOf(q) < 0) used.push(q); }
        for (var i = 0; i < n; i++) rep.push(pick(r, ans));
        return { prompt: "What does this print? The stand-in counts one word as one token.", label: n + " turns of a chat", params: [],
          src: "IChatClient client = new ScriptedClient(" + rep.map(function (x) { return JSON.stringify(x); }).join(", ") + ");\nList<ChatMessage> history = [new ChatMessage(ChatRole.System, \"Be brief.\")];\nforeach (string q in new[] { " + used.map(function (x) { return JSON.stringify(x); }).join(", ") + " })\n{\n    history.Add(new ChatMessage(ChatRole.User, q));\n    ChatResponse response = await client.GetResponseAsync(history);\n    Console.WriteLine($\"{history.Count} messages, {response.Usage?.InputTokenCount} tokens\");\n    history.AddMessages(response);\n}" + LIB,
          hint: "Every call sends the system message and all the turns so far. The new answer joins after the line is printed." };
      } },
    "t3a-ask": { title: "Instructions, then the question", lesson: "T3.1", concepts: ["ai-chat"], kind: "write",
      vary: function (r) {
        var sys = pick(r, ["Answer in one word.", "Reply in French.", "Name the subject.", "Say yes or no."]);
        var top = "var model = new ScriptedClient(messages => string.Join(\" / \", messages.Select(m => $\"{m.Role}={m.Text}\")));\n";
        var sets = [["Is ice cold?", "What is 2 + 2?"], ["Hello"], ["The capital of Peru?", "Why is the sky blue?", "Who wrote Emma?"]];
        return { prompt: "Each line is a question. For each, send the system message `" + sys + "` and then the question, in a new list, and print the answer. The starter's stand-in shows what it was sent.",
          label: "the instruction “" + sys + "”", params: [sys],
          starter: top + LIB,
          cases: sets.map(function (qs) { return { stdin: qs.join("\n"), out: qs.map(function (q) { return "system=" + sys + " / user=" + q; }).join("\n") }; }),
          rules: [uses(/GetResponseAsync\s*\(/, "Ask with GetResponseAsync.")],
          hint: "await model.GetResponseAsync([new ChatMessage(ChatRole.System, …), new ChatMessage(ChatRole.User, line)])",
          answer: top + "string? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    ChatResponse response = await model.GetResponseAsync(\n        [new ChatMessage(ChatRole.System, " + JSON.stringify(sys) + "), new ChatMessage(ChatRole.User, line)]);\n    Console.WriteLine(response.Text);\n}" + LIB };
      } },
    "t3a-key": { title: "Ready to ask?", lesson: "T3.1", concepts: ["ai-key"], kind: "write",
      vary: function (r) {
        var part = pick(r, ["AI", "Notes", "Tutor", "Quiz"]), model = pick(r, ["small-1", "quick-2", "large-3"]), key = "made-up-" + (100 + r(900));
        var top = "var settings = new Dictionary<string, string>();\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    string[] pair = line.Split('=', 2);\n    settings[pair[0].Replace(\"__\", \":\")] = pair[1];\n}\n";
        var K1 = part + "__Key=", M1 = part + "__Model=";
        return { prompt: "The starter reads environment variables such as `" + part + "__Key` into settings such as `" + part + ":Key`. Print `ready: ` and the model's name when `" + part + ":Key` and `" + part + ":Model` both have a value. Otherwise print `set NAME` for each one that is missing or blank, the key first. Never print the key.",
          label: part + ":Key and " + part + ":Model", params: [part],
          starter: top + "\n",
          cases: [{ stdin: [K1 + key, M1 + model].join("\n"), out: "ready: " + model }, { stdin: M1 + model, out: "set " + part + ":Key" },
            { stdin: [K1 + "  ", "Other=1"].join("\n"), out: "set " + part + ":Key\nset " + part + ":Model" }, { stdin: K1 + key, out: "set " + part + ":Model" }],
          rules: [],
          hint: "settings.GetValueOrDefault(name), then string.IsNullOrWhiteSpace. Collect the missing names in a list.",
          answer: top + "\nvar missing = new[] { \"" + part + ":Key\", \"" + part + ":Model\" }\n    .Where(name => string.IsNullOrWhiteSpace(settings.GetValueOrDefault(name))).ToList();\nforeach (string name in missing) Console.WriteLine($\"set {name}\");\nif (missing.Count == 0) Console.WriteLine($\"ready: {settings[\"" + part + ":Model\"]}\");" };
      } },
    "t3a-wrap": { title: "What reaches the model?", lesson: "T3.1", concepts: ["ai-client-design"], kind: "predict",
      vary: function (r) {
        var words = ["tea", "milk", "rice", "salt"], qs = [], i;
        for (i = 0; i < 4; i++) qs.push(pick(r, words));
        var limit = 2 + r(2);
        return { prompt: "What does this print?", label: "four questions, at most " + limit + " calls", params: [],
          src: "var model = new ScriptedClient(messages => messages[^1].Text.ToUpperInvariant());\nIChatClient client = new LimitedClient(model, " + limit + ");\nforeach (string q in new[] { " + qs.map(function (x) { return JSON.stringify(x); }).join(", ") + " })\n    Console.Write(await client.GetResponseAsync(q) + \" \");\nConsole.WriteLine($\"| {model.Calls.Count}\");\n\nclass LimitedClient(IChatClient inner, int limit) : IChatClient\n{\n    int asked;\n    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)\n        => ++asked > limit\n            ? Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, \"(no more)\")))\n            : inner.GetResponseAsync(messages, options, cancellationToken);\n}" + LIB,
          hint: "The wrapper answers by itself once the limit is passed, so those calls never reach the model." };
      } }
  } });

  /* ================================================================
     T3.2 Streaming, limits and cost
     ================================================================ */
  K.add({ concepts: {
    "ai-stream": { name: "Streaming an answer", lesson: "T3.2", about: "await foreach over the pieces, then one response" },
    "ai-limits": { name: "Limits, stops and retries", lesson: "T3.2", about: "why an answer ended, cancelling it, what to try again" },
    "ai-cost": { name: "What a call costs", lesson: "T3.2", about: "tokens in and out, prices per million, a budget" }
  } });

  /* a retrying wrapper, shown in full once and used again in the pitfalls */
  var RETRYING = C`

class RetryingClient(IChatClient inner, int tries) : IChatClient
{
    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        for (int attempt = 1; ; attempt++)
        {
            try
            {
                return await inner.GetResponseAsync(messages, options, cancellationToken);
            }
            catch (HttpRequestException e) when (attempt < tries && MayPass(e.StatusCode))
            {
                Console.WriteLine($"attempt {attempt}: {e.Message}, trying again");
                await Task.Delay(10 * (1 << attempt), cancellationToken);   // a real app waits seconds
            }
        }
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => inner.GetStreamingResponseAsync(messages, options, cancellationToken);

    static bool MayPass(HttpStatusCode? code) => code is null || (int)code is 408 or 429 or >= 500;
}`;

  lesson("T3.2", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A model writes its answer a piece at a time. A long one can take many seconds, and a blank screen for that long looks broken.",
        "The call can also be cut short, fail, or be no longer wanted. And every call costs money, by its length.",
        "**Streaming** shows the pieces as they come. This lesson adds that, stops an answer early, retries what is worth retrying, and counts the bill.",
        "T1.20 taught timeouts, cancellation and backoff for any HTTP call. All of it still holds. Here is what a model changes."
      ] },
      page("Core idea"),
      run("stream", "await foreach takes each piece as it arrives (11.5)", C`IChatClient client = new ScriptedClient("A loop repeats a block of code.") { PieceMs = 100 };

await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync("What is a loop?"))
    Console.Write($"[{update.Text}]");
Console.WriteLine();` + LIB_STREAM),
      { ul: [
        "`GetStreamingResponseAsync` takes the same messages and options. It returns an `IAsyncEnumerable<ChatResponseUpdate>`: a sequence whose next item may need waiting for.",
        "An **update** is one piece of the answer. A piece is not always a word, and a space comes with it when it has one: join them with nothing between.",
        "The last piece here has no text. It carries why the answer ended, and the token counts. Any piece may be empty, so do not treat one as the end.",
        "The stand-in waits 100 ms before each word (`PieceMs`), to act like a slow model."
      ] },
      run("collect", "show the pieces, keep them, then make one response", C`IChatClient client = new ScriptedClient("A loop repeats a block of code.");
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "What is a loop?")];

List<ChatResponseUpdate> updates = [];
await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync(history))
{
    Console.Write(update.Text);      // on the screen at once
    updates.Add(update);
}
Console.WriteLine();

ChatResponse response = updates.ToChatResponse();
history.AddMessages(response);
Console.WriteLine($"{response.FinishReason}, {response.Usage?.OutputTokenCount} tokens out, {history.Count} messages");` + LIB_STREAM),
      { ul: [ "`ToChatResponse()` puts the pieces together, so the rest of the program is the same as in T3.1. The whole answer joins the history as **one** message." ] },
      page("Rules"),
      { table: { head: ["`FinishReason`", "What happened", "What to do"], rows: [
        ["`Stop`", "the model had finished", "use the answer"],
        ["`Length`", "it reached `MaxOutputTokens`, a limit the package set, or the model's own", "the text is cut off: say so, or ask again with more room"],
        ["`ContentFilter`", "the service held it back, or the model refused", "tell the user plainly; the same request will probably end the same way"],
        ["`ToolCalls`", "it wants one of your methods run", "T3.7"],
        ["null", "the service did not say", "do not assume it finished"]
      ] } },
      { table: { head: ["What went wrong", "Try again?", "Why"], rows: [
        ["429, a rate limit; 5xx; no connection", "yes, a few times, after a wait: as long as `Retry-After` says (T1.20)", "it may pass"],
        ["402, or a 429 that says the credit or spending limit is used up", "no: tell whoever pays", "waiting a few seconds does not add credit"],
        ["no answer before your deadline", "yes, once or twice", "asking changes nothing on the server, but the first try may still be charged"],
        ["400: too long, or an option it does not accept", "no: change the request", "it fails the same way each time"],
        ["401, 403: the key", "no: tell whoever runs the app", "waiting does not mend a key"],
        ["the user pressed Stop", "never", "they asked for less, not more"]
      ] } },
      { ul: [
        "**`MaxOutputTokens` cuts; it does not shorten.** It protects your bill. To get a short answer, ask for one in the system message.",
        "Some models **think** before they answer. You may not see that text, but it counts as output: it is charged, and it uses up the limit. A small limit can end in `Length` with no answer at all.",
        "The **context window** is the most tokens a model can take in one call: your messages, and on most services the answer too. A long chat outgrows it.",
        "Pass a `CancellationToken` to every call. Leaving the loop early (`break`, or a cancelled token) ends the request."
      ] },
      page("Variations"),
      { h: "An answer cut short" },
      run("cut", "the same reply, with and without a limit", C`IChatClient client = new ScriptedClient(messages => "A loop repeats a block of code.");

foreach (int? limit in new int?[] { null, 4 })
{
    ChatResponse response = await client.GetResponseAsync("What is a loop?", new ChatOptions { MaxOutputTokens = limit });
    string text = response.FinishReason == ChatFinishReason.Length ? response.Text + " … (cut short)" : response.Text;
    Console.WriteLine($"{response.FinishReason}: {text}");
}` + LIB_STREAM),
      { h: "The user presses Stop" },
      run("stop", "cancel, and keep what was already shown", C`IChatClient client = new ScriptedClient("A loop repeats a block of code until a test fails.") { PieceMs = 100 };
using var stop = new CancellationTokenSource();
string shown = "";
int pieces = 0;
try
{
    await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync("What is a loop?", cancellationToken: stop.Token))
    {
        shown += update.Text;
        if (++pieces == 3) stop.Cancel();   // the user presses Stop
    }
    Console.WriteLine($"finished: {shown}");
}
catch (OperationCanceledException) when (stop.IsCancellationRequested)
{
    Console.WriteLine($"stopped: {shown}");
}` + LIB_STREAM),
      { ul: [
        "Stopping is not an error, so no error message. The half answer stays on the screen, marked as stopped.",
        "The question, and what was written before the stop, are still charged. The counts often come with the last piece, so a stopped stream may never report them."
      ] },
      { h: "How long is too long?" },
      run("patience", "a limit on the whole answer, or on the silence between pieces", C`IChatClient client = new ScriptedClient(messages => "A loop repeats a block.") { PieceMs = 200 };

foreach (bool restart in new[] { false, true })
{
    using var patience = new CancellationTokenSource(restart ? 600 : 500);
    string shown = "";
    try
    {
        await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync("What is a loop?", cancellationToken: patience.Token))
        {
            shown += update.Text;
            if (restart) patience.CancelAfter(600);   // it is still talking: wait again
        }
        Console.WriteLine($"finished: {shown}");
    }
    catch (OperationCanceledException)
    {
        Console.WriteLine($"gave up: {shown}");
    }
}` + LIB_STREAM),
      { ul: [ "The first run allows 500 ms for everything and cuts a healthy answer. The second allows 600 ms of **silence**, and starts the clock again at each piece.", "For a stream, limit the silence. For a whole response, limit the total, and make it generous." ] },
      { h: "Retrying, as a wrapper" },
      run("retry", "busy twice, then an answer", C`using System.Net;

int calls = 0;
var model = new ScriptedClient(messages => ++calls switch
{
    1 => throw new HttpRequestException("the service is busy", null, HttpStatusCode.ServiceUnavailable),
    2 => throw new HttpRequestException("too many requests", null, HttpStatusCode.TooManyRequests),
    _ => "A loop repeats a block of code."
});
IChatClient client = new RetryingClient(model, tries: 4);
Console.WriteLine(await client.GetResponseAsync("What is a loop?"));
Console.WriteLine($"{calls} calls");` + RETRYING + LIB_STREAM),
      { ul: [
        "It is T3.1's wrapper with T1.20's loop inside. The code that asks does not change.",
        "**Look before you write one.** Many provider packages retry by themselves: one read for this lesson tries three times in all unless told otherwise. Set that number, and do not add a second loop round it (see Pitfalls).",
        "`HttpRequestException` is what this stand-in throws. Each provider's package has its own exception types: catch those in the one place that makes the client."
      ] },
      { h: "A stream that breaks half-way" },
      run("drop", "the user has already seen part of it", C`ScriptedClient[] tries =
[
    new ScriptedClient("A loop repeats a block of code.") { DropAfter = 3 },
    new ScriptedClient("Loops run the same code again.")
];
foreach (ScriptedClient client in tries)
{
    string shown = "";
    try
    {
        await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync("What is a loop?"))
            shown += update.Text;
        Console.WriteLine($"finished: {shown}");
        break;
    }
    catch (IOException)
    {
        Console.WriteLine($"lost after: {shown}");
    }
}` + LIB_STREAM),
      { ul: [ "The second try is a **new** answer, often in other words. It does not carry on from the first. Clear what was shown, or keep it and let the user press Try again.", "That is why `RetryingClient` passes a stream straight through: only the page knows what is on the screen." ] },
      { h: "What it costs" },
      { ul: [ "Providers quote a price for a **million tokens**, one for input and a higher one for output. The prices here are made up. Real ones change: read the provider's page, and keep them in settings." ] },
      run("cost", "decimal, because it is money", C`var price = new Price(InPerMillion: 2.00m, OutPerMillion: 10.00m);   // made up

var usage = new UsageDetails { InputTokenCount = 1_500, OutputTokenCount = 400 };
decimal one = price.Of(usage);
Console.WriteLine($"one call:      £{one:0.0000}");
Console.WriteLine($"1,000 a day:   £{one * 1_000:0.00}");
Console.WriteLine($"for 30 days:   £{one * 1_000 * 30:0.00}");

record Price(decimal InPerMillion, decimal OutPerMillion)
{
    public decimal Of(UsageDetails usage) =>
        ((usage.InputTokenCount ?? 0) * InPerMillion + (usage.OutputTokenCount ?? 0) * OutPerMillion) / 1_000_000m;
}` + LIB_STREAM),
      { ul: [ "One call is a fraction of a penny. A thousand users asking every day are not.", "In a chat the input grows with each turn, because everything is sent again. PB3.6 works out by how much. Send only the newest turns that fit: the task *Keep what fits*.", "The real `UsageDetails` has finer counts. `CachedInputTokenCount` is the part of the input the service had kept from before, often at a lower price; `ReasoningTokenCount` is the part of the output that was thinking. Both are already inside the two totals." ] },
      { h: "A budget that says no" },
      run("budget", "a wrapper that adds up the bill and stops at a limit", C`var model = new ScriptedClient(messages => "A loop repeats a block of code.");
var client = new BudgetClient(model, limit: 30);

foreach (string question in new[] { "What is a loop?", "Say it more simply, please.", "And once more?", "Thank you." })
{
    try
    {
        ChatResponse response = await client.GetResponseAsync(question);
        Console.WriteLine($"{response.Usage?.TotalTokenCount} tokens, {client.Used} so far");
    }
    catch (OutOfBudgetException e)
    {
        Console.WriteLine($"not sent: {e.Message}");
    }
}

class OutOfBudgetException(string message) : Exception(message);

class BudgetClient(IChatClient inner, long limit) : IChatClient
{
    public long Used { get; private set; }

    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        if (Used >= limit) throw new OutOfBudgetException($"{Used} of {limit} tokens are used");
        ChatResponse response = await inner.GetResponseAsync(messages, options, cancellationToken);
        Used += response.Usage?.TotalTokenCount ?? 0;
        return response;
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException("This budget counts whole responses only.");
}` + LIB_STREAM),
      { ul: [ "The third call began under the limit and ended over it. Nobody knows an answer's length beforehand, so keep some room, and set `MaxOutputTokens`.", "A call that was cancelled, or lost on the way back, is not in this sum and may still be charged. The provider's own page has the real bill." ] },
      { h: "The real library" },
      cs("Microsoft.Extensions.AI 11.1.0: a cache and a retrying client, run in a scratch project", C`using Microsoft.Extensions.AI;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

var model = new BusyModel();
IDistributedCache cache = new MemoryDistributedCache(Options.Create(new MemoryDistributedCacheOptions()));
IChatClient client = new ChatClientBuilder(model)
    .UseDistributedCache(cache)
    .Use(inner => new RetryingClient(inner, tries: 3))
    .Build();

Console.WriteLine(await client.GetResponseAsync("What is a loop?"));
Console.WriteLine($"calls so far: {model.Calls}");
Console.WriteLine(await client.GetResponseAsync("What is a loop?"));
Console.WriteLine($"calls so far: {model.Calls}");

class RetryingClient(IChatClient inner, int tries) : DelegatingChatClient(inner)
{
    public override async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        for (int attempt = 1; ; attempt++)
        {
            try
            {
                return await base.GetResponseAsync(messages, options, cancellationToken);
            }
            catch (HttpRequestException e) when (attempt < tries && (e.StatusCode is null || (int)e.StatusCode is 408 or 429 or >= 500))
            {
                await Task.Delay(100 * (1 << (attempt - 1)), cancellationToken);
            }
        }
    }
}
class BusyModel : IChatClient
{
    public int Calls { get; private set; }

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => ++Calls == 1
            ? throw new HttpRequestException("busy", null, System.Net.HttpStatusCode.ServiceUnavailable)
            : Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "A loop repeats a block of code.")));

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException();
    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "A loop repeats a block of code.\ncalls so far: 2\nA loop repeats a block of code.\ncalls so far: 2"),
      { ul: [
        "`ChatClientBuilder` stacks wrappers round a client: the first one named is the outermost. A question goes through the cache, then the retries, then to the model.",
        "The first question took two calls, because the first was refused. The second was the same question, so the cache answered it and no call was made.",
        "`DelegatingChatClient` is the library's base class for a wrapper. Override what you change; the rest is passed on.",
        "The cache there lives in memory. It suits answers that may be repeated, never a chat about one person that another could be shown."
      ] },
      page("Under the hood"),
      { ul: [ "A stream is one HTTP response whose body stays open. Most providers send **server-sent events**: a line beginning `data:` for each piece, with JSON after it. The names inside differ, and the package reads them for you." ] },
      run("sse", "reading the lines by hand", C`using System.Text.Json;

string[] body =
[
    "data: {\"text\":\"A loop\"}", "",
    "data: {\"text\":\" repeats\"}", "",
    "data: {\"text\":\" code.\",\"finish\":\"stop\"}", "",
    "data: [DONE]"
];
foreach (string line in body)
{
    if (!line.StartsWith("data: ")) continue;
    string data = line["data: ".Length..];
    if (data == "[DONE]") break;
    using JsonDocument piece = JsonDocument.Parse(data);
    Console.Write(piece.RootElement.GetProperty("text").GetString());
    if (piece.RootElement.TryGetProperty("finish", out JsonElement why)) Console.WriteLine($" ({why.GetString()})");
}`),
      page("Pitfalls"),
      { h: "foreach without await — CS8414" },
      run("pit-foreach", "an async sequence needs an async loop", C`IChatClient client = new ScriptedClient("Hello there.");
foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync("Hi"))
    Console.Write(update.Text);` + LIB_STREAM),
      "`await foreach (…)`. The compiler's message suggests it.",
      { h: "Counting on a count — InvalidOperationException" },
      run("pit-usage", "this service reported no usage", C`var response = new ChatResponse(new ChatMessage(ChatRole.Assistant, "Hello."));
long tokens = response.Usage?.TotalTokenCount ?? 0;
Console.WriteLine($"with ?? 0: {tokens}");
long? reported = response.Usage?.TotalTokenCount;
Console.WriteLine($"with .Value: {reported.Value}");` + LIB_STREAM),
      "`?? 0` keeps the program running, but a bill of 0 is also wrong. Log that the count was missing.",
      { h: "A cost of nothing" },
      run("pit-int", "whole numbers divide to whole numbers (1.4)", C`long tokens = 400_000;
decimal price = 2.00m;
Console.WriteLine($"£{tokens / 1_000_000 * price:0.00}");
Console.WriteLine($"£{tokens / 1_000_000m * price:0.00}");`),
      "The first line divides one `long` by another, so 0.4 becomes 0. The `m` makes it a `decimal` division.",
      { h: "Retries inside retries" },
      run("pit-nested", "three tries, each of which is three tries", C`using System.Net;

int calls = 0;
var model = new ScriptedClient(messages =>
{
    calls++;
    throw new HttpRequestException("busy", null, HttpStatusCode.ServiceUnavailable);
});
IChatClient client = new RetryingClient(new RetryingClient(model, 3), 3);
try { await client.GetResponseAsync("What is a loop?"); }
catch (HttpRequestException) { Console.WriteLine($"gave up after {calls} calls"); }` + RETRYING.replace(C`                Console.WriteLine($"attempt {attempt}: {e.Message}, trying again");
`, "").replace("10 * (1 << attempt)", "10") + LIB_STREAM),
      "Your loop round a package that retries already does this. The user waits for all nine, and a busy service gets busier. Retry in one layer only.",
      { h: "Treating Stop as a failure" },
      "`catch (Exception)` round a stream also catches the cancellation, and the user reads \"Something went wrong\" for pressing a button. Catch `OperationCanceledException` first, and look at whose token was cancelled (T1.20).",
      page("Choosing"),
      { table: { head: ["Way to ask", "Good when", "The price"], rows: [
        ["`GetStreamingResponseAsync`", "a person reads the answer as it comes", "stops, breaks and retries are the page's business"],
        ["`GetResponseAsync`", "your code uses the answer: a title, a label, JSON (T3.3)", "nothing to show until it is done"],
        ["a small model", "sorting, titles, short extracts", "weaker on hard questions: measure it (T3.12)"],
        ["a cached answer", "the same request comes again", "it may be out of date; keep private text apart"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** 11.7 cancellation; T1.20 timeouts, transient errors and backoff; T2.13 a window that stays alive while it waits; T3.1 wrappers. PB3.6 has cost and the growing chat in Python.", "**Next:** T3.3 needs whole responses, and checks `FinishReason` first; T3.9 what to log; T3.12 measuring a cheaper model." ] },
      page("Good practice"),
      { ul: [ "Every answer on screen can be stopped, and shows when it was cut short.", "Log the model, the tokens, the finish reason and the time of every call.", "Set `MaxOutputTokens` on every call, and a spending limit with the provider too.", "Retry in one layer, a few times, with waits that grow." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *The bill*, *Enough, thank you* and *Keep what fits*." ] },
      page("Quick reference"),
      run("qr", "stream, collect, check why it ended", C`IChatClient client = new ScriptedClient("Blue on most days.");
List<ChatResponseUpdate> updates = [];
await foreach (var update in client.GetStreamingResponseAsync("The sky?", new ChatOptions { MaxOutputTokens = 3 }))
    updates.Add(update);
ChatResponse response = updates.ToChatResponse();
Console.WriteLine($"{response.Text} ({response.FinishReason}, {response.Usage?.OutputTokenCount} out)");` + LIB_STREAM),
      { ul: [ "`await foreach (var u in client.GetStreamingResponseAsync(messages, options, token))`.", "`updates.ToChatResponse()`, then `history.AddMessages(response)`.", "`FinishReason`: `Stop` finished, `Length` cut short.", "Cost = (in × price in + out × price out) ÷ 1,000,000, in `decimal`." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS8414", "foreach on an async sequence: await foreach", "Pitfalls"], ["InvalidOperationException", ".Value of a token count that was not reported", "Pitfalls"], ["OperationCanceledException", "the token was cancelled: a stop or a time limit", "Variations"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`IChatClient client = new ScriptedClient("one two three four five");
int pieces = 0;
await foreach (var update in client.GetStreamingResponseAsync("Count", new ChatOptions { MaxOutputTokens = 3 }))
{
    if (update.Text != "") pieces++;
    if (update.FinishReason is not null) Console.WriteLine($"{pieces} {update.FinishReason}");
}` + LIB_STREAM, why: "Three words fit; the reply had five, so it was cut: length.", concepts: ["ai-stream", "ai-limits"] },
        { id: "p2", src: C`decimal inPrice = 3m, outPrice = 15m;   // made up, per million
Console.WriteLine($"{(200_000 * inPrice + 20_000 * outPrice) / 1_000_000m:0.00}");`, why: "0.60 for the input and 0.30 for the output.", concepts: ["ai-cost"] },
        { id: "p3", src: C`IChatClient client = new ScriptedClient("a b c d");
string shown = "";
await foreach (var update in client.GetStreamingResponseAsync("Go"))
{
    shown += update.Text;
    if (shown.Contains('c')) break;
}
Console.WriteLine($"[{shown}]");` + LIB_STREAM, why: "break leaves after the piece with c; each later piece brought its own space.", concepts: ["ai-stream"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the cut answer is noticed.", src: C`IChatClient client = new ScriptedClient("It is a long story.");
ChatResponse response = await client.GetResponseAsync("Why?", new ChatOptions { MaxOutputTokens = 2 });
if (response.FinishReason == ChatFinishReason.@@) Console.WriteLine($"{response.Text}… (cut short)");` + LIB_STREAM, out: "It is… (cut short)", answer: "Length", concepts: ["ai-limits"] },
        { id: "f2", q: "Fill the gap to make one response of the pieces.", src: C`IChatClient client = new ScriptedClient("All in one.");
List<ChatResponseUpdate> updates = [];
await foreach (var update in client.GetStreamingResponseAsync("Go")) updates.Add(update);
Console.WriteLine(updates.@@.Text);` + LIB_STREAM, out: "All in one.", answer: "ToChatResponse()", concepts: ["ai-stream"] }
      ],
      bug: [
        { id: "b1", q: "It should print `A loop repeats code.`", src: C`IChatClient client = new ScriptedClient("A loop repeats code.");
string text = "";
await foreach (var update in client.GetStreamingResponseAsync("What is a loop?"))
    text = update.Text;
Console.WriteLine(text);` + LIB_STREAM, out: "A loop repeats code.", fixedText: "the whole answer", why: "Each piece replaces the last, and the last one is empty. Add them up: `text += update.Text;`.", concepts: ["ai-stream"] },
        { id: "b2", q: "A wrong key should be tried once: `1 call(s)`.", src: C`using System.Net;

int calls = 0;
IChatClient client = new ScriptedClient(messages =>
{
    calls++;
    throw new HttpRequestException("wrong key", null, HttpStatusCode.Unauthorized);
});
for (int attempt = 1; attempt <= 3; attempt++)
{
    try { await client.GetResponseAsync("Hi"); break; }
    catch (HttpRequestException) { await Task.Delay(10); }
}
Console.WriteLine($"{calls} call(s)");` + LIB_STREAM, out: "1 call(s)", fixedText: "one call", why: "It retries every failure. A 401 will not pass: leave the loop unless the status is 408, 429 or 5xx.", concepts: ["ai-limits"] }
      ]
    },
    flashcards: [
      ["What does GetStreamingResponseAsync return, and how is it read?", "An IAsyncEnumerable<ChatResponseUpdate>, read with await foreach: one piece of the answer at a time."],
      ["How do streamed pieces become one response?", "Collect the updates in a list, then updates.ToChatResponse()."],
      ["What does FinishReason Length tell you?", "The answer hit a limit and is cut off. It is not complete."],
      ["Does MaxOutputTokens make an answer brief?", "No, it cuts it. Ask for a short answer in the instructions."],
      ["Which failures of a model call are worth another try?", "Rate limits (429), 408, 5xx and lost connections. Not a bad request, a wrong key or a user's Stop."],
      ["A stream breaks half-way. Can a retry carry on from there?", "No. It is a new answer, so clear what was shown or let the user choose."],
      ["How is a call's cost worked out?", "Tokens in × the input price plus tokens out × the output price, divided by a million."],
      ["Why limit the silence of a stream and not its total time?", "A long answer that keeps arriving is healthy; a long silence is not."]
    ],
    quiz: [
      { q: "An answer ends with FinishReason Length. The best thing to do?", opts: ["show it as it is, since all of it arrived", "send the same call again unchanged", "say it was cut short, or allow more tokens", "treat it as a wrong key and stop"], ans: 2, why: "It hit the limit. The same call would be cut again." },
      { q: "Your package already retries twice. You wrap it in your own loop of three. A dead service gets…", opts: ["up to nine calls", "exactly three calls", "up to five calls", "one call and an error"], ans: 0, why: "Each of your three tries is three tries inside: the first and two more." },
      { q: "The price is 5 in and 20 out for a million tokens (made up). 100,000 in and 10,000 out cost…", opts: ["25.00", "2.50", "7.00", "0.70"], ans: 3, why: "0.50 for the input and 0.20 for the output." },
      { q: "When is GetResponseAsync the better choice?", opts: ["a chat window that a person reads", "a label your code uses to sort a message", "a long essay, shown while it is written", "an answer the user may want to stop"], ans: 1, why: "Code needs the whole answer; there is nobody to show the pieces to." }
    ]
  });

  var ENOUGH = C`var client = new ScriptedClient(messages =>
    $"You asked about {messages[^1].Text}. It has a long history. Many books describe it. Ask me for more.");
int sentences = int.Parse(Console.ReadLine() ?? "1");
`;
  var FITS = C`int[] first = (Console.ReadLine() ?? "").Split(' ').Select(int.Parse).ToArray();
int window = first[0], reserve = first[1];
List<ChatMessage> history = [];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(": ", 2);
    history.Add(new ChatMessage(new ChatRole(parts[0]), parts[1]));
}
`;
  K.add({ tasks: {
    "T3.2-bill": { lesson: "T3.2", title: "The bill", tier: "warm-up", minutes: 12, concepts: ["ai-cost"],
      statement: ["The first line has two prices for a million tokens: input, then output. They are made up. Each later line is `NAME IN OUT`: a feature of the app and the tokens it used today. A service that reported nothing has `-` for both.", "Print `NAME £COST` with four decimal places, or `NAME unknown`. Then print `total £T`, and `N not counted` when N is above 0. Use `decimal`."],
      starter: C`string[] prices = (Console.ReadLine() ?? "").Split(' ');
`,
      examples: [{ stdin: "2.00 10.00\ntitles 12000 900\nchat 480000 61000\nsearch - -", out: "titles £0.0330\nchat £1.5700\nsearch unknown\ntotal £1.6030\n1 not counted" }],
      hidden: [{ stdin: "0.50 1.50\ntags 1000 200", out: "tags £0.0008\ntotal £0.0008" }, { stdin: "3 15\na - -\nb - -", out: "a unknown\nb unknown\ntotal £0.0000\n2 not counted" }],
      rules: [uses(/decimal/, "Money is decimal.")],
      hints: ["decimal inPrice = decimal.Parse(prices[0]), outPrice = decimal.Parse(prices[1]);", "decimal cost = (long.Parse(parts[1]) * inPrice + long.Parse(parts[2]) * outPrice) / 1_000_000m;", "Add up the exact costs and round only when you print: {total:0.0000}."],
      answer: C`string[] prices = (Console.ReadLine() ?? "").Split(' ');
decimal inPrice = decimal.Parse(prices[0]), outPrice = decimal.Parse(prices[1]);
decimal total = 0;
int unknown = 0;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(' ');
    if (parts[1] == "-")
    {
        unknown++;
        Console.WriteLine($"{parts[0]} unknown");
        continue;
    }
    decimal cost = (long.Parse(parts[1]) * inPrice + long.Parse(parts[2]) * outPrice) / 1_000_000m;
    total += cost;
    Console.WriteLine($"{parts[0]} £{cost:0.0000}");
}
Console.WriteLine($"total £{total:0.0000}");
if (unknown > 0) Console.WriteLine($"{unknown} not counted");` },
    "T3.2-enough": { lesson: "T3.2", title: "Enough, thank you", tier: "core", minutes: 20, concepts: ["ai-stream", "ai-limits"],
      statement: ["The first line is S, how many sentences the reader wants. Each later line is a question.", "Stream each answer and leave the stream as soon as the Sth sentence has ended (a piece whose text ends in a full stop). Print what was shown, then `(stopped after P pieces)`; or `(finished)` when the answer ended by itself first. Count only pieces that have text."],
      starter: ENOUGH + LIB_STREAM,
      examples: [{ stdin: "1\nloops\nthe French Revolution", out: "You asked about loops.\n(stopped after 4 pieces)\nYou asked about the French Revolution.\n(stopped after 6 pieces)" }],
      hidden: [{ stdin: "2\nSQL", out: "You asked about SQL. It has a long history.\n(stopped after 9 pieces)" }, { stdin: "9\ntea", out: "You asked about tea. It has a long history. Many books describe it. Ask me for more.\n(finished)" }],
      rules: [uses(/await\s+foreach/, "Read the stream with await foreach."), uses(/GetStreamingResponseAsync\s*\(/, "Use GetStreamingResponseAsync.", "stream")],
      hints: ["string shown = \"\"; int pieces = 0, ended = 0; bool stopped = false; for each question.", "if (update.Text == \"\") continue; shown += update.Text; pieces++; if (update.Text.EndsWith('.')) ended++;", "if (ended == sentences) { stopped = true; break; } — break leaves the loop and ends the request."],
      answer: ENOUGH + C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string shown = "";
    int pieces = 0, ended = 0;
    bool stopped = false;
    await foreach (ChatResponseUpdate update in client.GetStreamingResponseAsync(line))
    {
        if (update.Text == "") continue;
        shown += update.Text;
        pieces++;
        if (update.Text.EndsWith('.')) ended++;
        if (ended == sentences)
        {
            stopped = true;
            break;
        }
    }
    Console.WriteLine(shown);
    Console.WriteLine(stopped ? $"(stopped after {pieces} pieces)" : "(finished)");
}` + LIB_STREAM },
    "T3.2-fits": { lesson: "T3.2", title: "Keep what fits", tier: "stretch", minutes: 25, concepts: ["ai-cost", "ai-chat"],
      statement: ["A long chat must be cut down before it is sent. The first line is `WINDOW RESERVE`: the most tokens the model can take, and how many of those to leave for its answer. The other lines are the messages, `role: text`; the starter reads them into `history`. The first is the system message. Count one word as one token.", "Always keep the system message. Then keep the newest messages, in a row, that still fit in WINDOW − RESERVE. If the oldest one kept is an assistant message, drop it too: an answer without its question confuses a model.", "Print the kept messages in order as `role: text`, then `T tokens, D dropped`."],
      starter: FITS + LIB,
      examples: [{ stdin: "20 6\nsystem: Be brief.\nuser: What is a list?\nassistant: It grows.\nuser: And an array?\nassistant: Its size is fixed.\nuser: Which is faster?", out: "system: Be brief.\nuser: And an array?\nassistant: Its size is fixed.\nuser: Which is faster?\n12 tokens, 2 dropped" }],
      hidden: [{ stdin: "17 6\nsystem: Be brief.\nuser: What is a list?\nassistant: It grows.\nuser: And an array?\nassistant: Its size is fixed.\nuser: Which is faster?", out: "system: Be brief.\nuser: Which is faster?\n5 tokens, 4 dropped" }, { stdin: "100 10\nsystem: Hi.\nuser: a b c", out: "system: Hi.\nuser: a b c\n4 tokens, 0 dropped" }, { stdin: "8 4\nsystem: Be very brief.\nuser: a b c d e", out: "system: Be very brief.\n3 tokens, 1 dropped" }],
      rules: [uses(/ChatRole\.(Assistant|User)|"(assistant|user)"/, "Look at the role of the oldest message kept.")],
      hints: ["int left = window - reserve - Count(history[0]); int start = history.Count;", "while (start > 1 && Count(history[start - 1]) <= left) { start--; left -= Count(history[start]); }", "if (start < history.Count && history[start].Role == ChatRole.Assistant) start++; then keep history[0] and everything from start on."],
      answer: FITS + C`
int left = window - reserve - Count(history[0]);
int start = history.Count;
while (start > 1 && Count(history[start - 1]) <= left)
{
    start--;
    left -= Count(history[start]);
}
if (start < history.Count && history[start].Role == ChatRole.Assistant) start++;

List<ChatMessage> kept = [history[0], .. history.Skip(start)];
foreach (ChatMessage message in kept) Console.WriteLine($"{message.Role}: {message.Text}");
Console.WriteLine($"{kept.Sum(Count)} tokens, {history.Count - kept.Count} dropped");

static int Count(ChatMessage message) => message.Text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;` + LIB }
  } });

  /* ================================================================
     retrieval cards for T3.2
     ================================================================ */
  K.add({ cards: {
    "t3a-finish": { title: "Finished, or cut?", lesson: "T3.2", concepts: ["ai-limits"], kind: "predict",
      vary: function (r) {
        var replies = ["A loop repeats code.", "Yes.", "It depends on the size of the list.", "An array has a fixed size."];
        var a = pick(r, replies), b = pick(r, replies), limit = 2 + r(4);
        return { prompt: "What does this print? The stand-in counts one word as one token.", label: "two replies, at most " + limit + " tokens", params: [],
          src: "IChatClient client = new ScriptedClient(" + JSON.stringify(a) + ", " + JSON.stringify(b) + ");\nvar options = new ChatOptions { MaxOutputTokens = " + limit + " };\nfor (int i = 0; i < 2; i++)\n{\n    ChatResponse response = await client.GetResponseAsync(\"Go on\", options);\n    Console.WriteLine($\"{response.Text} | {response.FinishReason} {response.Usage?.OutputTokenCount}\");\n}" + LIB_STREAM,
          hint: "A reply that fits ends with stop; a longer one is cut at the limit and ends with length." };
      } },
    "t3a-again": { title: "Worth another try?", lesson: "T3.2", concepts: ["ai-limits"], kind: "predict",
      vary: function (r) {
        var pool = [429, 500, 503, 400, 401, 408, 529], codes = [], i;
        for (i = 0; i < 3; i++) codes.push(pick(r, pool));
        return { prompt: "What does this print?", label: "a service that answers " + codes.join(", ") + ", then 200", params: [],
          src: "var answers = new Queue<int>([" + codes.join(", ") + ", 200]);\nfor (int attempt = 1; attempt <= 3; attempt++)\n{\n    int code = answers.Dequeue();\n    Console.Write(code + \" \");\n    if (code == 200) break;\n    if (code is not (408 or 429 or >= 500)) { Console.Write(\"no use \"); break; }\n    if (attempt == 3) Console.Write(\"gave up \");\n}\nConsole.WriteLine($\"| {answers.Count} left\");",
          hint: "408, 429 and 5xx may pass. 400 and 401 will not. There are three tries at most." };
      } },
    "t3a-cost": { title: "The cost of one call", lesson: "T3.2", concepts: ["ai-cost"], kind: "write",
      vary: function (r) {
        var pi = 1 + r(5), po = pi * (3 + r(3));
        function c(ti, to) { return { stdin: ti + " " + to, out: ((ti * pi + to * po) / 1000000).toFixed(4) }; }
        return { prompt: "Read one line: the tokens in and the tokens out. A million tokens cost " + pi + " in and " + po + " out (made-up prices). Print the cost of the call with four decimal places, worked out in `decimal`.",
          label: pi + " in and " + po + " out for a million", params: [String(pi), String(po)],
          starter: "long[] tokens = (Console.ReadLine() ?? \"\").Split(' ').Select(long.Parse).ToArray();\n",
          cases: [c((1 + r(90)) * 1000, (1 + r(20)) * 1000), c(400000, 0), c(100, 700)],
          rules: [uses(/decimal|\dm\b/, "Work in decimal.")],
          hint: "(tokens[0] * IN + tokens[1] * OUT) / 1_000_000m",
          answer: "long[] tokens = (Console.ReadLine() ?? \"\").Split(' ').Select(long.Parse).ToArray();\ndecimal cost = (tokens[0] * " + pi + "m + tokens[1] * " + po + "m) / 1_000_000m;\nConsole.WriteLine($\"{cost:0.0000}\");" };
      } },
    "t3a-stream": { title: "Show it as it comes", lesson: "T3.2", concepts: ["ai-stream"], kind: "write",
      vary: function (r) {
        var end = pick(r, ["done", "end", "finished"]);
        var top = "string reply = Console.ReadLine() ?? \"\";\nIChatClient client = new ScriptedClient(reply);\n";
        function c(t) { return { stdin: t, out: t.split(" ").map(function (w, i) { return "[" + (i ? " " : "") + w + "]"; }).join("") + "\n" + end + ": " + t }; }
        return { prompt: "Ask the client `Go on` and stream the answer. Write each piece that has text at once, as `[PIECE]` on one line. When it ends, print `" + end + ": ` and the whole answer on the next line.",
          label: "pieces, then “" + end + "”", params: [end],
          starter: top + LIB_STREAM,
          cases: [c("A list can grow."), c("Yes."), c("An array has a fixed size.")],
          rules: [uses(/await\s+foreach/, "Read the stream with await foreach.")],
          hint: "await foreach (var update in client.GetStreamingResponseAsync(\"Go on\")) { if (update.Text == \"\") continue; … }",
          answer: top + "string whole = \"\";\nawait foreach (var update in client.GetStreamingResponseAsync(\"Go on\"))\n{\n    if (update.Text == \"\") continue;\n    Console.Write($\"[{update.Text}]\");\n    whole += update.Text;\n}\nConsole.WriteLine();\nConsole.WriteLine($\"" + end + ": {whole}\");" + LIB_STREAM };
      } }
  } });

  /* ================================================================
     T3.3 Answers your program can read
     ================================================================ */
  K.add({ concepts: {
    "ai-structured": { name: "Structured output", lesson: "T3.3", about: "a reply in JSON that fits a C# type, and the schema that asks for it" },
    "ai-check": { name: "Checking a reply", lesson: "T3.3", about: "is it JSON, does it fit the type, are the values allowed?" },
    "ai-repair": { name: "When it does not fit", lesson: "T3.3", about: "ask again with the reason, keep the good part, or hand it to a person" }
  } });

  /* the strict options, and the types most of the listings read */
  var OPTIONS = C`

static class Replies
{
    public static readonly JsonSerializerOptions Options = new(JsonSerializerOptions.Strict)
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        Converters = { new JsonStringEnumConverter<Subject>(allowIntegerValues: false) }
    };
}

enum Subject { Maths, Physics, History }
record Homework(Subject Subject, string Title, int Minutes);`;

  lesson("T3.3", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "\"It's exercise 4B for maths, and it should take about forty minutes!\" A person can use that answer. A program needs a subject, a title and a number.",
        "Searching the sentence for words breaks as soon as the wording changes, and a model's wording does change.",
        "So ask for **JSON** (11.2) that fits a C# type, and turn the reply into an object. That is called **structured output**.",
        "A reply can still be the wrong shape, or have the right shape and wrong values. Most of this lesson is about checking it, and what to do when it fails."
      ] },
      page("Core idea"),
      run("parse", "say the exact form, then deserialise the reply", C`using System.Text.Json;

IChatClient client = new ScriptedClient("""{"subject":"Maths","title":"Exercise 4B","minutes":40}""");

ChatResponse response = await client.GetResponseAsync(
[
    new ChatMessage(ChatRole.System, """
        Take the homework out of the note. Reply with JSON only, in this form:
        {"subject": text, "title": text, "minutes": whole number}
        """),
    new ChatMessage(ChatRole.User, "Maths: exercise 4B, about forty minutes.")
]);
Homework? work = JsonSerializer.Deserialize<Homework>(response.Text, JsonSerializerOptions.Web);
Console.WriteLine($"{work?.Title}, {work?.Minutes + 5} minutes with a break");

record Homework(string Subject, string Title, int Minutes);` + LIB),
      { ul: [
        "The instructions name every key and its type, and say that nothing else may come with it.",
        "`JsonSerializerOptions.Web` matches `minutes` in the JSON to `Minutes` in C#.",
        "Now `Minutes` is an `int`, and the program can add to it."
      ] },
      run("lenient", "it was read without a complaint, and it is no use", C`using System.Text.Json;

string[] replies =
[
    """{"subject":"Maths","title":"Exercise 4B"}""",
    """{"subject":"Sums","title":null,"minutes":-40}"""
];
foreach (string reply in replies)
    Console.WriteLine(JsonSerializer.Deserialize<Homework>(reply, JsonSerializerOptions.Web));

record Homework(string Subject, string Title, int Minutes);`),
      { ul: [
        "The first reply left `minutes` out, and got **0**. The second put null in a `string` that is not nullable, and gave a subject you do not teach.",
        "By default the serialiser forgives. For a reply from a model, it should not."
      ] },
      page("Rules"),
      { table: { head: ["Ask, in this order", "Who checks", "When the answer is no"], rows: [
        ["Did the answer finish?", "`FinishReason` (T3.2)", "`Length`: allow more tokens; the same call would be cut again. `ContentFilter`: there may be no JSON to read"],
        ["Is it JSON?", "`JsonSerializer`", "`JsonException`"],
        ["Does it fit the type?", "`JsonSerializer` with **strict** options", "`JsonException`, naming the property"],
        ["Are the values allowed?", "your own code", "a list of what is wrong"],
        ["Is it true?", "nobody, from the form alone", "compare it with the source, or show it to a person"]
      ] } },
      run("strict", "strict options turn a silent mistake into an exception", C`using System.Text.Json;
using System.Text.Json.Serialization;

string[] replies =
[
    """{"subject":"Maths","title":"Exercise 4B","minutes":40}""",
    """{"subject":"Maths","title":"Exercise 4B"}""",
    """{"subject":"Maths","title":null,"minutes":40}""",
    """{"subject":"Sums","title":"Exercise 4B","minutes":40}""",
    """{"subject":"Maths","title":"Exercise 4B","minutes":"forty"}""",
    """{"subject":"Maths","title":"Exercise 4B","minutes":40,"mood":"keen"}""",
    "Sure! It is maths."
];
foreach (string reply in replies)
{
    try
    {
        Homework? work = JsonSerializer.Deserialize<Homework>(reply, Replies.Options);
        Console.WriteLine($"fits: {work}");
    }
    catch (JsonException e)
    {
        Console.WriteLine($"no: {e.Message}");
    }
}` + OPTIONS),
      { ul: [
        "`JsonSerializerOptions.Strict` came with .NET 10. It refuses a missing constructor parameter, a null where the type allows none, and a property the type does not have.",
        "It also wants the exact case of a name. `PropertyNamingPolicy` says the JSON names are camelCase.",
        "An **enum** is a list of allowed values that the compiler knows. `JsonStringEnumConverter` reads it as text, and `allowIntegerValues: false` refuses a bare number.",
        "The converter has one gap. It takes `\"Physics, History\"` as two values joined, and gives a `Subject` that is on no list; `\"Maths, Physics\"` comes out as `Physics`. `Enum.IsDefined` in your own check finds the first, not the second.",
        "The message names the property, which is worth sending back to the model."
      ] },
      page("Variations"),
      { h: "Let the type write the instructions" },
      run("schema", "a JSON schema made from the record", C`using System.Text.Json;
using System.Text.Json.Schema;
using System.Text.Json.Serialization;

var exporter = new JsonSchemaExporterOptions { TreatNullObliviousAsNonNullable = true };
string schema = Replies.Options.GetJsonSchemaAsNode(typeof(Homework), exporter).ToString();
string instructions = $"Take the homework out of the note. Reply with JSON that fits this schema:\n{schema}";
Console.WriteLine(instructions);` + OPTIONS),
      { ul: [
        "A **JSON schema** is JSON that describes other JSON: its properties, their types, and which must be there.",
        "Made from the record, it can never disagree with it. Add a property and the instructions change too.",
        "It says nothing about 5 to 300 minutes. The type does not know that, so the next check is yours."
      ] },
      { h: "Values your program can use" },
      run("allowed", "a method that lists everything wrong", C`Homework[] all =
[
    new(Subject.Maths, "Exercise 4B", 40),
    new(Subject.History, "  ", 900)
];
foreach (Homework work in all)
{
    List<string> problems = Check(work);
    Console.WriteLine(problems.Count == 0 ? $"use it: {work.Title}" : string.Join("; ", problems));
}

static List<string> Check(Homework work)
{
    List<string> problems = [];
    if (string.IsNullOrWhiteSpace(work.Title)) problems.Add("title must not be empty");
    if (work.Minutes is < 5 or > 300) problems.Add("minutes must be from 5 to 300");
    return problems;
}

enum Subject { Maths, Physics, History }
record Homework(Subject Subject, string Title, int Minutes);`),
      { ul: [ "It lists every problem at once, so one more call can mend them all.", "This is the same check you would make on a form a person filled in (3.6)." ] },
      { h: "Ask again, and say what was wrong" },
      run("again", "a reader with a few tries and a way out", C`using System.Text.Json;
using System.Text.Json.Serialization;

var first = new ScriptedClient(
    """{"subject":"Maths","title":"Exercise 4B","minutes":"forty"}""",
    """{"subject":"Maths","title":"Exercise 4B","minutes":40}""");
Report(await new HomeworkReader(first, tries: 3).ReadAsync("Maths: exercise 4B, about forty minutes."));
Console.WriteLine($"the second call held {first.Calls[1].Count} messages");

var second = new ScriptedClient(messages => "I would rather not.");
Report(await new HomeworkReader(second, tries: 3).ReadAsync("Read chapter 2."));

static void Report(Reading reading)
{
    if (reading.Work is null) Console.WriteLine($"[log] {reading.Problem}");
    Console.WriteLine(reading.Work is null ? "Please fill it in yourself." : $"Added: {reading.Work.Title}");
}

record Reading(Homework? Work, string? Problem);

class HomeworkReader(IChatClient client, int tries)
{
    public async Task<Reading> ReadAsync(string note)
    {
        List<ChatMessage> messages =
        [
            new ChatMessage(ChatRole.System, "Take the homework out of the note. Reply with JSON only: subject, title, minutes."),
            new ChatMessage(ChatRole.User, note)
        ];
        string problem = "";
        for (int attempt = 1; attempt <= tries; attempt++)
        {
            ChatResponse response = await client.GetResponseAsync(messages);
            try
            {
                Homework work = JsonSerializer.Deserialize<Homework>(response.Text, Replies.Options)
                    ?? throw new JsonException("the reply was null");
                if (work.Minutes is >= 5 and <= 300) return new Reading(work, null);
                problem = "minutes must be from 5 to 300";
            }
            catch (JsonException e)
            {
                problem = e.Message;
            }
            messages.AddMessages(response);
            messages.Add(new ChatMessage(ChatRole.User, $"That does not fit: {problem}. Reply again with the JSON only."));
        }
        return new Reading(null, problem);
    }
}` + OPTIONS + LIB),
      { ul: [
        "The second call holds the note, the bad reply and the reason. The reason alone would mean nothing: a model remembers nothing (T3.1).",
        "**Set a number of tries.** Each one costs money and time, and a model that cannot do it will not learn by the tenth.",
        "`Reading` is either the work or the problem. The caller must deal with both, and the way out is plain: a person fills it in. The exact problem goes to the log, not to them.",
        "To stay short it does not look at `FinishReason`. A real one does that first (below)."
      ] },
      { h: "Leave room for \"it does not say\"" },
      run("maybe", "a nullable property is an honest answer", C`using System.Text.Json;

string[] replies =
[
    """{"title":"Essay","due":"2027-03-05"}""",
    """{"title":"Exercise 4B","due":null}"""
];
var options = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
foreach (string reply in replies)
{
    Work work = JsonSerializer.Deserialize<Work>(reply, options)!;
    Console.WriteLine($"{work.Title}: {(work.Due is DateOnly due ? $"due {due:d MMMM}" : "no date in the note")}");
}

record Work(string Title, DateOnly? Due);`),
      { ul: [ "If every property must have a value, a model will make one up. Say in the instructions: \"null when the note does not say\".", "Under strict options the property must still be there, with null in it. So \"it does not say\" and \"it forgot\" stay apart." ] },
      { h: "A list: keep the good rows" },
      run("rows", "one bad row should not lose the others", C`using System.Text.Json;
using System.Text.Json.Serialization;

string reply = """
    {"items":[
      {"subject":"Maths","title":"Exercise 4B","minutes":40},
      {"subject":"Art","title":"Sketch","minutes":30},
      {"subject":"History","title":"Read chapter 2","minutes":25}
    ]}
    """;
Reply list = JsonSerializer.Deserialize<Reply>(reply, Replies.Options)!;
int row = 0;
foreach (JsonElement item in list.Items)
{
    row++;
    try { Console.WriteLine($"row {row}: {item.Deserialize<Homework>(Replies.Options)!.Title}"); }
    catch (JsonException e) { Console.WriteLine($"row {row}: left out, {e.Path}"); }
}

record Reply(List<JsonElement> Items);` + OPTIONS),
      { ul: [ "`JsonElement` holds a piece of JSON that is not read yet. Each row is then read on its own.", "Ask for an **object** with a list inside it. Many services want an object at the top.", "Tell the user what was left out. A list that is quietly short looks complete." ] },
      { h: "Ask where it came from" },
      run("evidence", "a quote can be checked against the source", C`using System.Text.Json;

string note = "Maths: exercise 4B, about forty minutes. Mr Lee says bring a ruler.";
string[] replies =
[
    """{"minutes":40,"quote":"about forty minutes"}""",
    """{"minutes":60,"quote":"it takes an hour"}"""
];
foreach (string reply in replies)
{
    Found found = JsonSerializer.Deserialize<Found>(reply, JsonSerializerOptions.Web)!;
    bool there = note.Contains(found.Quote, StringComparison.OrdinalIgnoreCase);
    Console.WriteLine($"{found.Minutes}: {(there ? "the note says so" : "not in the note, ask a person")}");
}

record Found(int Minutes, string Quote);`),
      { ul: [ "Both replies pass every check of form. Only the note shows that the second was made up.", "A real quote does not prove the number was read properly. It does show a person where to look. T3.11 builds on this.", "An empty quote is \"in\" every note, so refuse that too." ] },
      { h: "Cut off in the middle" },
      run("cutoff", "look at why it ended before you read it", C`using System.Text.Json;

IChatClient client = new ScriptedClient(messages => """{"title": "Exercise 4B", "minutes": 40}""");
foreach (int limit in new[] { 3, 50 })
{
    ChatResponse response = await client.GetResponseAsync("…", new ChatOptions { MaxOutputTokens = limit });
    if (response.FinishReason == ChatFinishReason.Length)
    {
        Console.WriteLine($"cut off at {limit} tokens: allow more");
        continue;
    }
    using JsonDocument json = JsonDocument.Parse(response.Text);
    Console.WriteLine($"{json.RootElement.GetProperty("title")} fits in {limit}");
}` + LIB_FINISH),
      { h: "The real library" },
      cs("Microsoft.Extensions.AI 11.1.0: GetResponseAsync<T>, run in a scratch project with a stand-in", C`using System.ComponentModel;
using Microsoft.Extensions.AI;

var model = new ScriptedClient(
    """{"subject":"Maths","title":"Exercise 4B","minutes":40}""",
    "It is maths, about forty minutes.",
    """{"subject":"Maths"}""");

for (int i = 0; i < 3; i++)
{
    ChatResponse<Homework> response = await model.GetResponseAsync<Homework>("Maths: exercise 4B, about forty minutes.");
    Console.WriteLine(response.TryGetResult(out Homework? work) ? work : "the reply is not a Homework");
}
Console.WriteLine(((ChatResponseFormatJson)model.LastOptions!.ResponseFormat!).Schema);

enum Subject { Maths, Physics, History }
record Homework(Subject Subject, string Title, [property: Description("Whole minutes, 5 to 300")] int Minutes);

class ScriptedClient(params string[] replies) : IChatClient
{
    int next;
    public ChatOptions? LastOptions { get; private set; }

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        LastOptions = options;
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, replies[next++])));
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException();
    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "Homework { Subject = Maths, Title = Exercise 4B, Minutes = 40 }\nthe reply is not a Homework\nHomework { Subject = Maths, Title = , Minutes = 0 }\n{\"$schema\":\"https://json-schema.org/draft/2020-12/schema\",\"type\":\"object\",\"properties\":{\"subject\":{\"type\":\"string\",\"enum\":[\"Maths\",\"Physics\",\"History\"]},\"title\":{\"type\":\"string\"},\"minutes\":{\"description\":\"Whole minutes, 5 to 300\",\"type\":\"integer\"}},\"required\":[\"subject\",\"title\",\"minutes\"]}"),
      { ul: [
        "`GetResponseAsync<Homework>` makes the schema, sends it in `ChatOptions.ResponseFormat`, and gives a `ChatResponse<Homework>`. `TryGetResult` says whether the text could be read; `Result` throws when it could not.",
        "**Look at the third line.** The reply left out `title` and `minutes`, and `TryGetResult` still said yes. It does not use strict options by itself. Pass the ones from Rules, `GetResponseAsync<Homework>(note, Replies.Options)`, and it says no (tried in the same project). They need the enum converter: without it, the good reply is refused as well. The values are still yours to check.",
        "It reads the first JSON value and ignores what follows, such as \"I hope that helps\". Words before the JSON still make it say no.",
        "The `[Description]` text went into the schema, so the model sees it. It is a hint, and nothing enforces it."
      ] },
      page("Under the hood"),
      { ul: [
        "Many services take a schema with the request. While the model writes, they allow only text that can still fit it. PB3.4 shows how a model picks the next token; here some choices are ruled out.",
        "How far that promise goes differs: by service, by model, and by which parts of a schema it knows. An answer that was cut or refused does not fit either. Read the provider's page, and keep your own check.",
        "No service promises that the values are true."
      ] },
      page("Pitfalls"),
      { h: "Asking the text for a property — CS1061" },
      run("pit-text", "Text is a string, whatever is written in it", C`IChatClient client = new ScriptedClient("""{"minutes":40}""");
ChatResponse response = await client.GetResponseAsync("How long?");
Console.WriteLine(response.Text.Minutes);` + LIB),
      "Deserialise it first: `JsonSerializer.Deserialize<Homework>(response.Text, options)`.",
      { h: "Prose round the JSON — JsonException" },
      run("pit-prose", "polite, and unreadable", C`using System.Text.Json;

string reply = """Here you are: {"minutes":40}""";
Reply? work = JsonSerializer.Deserialize<Reply>(reply, JsonSerializerOptions.Web);
Console.WriteLine(work?.Minutes);

record Reply(int Minutes);`),
      "Say \"JSON only\", use the service's schema option when it has one, and catch `JsonException`: that is a reply that does not fit, not a crash.",
      { h: "The reply was the word null — NullReferenceException" },
      run("pit-null", "null is JSON too", C`using System.Text.Json;

Reply work = JsonSerializer.Deserialize<Reply>("null", JsonSerializerOptions.Web)!;
Console.WriteLine(work.Minutes);

record Reply(int Minutes);`),
      "`Deserialize` gave null and the `!` hid the warning (7.8). Use `?? throw new JsonException(\"the reply was null\")`, so one `catch` handles both.",
      { h: "A zero that was never sent" },
      run("pit-zero", "a missing number joins the total as 0", C`using System.Text.Json;

string[] replies = ["""{"minutes":40}""", """{"mins":35}"""];
int total = replies.Sum(r => JsonSerializer.Deserialize<Reply>(r, JsonSerializerOptions.Web)!.Minutes);
Console.WriteLine($"{total} minutes in all");

record Reply(int Minutes);`),
      "It should be 75, or an error. Strict options give the error.",
      { h: "Right form, wrong answer" },
      "`{\"subject\":\"Physics\",\"title\":\"Exercise 4B\",\"minutes\":40}` passes every check here, and the note said maths. Show the user what was read before you save it, and count how often it is wrong (T3.12).",
      page("Choosing"),
      { table: { head: ["When it does not fit", "Good when", "Take care"], rows: [
        ["ask again, with the reason", "the form is wrong; a person is not waiting long", "two or three tries at most"],
        ["keep the good rows", "a list, where each row stands alone", "say how many were left out"],
        ["use a safe default", "a small thing: a colour, a sort order", "never for a date, a mark or money"],
        ["hand it to a person", "it matters, or the tries have run out", "give them the text and the problem"],
        ["do not use a model", "the text has a fixed form already", "`Split`, a regex or a form is exact and free"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** 11.2 JSON; 7.8 nullable types; 7.9 enums; 3.6 checking input; T3.2 `FinishReason`. PB3.7 does the same in Python.", "**Next:** T3.7: a model asks for one of your methods with JSON, and the same checks apply; T3.11 quotes and citations; T3.12 counting wrong answers.", "**Computer Science:** checking that a value is allowed is **validation**; comparing it with the source is **verification**." ] },
      page("Good practice"),
      { ul: [ "One record for each kind of reply, small, with enums for fixed choices.", "Make the schema from the type; never write it twice.", "Keep the raw reply when it fails, so you can see why. Mind what is private in it (T3.9).", "Show what was read, and let the user correct it before it is saved." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Does it fit?*, *Ask again, but not for ever* and *Keep the good cards*." ] },
      page("Quick reference"),
      run("qr", "strict options, one catch", C`using System.Text.Json;

var strict = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
foreach (string reply in new[] { """{"front":"H2O","back":"water"}""", """{"front":"H2O"}""", "null" })
{
    try
    {
        Card card = JsonSerializer.Deserialize<Card>(reply, strict) ?? throw new JsonException("null");
        Console.WriteLine($"{card.Front} = {card.Back}");
    }
    catch (JsonException) { Console.WriteLine("does not fit"); }
}

record Card(string Front, string Back);`),
      { ul: [ "Finished? JSON? Fits the type? Values allowed? Then: is it true?", "`new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }`.", "`options.GetJsonSchemaAsNode(typeof(T))` makes the schema.", "Real library: `await client.GetResponseAsync<T>(messages)`, `TryGetResult(out var value)`, then your own check." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS1061", "a property asked of the reply's text", "Pitfalls"], ["JsonException", "not JSON, or it does not fit the type", "Rules"], ["NullReferenceException", "the reply was null and a ! hid it", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`using System.Text.Json;

var a = JsonSerializer.Deserialize<Reply>("""{"title":"Essay"}""", JsonSerializerOptions.Web);
Console.WriteLine($"{a!.Title} {a.Minutes}");

record Reply(string Title, int Minutes);`, why: "The Web options forgive a missing number and leave its default, 0.", concepts: ["ai-check"] },
        { id: "p2", src: C`using System.Text.Json;

var strict = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
foreach (string reply in new[] { """{"minutes":5}""", """{"minutes":5,"why":"short"}""", """{"Minutes":5}""" })
{
    try { JsonSerializer.Deserialize<Reply>(reply, strict); Console.Write("fits "); }
    catch (JsonException) { Console.Write("no "); }
}
Console.WriteLine();

record Reply(int Minutes);`, why: "Strict options refuse an extra property, and a name in the wrong case.", concepts: ["ai-check"] },
        { id: "p3", src: C`IChatClient client = new ScriptedClient("forty", "40.5", "40", "41");
int calls = 0, minutes = 0;
while (calls < 3)
{
    calls++;
    if (int.TryParse((await client.GetResponseAsync("How long?")).Text, out minutes)) break;
}
Console.WriteLine($"{minutes} after {calls}");` + LIB, why: "\"forty\" and \"40.5\" are not whole numbers; the third reply is.", concepts: ["ai-repair"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so a missing property is refused.", src: C`using System.Text.Json;

var options = new JsonSerializerOptions(JsonSerializerOptions.@@) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
try { Console.WriteLine(JsonSerializer.Deserialize<Reply>("""{"title":"Essay"}""", options)); }
catch (JsonException) { Console.WriteLine("does not fit"); }

record Reply(string Title, int Minutes);`, out: "does not fit", answer: "Strict", concepts: ["ai-check"] },
        { id: "f2", q: "Fill the gap so \"the note does not say\" has a place.", src: C`using System.Text.Json;

Reply work = JsonSerializer.Deserialize<Reply>("""{"title":"Essay","minutes":null}""", JsonSerializerOptions.Web)!;
Console.WriteLine($"{work.Title}: {work.Minutes?.ToString() ?? "not said"}");

record Reply(string Title, @@ Minutes);`, out: "Essay: not said", answer: "int?", concepts: ["ai-structured"] }
      ],
      bug: [
        { id: "b1", q: "It should stop after three tries and print `by hand`.", src: C`IChatClient client = new ScriptedClient("soon", "later", "one day", "30");
int tries = 0;
int minutes;
while (!int.TryParse((await client.GetResponseAsync("How many minutes?")).Text, out minutes))
    tries++;
Console.WriteLine(tries < 3 ? $"{minutes}" : $"{minutes} after {tries} bad replies");` + LIB, out: "by hand", fixedText: "a limit of three", why: "The loop goes on until a reply fits, however long that takes. Count the tries in the loop's condition, and print `by hand` when they run out.", concepts: ["ai-repair"] },
        { id: "b2", q: "A reply of 900 minutes should print `no`.", src: C`using System.Text.Json;

Reply work = JsonSerializer.Deserialize<Reply>("""{"minutes":900}""", JsonSerializerOptions.Web)!;
if (work.Minutes >= 5 || work.Minutes <= 300) Console.WriteLine("ok");
else Console.WriteLine("no");

record Reply(int Minutes);`, out: "no", fixedText: "prints no", why: "Every number is at least 5 or at most 300. Both must hold: `&&`, or `work.Minutes is >= 5 and <= 300`.", concepts: ["ai-check"] }
      ]
    },
    flashcards: [
      ["What is structured output?", "A reply in a set form, usually JSON that fits a type, so a program can read it."],
      ["Name the checks on a reply, in order.", "Did it finish? Is it JSON? Does it fit the type? Are the values allowed? And then: is it true?"],
      ["What do the Web options do with a missing int?", "Leave it at 0 and say nothing."],
      ["What does JsonSerializerOptions.Strict refuse?", "Missing constructor parameters, nulls the type does not allow, unknown properties, repeated properties, and names in the wrong case."],
      ["What goes into the second call when a reply does not fit?", "The original messages, the bad reply, and what was wrong with it."],
      ["Why give a property a nullable type?", "So the model can say \"the text does not say\" and need not make a value up."],
      ["In the real library, does TryGetResult mean the reply is complete?", "No. It means the text could be read as the type; a missing property can still be null or 0."],
      ["What is a JSON schema?", "JSON that describes other JSON: its properties, their types, and which are required."]
    ],
    quiz: [
      { q: "A reply is `{\"title\":\"Essay\"}` and the record is (string Title, int Minutes). With the Web options you get…", opts: ["a JsonException for the missing property", "null in place of the whole object", "an object whose Minutes is 0", "an object whose Minutes is -1"], ans: 2, why: "The default options forgive a missing property. Strict ones do not." },
      { q: "The third try still does not fit. What now?", opts: ["hand the text and the problem to a person", "keep asking until a reply fits the type", "save the object with its missing parts", "raise the temperature and start again"], ans: 0, why: "Tries cost time and money, and there must be a way out." },
      { q: "A reply fits the schema and every range. What do you know?", opts: ["the values are the ones in the note", "the values are ones you can use, true or not", "the model understood the whole note", "no person needs to look at it now"], ans: 1, why: "A check of the form cannot tell a right answer from a wrong one in the same form." },
      { q: "FinishReason is Length and the JSON will not parse. The best next step?", opts: ["tell the model that its JSON was bad", "add the missing brackets in your code", "use the Web options, which forgive more", "allow more output tokens, then ask again"], ans: 3, why: "The JSON was cut off, not wrong. With the same limit it will be cut again." }
    ]
  });

  var PAIRS = C`using System.Text.Json;

int tries = int.Parse(Console.ReadLine() ?? "0");
string word = Console.ReadLine() ?? "";
var replies = new Queue<string>();
string? line;
while ((line = Console.ReadLine()) is not null && line != "") replies.Enqueue(line);
int asked = 0;
IChatClient client = new ScriptedClient(messages =>
    messages.Count != 2 + 2 * asked++ ? "I cannot see what was said before." : replies.Dequeue());
`;
  K.add({ tasks: {
    "T3.3-fit": { lesson: "T3.3", title: "Does it fit?", tier: "warm-up", minutes: 15, concepts: ["ai-check"],
      statement: ["Each line is a model's reply. It should be JSON for a reminder, with a `title` and an `hour` from 0 to 23, and nothing else. Read it with options that start from `JsonSerializerOptions.Strict`.", "Print `TITLE at HOUR` when it can be used. Otherwise print the first of these that is true: `not JSON`, `wrong shape` (a property missing, extra, null or of the wrong type), `empty title`, `no such hour`."],
      starter: C`using System.Text.Json;

`,
      examples: [{ stdin: "{\"title\":\"Revise\",\"hour\":18}\nSure! At six.\n{\"title\":\"Revise\"}\n{\"title\":\"Revise\",\"hour\":25}\n{\"title\":\" \",\"hour\":9}", out: "Revise at 18\nnot JSON\nwrong shape\nno such hour\nempty title" }],
      hidden: [{ stdin: "{\"title\":\"Run\",\"hour\":\"7\"}\n{\"title\":null,\"hour\":7}\n{\"title\":\"Run\",\"hour\":7,\"day\":\"Monday\"}\nnull\n{\"title\":\"Run\",\"hour\":0}", out: "wrong shape\nwrong shape\nwrong shape\nwrong shape\nRun at 0" }, { stdin: "{\"title\":\"\",\"hour\":99}\n{\"title\":\"Run\",\"hour\":7\n[]", out: "empty title\nnot JSON\nwrong shape" }],
      rules: [uses(/JsonSerializerOptions\.Strict/, "Start from JsonSerializerOptions.Strict.")],
      hints: ["var options = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }; record Reminder(string Title, int Hour);", "To tell the two apart: JsonDocument.Parse(line) throws when it is not JSON at all; do that first, in its own try.", "Deserialize gives null for the word null: ?? throw new JsonException() makes it a wrong shape."],
      answer: C`using System.Text.Json;

var options = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
    Console.WriteLine(Judge(line, options));

static string Judge(string reply, JsonSerializerOptions options)
{
    try { using JsonDocument json = JsonDocument.Parse(reply); }
    catch (JsonException) { return "not JSON"; }

    Reminder reminder;
    try { reminder = JsonSerializer.Deserialize<Reminder>(reply, options) ?? throw new JsonException(); }
    catch (JsonException) { return "wrong shape"; }

    if (string.IsNullOrWhiteSpace(reminder.Title)) return "empty title";
    if (reminder.Hour is < 0 or > 23) return "no such hour";
    return $"{reminder.Title} at {reminder.Hour}";
}

record Reminder(string Title, int Hour);` },
    "T3.3-repair": { lesson: "T3.3", title: "Ask again, but not for ever", tier: "core", minutes: 25, concepts: ["ai-repair", "ai-check"],
      statement: ["Ask for a flashcard about a word: JSON with a `front` and a `back`, both not empty, the back at most 40 characters. The first line is how many tries there are, the second is the word. The other lines are the replies the starter's stand-in will give, one a call.", "Send a system message and the word. When a reply does not fit, print `try N: PROBLEM`, add the reply and a user message that says the problem, and ask again. PROBLEM is `not a card` (not JSON, or the wrong shape: catch `JsonException`), `empty side` or `back too long`.", "When one fits, print `FRONT = BACK` and stop. When the tries run out, print `by hand: WORD`. The stand-in complains if the conversation is not sent whole."],
      starter: PAIRS + LIB,
      examples: [{ stdin: "3\nrecursion\nHere is your card!\n{\"front\":\"recursion\",\"back\":\"\"}\n{\"front\":\"recursion\",\"back\":\"a method that calls itself\"}", out: "try 1: not a card\ntry 2: empty side\nrecursion = a method that calls itself" }],
      hidden: [{ stdin: "2\nstack\n{\"front\":\"stack\",\"back\":\"a pile of things where the last one in is the first one out\"}\n{\"front\":\"stack\"}\n{\"front\":\"stack\",\"back\":\"last in, first out\"}", out: "try 1: back too long\ntry 2: not a card\nby hand: stack" }, { stdin: "3\nqueue\n{\"front\":\"queue\",\"back\":\"first in, first out\"}", out: "queue = first in, first out" }, { stdin: "1\nheap\nnull", out: "try 1: not a card\nby hand: heap" }],
      rules: [uses(/AddMessages\s*\(|ChatRole\.Assistant|\.Messages\b/, "Add the bad reply to the conversation before you ask again."), uses(/JsonException/, "Catch JsonException.", "catch")],
      hints: ["List<ChatMessage> messages = [system, new ChatMessage(ChatRole.User, word)]; for (int attempt = 1; attempt <= tries; attempt++) { … }", "Write static string? Problem(string reply, out Card? card): null when the card can be used. It holds the try and catch and the two checks.", "messages.AddMessages(response); messages.Add(new ChatMessage(ChatRole.User, $\"That does not fit: {problem}. JSON only.\"));"],
      answer: PAIRS + C`
List<ChatMessage> messages =
[
    new ChatMessage(ChatRole.System, "Make a flashcard. Reply with JSON only: front, back (at most 40 characters)."),
    new ChatMessage(ChatRole.User, word)
];
Card? card = null;
for (int attempt = 1; attempt <= tries; attempt++)
{
    ChatResponse response = await client.GetResponseAsync(messages);
    string? problem = Problem(response.Text, out card);
    if (problem is null) break;
    Console.WriteLine($"try {attempt}: {problem}");
    card = null;
    messages.AddMessages(response);
    messages.Add(new ChatMessage(ChatRole.User, $"That does not fit: {problem}. Reply again with the JSON only."));
}
Console.WriteLine(card is null ? $"by hand: {word}" : $"{card.Front} = {card.Back}");

static string? Problem(string reply, out Card? card)
{
    var options = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
    card = null;
    try { card = JsonSerializer.Deserialize<Card>(reply, options); }
    catch (JsonException) { }
    if (card is null) return "not a card";
    if (string.IsNullOrWhiteSpace(card.Front) || string.IsNullOrWhiteSpace(card.Back)) return "empty side";
    return card.Back.Length > 40 ? "back too long" : null;
}

record Card(string Front, string Back);` + LIB },
    "T3.3-rows": { lesson: "T3.3", title: "Keep the good cards", tier: "stretch", minutes: 25, concepts: ["ai-repair", "ai-structured"],
      statement: ["The first line is a note. The second is a model's reply: `{\"cards\":[…]}`, where each card has a `front`, a `back` and a `quote` from the note.", "Read the cards one at a time. A card is left out when it is the `wrong shape`, when its `quote is not in the note` (ignoring case), or when a card already kept has the same front, ignoring case (`repeated`). Check in that order.", "Print each kept card as `FRONT = BACK`, and each other one as `card N left out: REASON`, in order. Then `kept K of T`. When the reply itself cannot be read, print only `no cards`."],
      starter: C`using System.Text.Json;

string note = Console.ReadLine() ?? "";
string reply = Console.ReadLine() ?? "";
`,
      examples: [{ stdin: "A stack is last in, first out. A queue is first in, first out.\n{\"cards\":[{\"front\":\"Stack\",\"back\":\"last in, first out\",\"quote\":\"a stack is last in\"},{\"front\":\"Heap\",\"back\":\"a tree\",\"quote\":\"a heap is a tree\"},{\"front\":\"Queue\",\"back\":\"first in, first out\"},{\"front\":\"stack\",\"back\":\"a pile\",\"quote\":\"A stack\"}]}", out: "Stack = last in, first out\ncard 2 left out: quote is not in the note\ncard 3 left out: wrong shape\ncard 4 left out: repeated\nkept 1 of 4" }],
      hidden: [{ stdin: "Tea is hot.\nHere are some cards.", out: "no cards" }, { stdin: "Tea is hot.\n{\"cards\":[]}", out: "kept 0 of 0" }, { stdin: "Tea is hot.\n{\"cards\":[7,{\"front\":\"Tea\",\"back\":\"hot\",\"quote\":\"TEA IS\"},null]}", out: "card 1 left out: wrong shape\nTea = hot\ncard 3 left out: wrong shape\nkept 1 of 3" }],
      rules: [uses(/JsonElement|EnumerateArray|JsonArray/, "Read the rows as JsonElement first, so one bad row does not lose the rest.")],
      hints: ["record Reply(List<JsonElement> Cards); record Card(string Front, string Back, string Quote); and the strict options with camelCase names.", "foreach (JsonElement row in reply.Cards) { try { card = row.Deserialize<Card>(options); } catch (JsonException) { } … }", "var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase); a card is repeated when seen.Add(card.Front) is false. Add only after the quote was found."],
      answer: C`using System.Text.Json;

string note = Console.ReadLine() ?? "";
string reply = Console.ReadLine() ?? "";
var options = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

Reply? all = null;
try { all = JsonSerializer.Deserialize<Reply>(reply, options); }
catch (JsonException) { }
if (all is null)
{
    Console.WriteLine("no cards");
    return;
}
var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
int number = 0;
foreach (JsonElement row in all.Cards)
{
    number++;
    Card? card = null;
    try { card = row.Deserialize<Card>(options); }
    catch (JsonException) { }
    string? reason = card is null ? "wrong shape"
        : !note.Contains(card.Quote, StringComparison.OrdinalIgnoreCase) ? "quote is not in the note"
        : !seen.Add(card.Front) ? "repeated"
        : null;
    Console.WriteLine(reason is null ? $"{card!.Front} = {card.Back}" : $"card {number} left out: {reason}");
}
Console.WriteLine($"kept {seen.Count} of {all.Cards.Count}");

record Reply(List<JsonElement> Cards);
record Card(string Front, string Back, string Quote);` }
  } });

  /* ================================================================
     retrieval cards for T3.3
     ================================================================ */
  K.add({ cards: {
    "t3a-type": { title: "The type the reply fits", lesson: "T3.3", concepts: ["ai-structured"], kind: "write",
      vary: function (r) {
        var k = pick(r, [["Title", "Steps", "Minutes"], ["Topic", "Links", "Marks"], ["Name", "Tasks", "Days"]]), c = k.map(function (x) { return x.toLowerCase(); });
        var n = 5 + r(60), a = pick(r, ["Essay", "Graphs", "Loops"]);
        var top = "using System.Text.Json;\n\nvar strict = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    Reply reply = JsonSerializer.Deserialize<Reply>(line, strict)!;\n    Console.WriteLine($\"{reply." + k[0] + "}: {reply." + k[1] + ".Count()}, {reply." + k[2] + "?.ToString() ?? \"not said\"}\");\n}\n\n";
        function j(t, list, m) { var o = {}; o[c[0]] = t; o[c[1]] = list; o[c[2]] = m; return JSON.stringify(o); }
        return { prompt: "Each line is a model's reply, such as `" + j(a, ["one", "two"], n) + "`. `" + c[2] + "` is a whole number, or `null` when the text did not say. Write the record `Reply` that these replies fit.",
          label: c.join(", "), params: [c[0]],
          starter: top + "record Reply();",
          cases: [{ stdin: j(a, ["one", "two"], n), out: a + ": 2, " + n }, { stdin: [j(a, [], null), j("Trees", ["one"], 0)].join("\n"), out: a + ": 0, not said\nTrees: 1, 0" }],
          rules: [],
          hint: "One parameter for each property, in PascalCase: a string, an array of strings, and a number that can be null.",
          answer: top + "record Reply(string " + k[0] + ", string[] " + k[1] + ", int? " + k[2] + ");" };
      } },
    "t3a-fit": { title: "Which replies fit?", lesson: "T3.3", concepts: ["ai-check"], kind: "predict",
      vary: function (r) {
        var pool = ["{\"title\":\"Essay\",\"hour\":9}", "{\"title\":\"Essay\"}", "{\"title\":null,\"hour\":9}", "{\"title\":\"Essay\",\"hour\":\"nine\"}", "{\"title\":\"Essay\",\"hour\":9,\"day\":1}", "{\"hour\":9,\"title\":\"Essay\"}", "Essay at nine", "{\"title\":\"\",\"hour\":99}"], picks = [];
        while (picks.length < 4) { var p = pick(r, pool); if (picks.indexOf(p) < 0) picks.push(p); }
        return { prompt: "What does this print?", label: "four replies, strict options", params: [],
          src: "using System.Text.Json;\n\nvar strict = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };\nstring[] replies =\n[\n" + picks.map(function (p) { return "    \"\"\"" + p + "\"\"\""; }).join(",\n") + "\n];\nforeach (string reply in replies)\n{\n    try { JsonSerializer.Deserialize<Reminder>(reply, strict); Console.Write(\"fits \"); }\n    catch (JsonException) { Console.Write(\"no \"); }\n}\nConsole.WriteLine();\n\nrecord Reminder(string Title, int Hour);",
          hint: "Strict: every property there, none extra, no null, the right types. The order does not matter, and neither does whether the value makes sense." };
      } },
    "t3a-values": { title: "Fits, but can you use it?", lesson: "T3.3", concepts: ["ai-check"], kind: "write",
      vary: function (r) {
        var k = pick(r, [["Minutes", "minutes", 5, 300], ["Marks", "marks", 0, 90], ["Year", "year", 1900, 2100], ["Age", "age", 11, 19]]), lo = k[2], hi = k[3];
        var top = "using System.Text.Json;\n\nvar strict = new JsonSerializerOptions(JsonSerializerOptions.Strict) { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };\n";
        var rec = "\n\nrecord Reply(int " + k[0] + ");";
        function j(v) { return "{\"" + k[1] + "\":" + v + "}"; }
        function o(v) { return v >= lo && v <= hi ? "use " + v : "out of range"; }
        var a = lo + 1 + r(hi - lo - 1), b = hi + 1 + r(50);
        return { prompt: "Each line is a reply. Read it as a `Reply` with the strict options. Print `use N` when its number is from " + lo + " to " + hi + ", `out of range` when it is not, and `no` when it does not fit the type.",
          label: k[1] + " from " + lo + " to " + hi, params: [k[1], String(lo), String(hi)],
          starter: top + rec,
          cases: [{ stdin: [j(a), j(b), "about " + a].join("\n"), out: [o(a), o(b), "no"].join("\n") }, { stdin: [j(lo), j(hi), j(lo - 1), "{}"].join("\n"), out: [o(lo), o(hi), o(lo - 1), "no"].join("\n") }],
          rules: [uses(/JsonException|\bcatch\b/, "Catch JsonException.")],
          hint: "try { Reply? reply = JsonSerializer.Deserialize<Reply>(line, strict); … } catch (JsonException) { … }",
          answer: top + "string? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n{\n    try\n    {\n        Reply reply = JsonSerializer.Deserialize<Reply>(line, strict) ?? throw new JsonException();\n        Console.WriteLine(reply." + k[0] + " is >= " + lo + " and <= " + hi + " ? $\"use {reply." + k[0] + "}\" : \"out of range\");\n    }\n    catch (JsonException)\n    {\n        Console.WriteLine(\"no\");\n    }\n}" + rec };
      } },
    "t3a-tries": { title: "How many calls?", lesson: "T3.3", concepts: ["ai-repair"], kind: "predict",
      vary: function (r) {
        var bad = ["soon", "forty", "4.5", "-3", "900"], good = 10 + r(80), n = r(4), tries = 2 + r(2), rep = [], i;
        for (i = 0; i < n; i++) rep.push(pick(r, bad));
        rep.push(String(good));
        return { prompt: "What does this print?", label: n + " bad repl" + (n === 1 ? "y" : "ies") + ", " + tries + " tries", params: [],
          src: "var client = new ScriptedClient(" + rep.map(function (x) { return JSON.stringify(x); }).join(", ") + ");\nint? minutes = null;\nfor (int attempt = 1; attempt <= " + tries + " && minutes is null; attempt++)\n{\n    ChatResponse response = await client.GetResponseAsync(\"How many minutes?\");\n    if (int.TryParse(response.Text, out int n) && n is >= 5 and <= 300) minutes = n;\n}\nConsole.WriteLine(minutes is null ? $\"by hand after {client.Calls.Count}\" : $\"{minutes} after {client.Calls.Count}\");" + LIB,
          hint: "A reply counts only when it is a whole number from 5 to 300. The loop ends at the first good one, or when the tries run out." };
      } }
  } });
})();
