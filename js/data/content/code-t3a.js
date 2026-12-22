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
   and Contents (a message's parts; T3C's tools need them). A task's rules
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
        "The code above the small library is what you would write with the real package. The real interface also has `GetStreamingResponseAsync` (T3.2), `GetService` and `Dispose`."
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
        "It never goes in a `.cs` file, in `appsettings.json` or in Git. In development it lives in **user secrets**, a file outside the project (T1.22). On a server it is an environment variable.",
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
        "One line names the provider. The packages are `Anthropic` for the first and `Microsoft.Extensions.AI.OpenAI` for the second; both were checked against their documentation in December 2026.",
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
Console.WriteLine($"{history.Count}: {history[1].Role} {history[1].Text}");` + LIB, out: "2: assistant Hello, Ada.", answer: "AddMessages", concepts: ["ai-chat"] }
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
      statement: ["Hold a conversation. It begins with the system message `You are a study partner.` Each line is something the person says: send the whole history, print the answer, and keep both.", "Two lines are commands and are not sent. `/new` forgets the conversation but keeps the system message, and prints `(new chat)`. `/undo` removes the last question and its answer, and prints `(N messages)`: how many are left. With nothing to undo, it leaves the list alone.", "The starter's stand-in repeats what it has been told, and complains when its own answers are missing."],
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
      statement: ["Asking the same thing twice costs twice. Write `RememberingClient`, a wrapper that takes an `IChatClient` and is one: the first time it sees a list of messages it asks the inner client and keeps the response. When the same list comes again, it gives back what it kept.", "Two lists are the same when every role and every text is the same, in order. The starter reads lines of `INSTRUCTIONS|QUESTION` and prints the answer with how many calls reached the model. A call that fails must not be kept."],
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
})();
