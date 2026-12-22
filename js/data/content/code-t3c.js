/* Kurenai OS — data/content/code-t3c.js
   Code · T3 · Part C · Models that use tools, T3.7–T3.9 (docs/code-plan.md §3.3), in the app
   on the FULL runtime (where: "sandbox", invariant 105), nullable on.

   Tools and the calling loop (T3.7), Approval before anything changes (T3.8),
   Untrusted text, privacy and logs (T3.9), and the part's Rider project, A
   tool-calling assistant (rp-t3c-assistant; its files come from
   tools/code-projects/tool-assistant/).

   THE SMALL LIBRARY here follows T3A's rules (see the top of code-t3a.js):
   the SAME NAMES as Microsoft.Extensions.AI 11.1.0, at the end of each
   program, taken off by mine() before a task's rules are tested. It has what
   T3A's leaves out, a message's Contents:

     lib({})               T3.7: TextContent, FunctionCallContent,
                           FunctionResultContent, AIFunctionFactory, AIFunction,
                           AIFunctionArguments, ChatOptions.Tools, ChatRole.Tool
     lib({ schema: 1 })    + AIFunction.JsonSchema and [Description]
     lib({ loop: 1 })      + FunctionInvokingChatClient, with
                           MaximumIterationsPerRequest, IncludeDetailedErrors,
                           FunctionInvoker and FunctionInvocationContext
     lib({ approve: 1 })   + ApprovalRequiredAIFunction (and the loop),
                           ToolApprovalRequestContent, ToolApprovalResponseContent

   ScriptedClient plays replies as T3A's does. A reply is a text, or
   Reply.Ask("tool", ("name", value), …), and .Ask again for a second call in
   the same turn. The calls get the ids call_1, call_2, … and their arguments
   are JsonElements, as a real provider's are. Like a provider, it refuses
   (HttpRequestException, 400) a request that holds a call with no result
   after it. Every program here (two variations of each card) was also run on
   the real package: the small library taken off, ScriptedClient and Reply put
   back, a wrapper made a DelegatingChatClient. Same output.

   Left out: streaming, ToolMode, AdditionalTools, TerminateOnUnknownCalls,
   Terminate, MaximumConsecutiveErrorsPerRequest (the real loop throws at the
   fourth turn in a row whose tools failed), Usage, and RequiresConfirmation
   (experimental in 11.1.0).            */
(function () {
  "use strict";
  var K = window.KOS_CODE;
  var C = String.raw;
  function run(id, cap, src, o) {
    o = typeof o === "string" ? { stdin: o } : (o || {});
    var r = { id: id, cap: cap, src: src, stdin: o.stdin || "" };
    if (o.fails) r.fails = true;
    if (o.fs) r.fs = o.fs;
    return { run: r };
  }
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
    var a = o.approve, l = o.loop || a, d = o.schema;
    return C`

// ---- a small library: the same names as Microsoft.Extensions.AI ----
interface IChatClient
{
    Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default);
}

readonly record struct ChatRole(string Value)
{
    public static ChatRole System => new("system");
    public static ChatRole User => new("user");
    public static ChatRole Assistant => new("assistant");
    public static ChatRole Tool => new("tool");
    public override string ToString() => Value;
}

readonly record struct ChatFinishReason(string Value)
{
    public static ChatFinishReason Stop => new("stop");
    public static ChatFinishReason ToolCalls => new("tool_calls");
    public override string ToString() => Value;
}

class AIContent;

class TextContent(string? text) : AIContent
{
    public string Text { get; set; } = text ?? "";
}

class ToolCallContent(string callId) : AIContent
{
    public string CallId { get; } = callId;
}

class FunctionCallContent(string callId, string name, IDictionary<string, object?>? arguments = null) : ToolCallContent(callId)
{
    public string Name { get; } = name;
    public IDictionary<string, object?>? Arguments { get; set; } = arguments;
}

class FunctionResultContent(string callId, object? result) : AIContent
{
    public string CallId { get; } = callId;
    public object? Result { get; set; } = result;
    public Exception? Exception { get; set; }
}
` + (a ? C`
class ToolApprovalRequestContent(string requestId, ToolCallContent toolCall) : AIContent
{
    public string RequestId { get; } = requestId;
    public ToolCallContent ToolCall { get; } = toolCall;
    public ToolApprovalResponseContent CreateResponse(bool approved, string? reason = null) => new(RequestId, approved, ToolCall) { Reason = reason };
}

class ToolApprovalResponseContent(string requestId, bool approved, ToolCallContent toolCall) : AIContent
{
    public string RequestId { get; } = requestId;
    public bool Approved { get; } = approved;
    public ToolCallContent ToolCall { get; } = toolCall;
    public string? Reason { get; set; }
}
` : "") + C`
class ChatMessage(ChatRole role, IList<AIContent>? contents)
{
    public ChatMessage(ChatRole role, string? text) : this(role, text is null ? [] : [new TextContent(text)]) { }
    public ChatRole Role { get; set; } = role;
    public IList<AIContent> Contents { get; set; } = contents ?? [];
    public string Text => string.Concat(Contents.OfType<TextContent>().Select(c => c.Text));
    public override string ToString() => Text;
}

class ChatOptions
{
    public IList<AITool>? Tools { get; set; }
}

class ChatResponse(IList<ChatMessage>? messages)
{
    public ChatResponse(ChatMessage message) : this([message]) { }
    public IList<ChatMessage> Messages { get; } = messages ?? [];
    public ChatFinishReason? FinishReason { get; set; }
    public string Text => string.Join('\n', Messages.Select(m => m.Text).Where(text => text != ""));
    public override string ToString() => Text;
}

abstract class AITool
{
    public virtual string Name => GetType().Name;
    public virtual string Description => "";
}

abstract class AIFunction : AITool
{` + (d ? C`
    public virtual System.Text.Json.JsonElement JsonSchema => default;` : "") + C`
    public abstract ValueTask<object?> InvokeAsync(AIFunctionArguments? arguments = null, CancellationToken cancellationToken = default);
}

class AIFunctionArguments : Dictionary<string, object?>
{
    public AIFunctionArguments() { }
    public AIFunctionArguments(IDictionary<string, object?>? arguments) : base(arguments ?? new Dictionary<string, object?>()) { }
}
` + (a ? C`
class ApprovalRequiredAIFunction(AIFunction inner) : AIFunction   // a mark on a tool: it stops nothing by itself
{
    public override string Name => inner.Name;
    public override string Description => inner.Description;
    public override ValueTask<object?> InvokeAsync(AIFunctionArguments? arguments = null, CancellationToken cancellationToken = default) => inner.InvokeAsync(arguments, cancellationToken);
}
` : "") + C`
static class AIFunctionFactory
{
    static readonly System.Text.Json.JsonSerializerOptions Json = new(System.Text.Json.JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull,
        Converters = { new System.Text.Json.Serialization.JsonStringEnumConverter() }
    };

    public static AIFunction Create(Delegate method, string? name = null, string? description = null) => new MethodTool(method, name ?? method.Method.Name, description ?? "");

    class MethodTool(Delegate method, string name, string description) : AIFunction
    {
        public override string Name => name;
        public override string Description => description;
` + (d ? C`        public override System.Text.Json.JsonElement JsonSchema => System.Text.Json.JsonSerializer.SerializeToElement(new
        {
            type = "object",
            properties = method.Method.GetParameters().ToDictionary(p => p.Name!, Describe),
            required = method.Method.GetParameters().Where(p => !p.HasDefaultValue).Select(p => p.Name)
        });

        static System.Text.Json.Nodes.JsonNode Describe(System.Reflection.ParameterInfo parameter)
        {
            var schema = new System.Text.Json.Nodes.JsonObject();
            var about = (System.ComponentModel.DescriptionAttribute?)Attribute.GetCustomAttribute(parameter, typeof(System.ComponentModel.DescriptionAttribute));
            if (about is not null) schema["description"] = about.Description;
            var strict = new System.Text.Json.JsonSerializerOptions(Json) { NumberHandling = default, TypeInfoResolver = new System.Text.Json.Serialization.Metadata.DefaultJsonTypeInfoResolver() };
            var made = (System.Text.Json.Nodes.JsonObject)System.Text.Json.Schema.JsonSchemaExporter.GetJsonSchemaAsNode(strict, parameter.ParameterType, new() { TreatNullObliviousAsNonNullable = true });
            if (parameter.ParameterType == typeof(string)) made["type"] = "string";
            if (parameter.ParameterType.IsEnum) schema["type"] = "string";
            foreach (var (key, value) in made) schema[key] = value?.DeepClone();
            if (parameter.HasDefaultValue) schema["default"] = System.Text.Json.JsonSerializer.SerializeToNode(parameter.DefaultValue, Json);
            return schema;
        }

` : "") + C`        public override async ValueTask<object?> InvokeAsync(AIFunctionArguments? arguments = null, CancellationToken cancellationToken = default)
        {
            var values = method.Method.GetParameters().Select(p =>
            {
                if (p.ParameterType == typeof(CancellationToken)) return cancellationToken;
                if (arguments is not null && arguments.TryGetValue(p.Name!, out object? value))
                    return System.Text.Json.JsonSerializer.Deserialize(System.Text.Json.JsonSerializer.SerializeToElement(value), p.ParameterType, Json);
                return p.HasDefaultValue ? p.DefaultValue
                    : throw new ArgumentException($"The arguments dictionary is missing a value for the required parameter '{p.Name}'.", nameof(arguments));
            }).ToArray();
            object? result = method.Method.Invoke(method.Target, System.Reflection.BindingFlags.DoNotWrapExceptions, null, values, null);
            if (result is Task task)
            {
                await task;
                result = task.GetType().GetProperty("Result")?.GetValue(task);
            }
            bool nothing = method.Method.ReturnType == typeof(void) || method.Method.ReturnType == typeof(Task);
            return nothing ? null : System.Text.Json.JsonSerializer.SerializeToElement(result, Json);
        }
    }
}
` + (l ? LOOP(a) : "") + C`
static class ChatExtensions
{
    public static Task<ChatResponse> GetResponseAsync(this IChatClient client, string text, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => client.GetResponseAsync([new ChatMessage(ChatRole.User, text)], options, cancellationToken);

    public static void AddMessages(this IList<ChatMessage> list, ChatResponse response)
    {
        foreach (ChatMessage message in response.Messages) list.Add(message);
    }
}

// a stand-in for a model: it plays a script, or follows one rule; a reply is a text, or asks for tools
record Reply(string? Text, params (string Tool, (string Name, object? Value)[] Arguments)[] Calls)
{
    public static implicit operator Reply(string text) => new(text);
    public static Reply Ask(string tool, params (string Name, object? Value)[] arguments) => new(null, (tool, arguments));
    public Reply And(string tool, params (string Name, object? Value)[] arguments) => new(Text, [.. Calls, (tool, arguments)]);
}

class ScriptedClient(Func<IReadOnlyList<ChatMessage>, Reply> answer) : IChatClient
{
    public ScriptedClient(params Reply[] replies) : this(Play(new Queue<Reply>(replies))) { }
    static Func<IReadOnlyList<ChatMessage>, Reply> Play(Queue<Reply> script) => _ => script.Dequeue();

    int asked;
    public List<IReadOnlyList<ChatMessage>> Calls { get; } = [];
    public List<string[]> Offered { get; } = [];   // the names of the tools, call by call

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        List<ChatMessage> sent = [.. messages];
        Calls.Add(sent);
        Offered.Add([.. (options?.Tools ?? []).Select(tool => tool.Name)]);
        for (int i = 0; i < sent.Count; i++)
            foreach (FunctionCallContent call in sent[i].Contents.OfType<FunctionCallContent>())
                if (!sent.Skip(i + 1).SelectMany(m => m.Contents).OfType<FunctionResultContent>().Any(r => r.CallId == call.CallId))
                    throw new HttpRequestException($"400: {call.CallId} has no result.", null, System.Net.HttpStatusCode.BadRequest);
        Reply reply = answer(sent);
        List<AIContent> contents = reply.Text is null ? [] : [new TextContent(reply.Text)];
        foreach (var (tool, arguments) in reply.Calls)
            contents.Add(new FunctionCallContent($"call_{++asked}", tool, arguments.ToDictionary(x => x.Name, x => (object?)System.Text.Json.JsonSerializer.SerializeToElement(x.Value))));
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, contents))
        {
            FinishReason = reply.Calls.Length > 0 ? ChatFinishReason.ToolCalls : ChatFinishReason.Stop
        });
    }
}
// ---- end of the small library ----`;
  }

  /* the library's own loop; with approval, the calls that wait for a yes */
  function LOOP(a) {
    return C`
class FunctionInvocationContext
{
    public required AIFunction Function { get; set; }
    public required AIFunctionArguments Arguments { get; set; }
    public required FunctionCallContent CallContent { get; set; }
    public int Iteration { get; set; }
}

// asks the model, runs the tools it asks for, sends the results back, and again until it answers
class FunctionInvokingChatClient(IChatClient inner) : IChatClient
{
    public int MaximumIterationsPerRequest { get; set; } = 40;
    public bool IncludeDetailedErrors { get; set; }
    public Func<FunctionInvocationContext, CancellationToken, ValueTask<object?>>? FunctionInvoker { get; set; }

    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        List<ChatMessage> sent = [.. messages], made = [];` + (a ? C`
        await RunAnsweredAsync();` : "") + C`
        for (int turn = 0; ; turn++)
        {
            bool last = turn == MaximumIterationsPerRequest;   // the last time it is offered no tools
            ChatResponse response = await inner.GetResponseAsync(sent, last ? new ChatOptions() : options, cancellationToken);
            made.AddRange(response.Messages);
            List<FunctionCallContent> calls = [.. response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>()];
            if (calls.Count == 0 || last) return new ChatResponse(made) { FinishReason = response.FinishReason };` + (a ? C`
            if (calls.Any(call => Find(call.Name) is ApprovalRequiredAIFunction))
            {
                foreach (ChatMessage message in response.Messages)
                    message.Contents = [.. message.Contents.Select(c => c is FunctionCallContent call ? new ToolApprovalRequestContent("ficc_" + call.CallId, call) : c)];
                return new ChatResponse(made) { FinishReason = response.FinishReason };
            }` : "") + C`
            sent.AddRange(response.Messages);
            await RunAsync(calls, turn);
        }

        AIFunction? Find(string name) => options?.Tools?.OfType<AIFunction>().FirstOrDefault(tool => tool.Name == name);

        async Task RunAsync(List<FunctionCallContent> calls, int turn)
        {
            var results = new ChatMessage(ChatRole.Tool, []);
            foreach (FunctionCallContent call in calls) results.Contents.Add(await RunOneAsync(call, turn));
            sent.Add(results);
            made.Add(results);
        }

        async Task<FunctionResultContent> RunOneAsync(FunctionCallContent call, int turn)
        {
            if (Find(call.Name) is not { } tool) return new FunctionResultContent(call.CallId, $"Error: Requested function \"{call.Name}\" not found.");
            var context = new FunctionInvocationContext { Function = tool, Arguments = new(call.Arguments), CallContent = call, Iteration = turn };
            try
            {
                object? result = FunctionInvoker is null ? await tool.InvokeAsync(context.Arguments, cancellationToken) : await FunctionInvoker(context, cancellationToken);
                return new FunctionResultContent(call.CallId, result ?? "Success: Function completed.");
            }
            catch (Exception e) when (e is not OperationCanceledException || !cancellationToken.IsCancellationRequested)
            {
                return new FunctionResultContent(call.CallId, "Error: Function failed." + (IncludeDetailedErrors ? $" Exception: {e.Message}" : "")) { Exception = e };
            }
        }` + (a ? C`

        async Task RunAnsweredAsync()   // the yes and no answers that came in with the messages
        {
            var done = sent.SelectMany(m => m.Contents).OfType<FunctionResultContent>().Select(r => r.CallId).ToHashSet();
            List<ToolApprovalResponseContent> answers = [.. sent.SelectMany(m => m.Contents).OfType<ToolApprovalResponseContent>().Where(r => !done.Contains(r.ToolCall.CallId))];
            string open = string.Join(", ", sent.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>()
                .Where(r => !done.Contains(r.ToolCall.CallId) && answers.All(a => a.RequestId != r.RequestId)).Select(r => $"'{r.ToolCall.CallId}'"));
            if (open != "") throw new InvalidOperationException($"ToolApprovalRequestContent found with FunctionCall.CallId(s) {open} that have no matching ToolApprovalResponseContent.");
            if (answers.Count == 0) return;
            sent = [.. sent.Select(m => new ChatMessage(m.Role, [.. m.Contents.Where(c => !Open(c))])).Where(m => m.Contents.Count > 0)];
            answers = [.. answers.OrderBy(a => a.Approved)];   // the refused ones first
            var asked = new ChatMessage(ChatRole.Assistant, [.. answers.Select(a => a.ToolCall)]);
            sent.Add(asked);
            made.Add(asked);
            if (answers.Any(a => !a.Approved))
            {
                var refused = new ChatMessage(ChatRole.Tool, [.. answers.Where(a => !a.Approved).Select(a =>
                    new FunctionResultContent(a.ToolCall.CallId, "Tool call invocation rejected." + (string.IsNullOrWhiteSpace(a.Reason) ? "" : " " + a.Reason)))]);
                sent.Add(refused);
                made.Add(refused);
            }
            List<FunctionCallContent> approved = [.. answers.Where(a => a.Approved).Select(a => (FunctionCallContent)a.ToolCall)];
            if (approved.Count > 0) await RunAsync(approved, 0);

            bool Open(AIContent c) => c is ToolApprovalRequestContent q && !done.Contains(q.ToolCall.CallId) || c is ToolApprovalResponseContent a && !done.Contains(a.ToolCall.CallId);
        }` : "") + C`
    }
}
`;
  }
  var LIB = lib({});
  var LIB_SCHEMA = lib({ schema: 1 });
  var LIB_LOOP = lib({ loop: 1 });
  var LIB_APPROVE = lib({ approve: 1 });
  if (window.__T3C) window.__T3C({ LIB: LIB, LIB_SCHEMA: LIB_SCHEMA, LIB_LOOP: LIB_LOOP, LIB_APPROVE: LIB_APPROVE });

  /* ================================================================
     T3.7 Tools and the calling loop
     ================================================================ */
  K.add({ concepts: {
    "ai-tools": { name: "Offering a tool", lesson: "T3.7", about: "a method with a name, a description and typed parameters" },
    "ai-tool-loop": { name: "The calling loop", lesson: "T3.7", about: "run what is asked, send the result back, ask again, stop at a limit" },
    "ai-tool-errors": { name: "When a tool call goes wrong", lesson: "T3.7", about: "every bad call gets an answer the model can read" }
  } });

  var GETHOMEWORK = C`
static string GetHomework(string subject) => subject switch
{
    "maths" => "Exercise 4B, due on Thursday",
    "history" => "Read chapter 2, due on Monday",
    _ => $"No homework is set for {subject}."
};`;
  /* the loop, written out: shown once in the core idea and used again after it */
  var ASK = C`
static async Task<string> AskAsync(IChatClient client, List<ChatMessage> messages, ChatOptions options, int limit = 5)
{
    for (int turn = 1; turn <= limit; turn++)
    {
        ChatResponse response = await client.GetResponseAsync(messages, options);
        messages.AddMessages(response);
        List<FunctionCallContent> calls = [.. response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>()];
        if (calls.Count == 0) return response.Text;

        List<AIContent> results = [];
        foreach (FunctionCallContent call in calls)
            results.Add(new FunctionResultContent(call.CallId, await RunAsync(call, options)));
        messages.Add(new ChatMessage(ChatRole.Tool, results));
    }
    return "I could not finish that. Please ask in another way.";
}
`;
  var RUNPLAIN = C`
static async Task<object?> RunAsync(FunctionCallContent call, ChatOptions options)
{
    AIFunction tool = options.Tools!.OfType<AIFunction>().First(t => t.Name == call.Name);
    return await tool.InvokeAsync(new AIFunctionArguments(call.Arguments));
}
`;

  lesson("T3.7", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "A model knows the text it is sent, and what it learnt in training. It does not know today's homework, and it cannot look.",
        "You could send the whole list with every question. That costs tokens, and most of it is not needed.",
        "Instead, offer it a **tool**: one of your own methods, with a name and a description. When it needs the homework, it answers with a request: *please run `get_homework` for maths*.",
        "**The model never runs anything.** It writes a request. Your program reads it, decides, runs the method and sends the result back. The model then writes its answer from the result."
      ] },
      call("info", "The model here is a stand-in", [
        "As in T3.1, each program ends with a small library of the real names and a `ScriptedClient`, which plays replies written beforehand.",
        "New here: a reply can ask for a tool. `Reply.Ask(\"get_homework\", (\"subject\", \"maths\"))` is such a reply. `Reply` belongs to the stand-in; everything else has the real package's names.",
        "PB3.7 has the same loop in Python. You do not need it first."
      ]),
      page("Core idea"),
      run("ask", "the model answers with a request; nothing has run yet", C`AIFunction homework = AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject, and when it is due.");
var options = new ChatOptions { Tools = [homework] };

IChatClient client = new ScriptedClient(Reply.Ask("get_homework", ("subject", "maths")));
ChatResponse response = await client.GetResponseAsync("What is my maths homework?", options);

Console.WriteLine($"{response.FinishReason}, text: \"{response.Text}\"");
foreach (FunctionCallContent call in response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>())
    Console.WriteLine($"{call.CallId}: {call.Name}, subject = {call.Arguments?["subject"]}");
` + GETHOMEWORK + LIB),
      { ul: [
        "`AIFunctionFactory.Create` turns a method into an **`AIFunction`**: a tool with a name, a description and parameters.",
        "`ChatOptions.Tools` offers it, for this call only.",
        "A message is more than text. Its `Contents` is a list of parts, and `Text` joins only the text ones. A **`FunctionCallContent`** is a request: an id, a name and the arguments.",
        "`FinishReason` is `ToolCalls`, and there is no text to show. The model is waiting for you."
      ] },
      run("round", "run it, send the result, and ask again", C`AIFunction homework = AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject, and when it is due.");
var options = new ChatOptions { Tools = [homework] };
IChatClient client = new ScriptedClient(Reply.Ask("get_homework", ("subject", "maths")), "Exercise 4B, by Thursday.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What is my maths homework?")];

ChatResponse first = await client.GetResponseAsync(messages, options);
messages.AddMessages(first);                                                  // the request stays in the conversation
var call = (FunctionCallContent)first.Messages[0].Contents[0];
object? result = await homework.InvokeAsync(new AIFunctionArguments(call.Arguments));   // your program runs the method
messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent(call.CallId, result)]));

ChatResponse second = await client.GetResponseAsync(messages, options);
messages.AddMessages(second);

foreach (ChatMessage message in messages)
    Console.WriteLine($"{message.Role}: {(message.Contents[0] is FunctionResultContent r ? r.Result : message.Text)}");
` + GETHOMEWORK + LIB),
      { ul: [
        "The result goes back in a message with the role **`Tool`**, as a **`FunctionResultContent`** with the same `CallId`. The id says which request it answers.",
        "The second call sends everything: the question, the request and the result. The model remembers nothing (T3.1).",
        "The assistant's first message prints as nothing: it holds a request, not text."
      ] },
      page("Rules"),
      { ol: [
        "Send the messages and the tools.",
        "Put the answer in the list, whatever it holds.",
        "No requests in it? It is the answer. Stop.",
        "Otherwise run each request, and add one result for each, in one `Tool` message.",
        "Go back to 1, but only so many times."
      ] },
      run("loop", "the loop, as a method", C`var options = new ChatOptions { Tools = [AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject.")] };
var client = new ScriptedClient(
    Reply.Ask("get_homework", ("subject", "maths")),
    "Exercise 4B, by Thursday.");

List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What is my maths homework?")];
Console.WriteLine(await AskAsync(client, messages, options));
Console.WriteLine($"{client.Calls.Count} calls to the model, {messages.Count} messages");
` + ASK + RUNPLAIN + GETHOMEWORK + LIB),
      { ul: [
        "**Every request needs its result**, right after the message that asked. A provider refuses a conversation with a request left open, with a 400. The stand-in does too.",
        "**Always have a limit.** A model can keep asking for ever, and each turn costs money. Say something useful when the limit is reached.",
        "**Only a tool on the list can run.** You look the name up in your own list; the model's text never becomes code.",
        "The model may ask for no tool, or for several at once. It may also ask for one that you did not offer."
      ] },
      run("schema", "what the model is told about a method", C`using System.ComponentModel;

AIFunction plan = AIFunctionFactory.Create(PlanTime, "plan_time", "Finds a free time for one piece of homework.");
Console.WriteLine($"{plan.Name}: {plan.Description}");
Console.WriteLine(plan.JsonSchema.GetRawText());

static string PlanTime(
    [Description("The id of the homework, such as h3")] string id,
    [Description("Whole minutes, from 5 to 180")] int minutes = 30,
    Part part = Part.Evening) => $"{id}: {minutes} minutes in the {part}";

enum Part { Morning, Evening }` + LIB_SCHEMA),
      { ul: [
        "This is all it sees: the name, the description and a **JSON Schema** (T3.3) of the parameters. It never sees the code.",
        "So the description is the manual. Say what the tool does, when to use it and what it gives back. `[Description]` does the same for one parameter.",
        "A parameter with a default is not `required`. An enum becomes a list of allowed words.",
        "All of this is sent with every call, and is charged as input tokens. Offer the tools this question may need, not all you have."
      ] },
      page("Variations"),
      { h: "Several requests in one turn" },
      run("several", "two requests, two results, one message", C`var options = new ChatOptions { Tools = [AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject.")] };
var client = new ScriptedClient(
    Reply.Ask("get_homework", ("subject", "maths")).And("get_homework", ("subject", "history")),
    "Maths by Thursday, history by Monday.");

List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What do I have in maths and history?")];
Console.WriteLine(await AskAsync(client, messages, options));
foreach (FunctionResultContent result in messages[2].Contents.OfType<FunctionResultContent>())
    Console.WriteLine($"{result.CallId}: {result.Result}");
` + ASK + RUNPLAIN + GETHOMEWORK + LIB),
      { h: "One result leads to the next request" },
      run("chain", "it needs the id before it can ask for the details", C`string[] titles = ["h1 maths", "h2 history"];
var options = new ChatOptions
{
    Tools =
    [
        AIFunctionFactory.Create(() => titles, "list_homework", "Every piece of homework: its id and subject."),
        AIFunctionFactory.Create((string id) => id == "h2" ? new Work("Read chapter 2", 25) : new Work("Exercise 4B", 40),
            "get_details", "Title and minutes for one id. Get the id from list_homework.")
    ]
};
var client = new ScriptedClient(Reply.Ask("list_homework"), Reply.Ask("get_details", ("id", "h2")), "Chapter 2 will take you 25 minutes.");

List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "How long is my history homework?")];
Console.WriteLine(await AskAsync(client, messages, options));
Console.WriteLine($"{client.Calls.Count} calls to the model");
Console.WriteLine(((FunctionResultContent)messages[4].Contents[0]).Result);
` + ASK + RUNPLAIN + C`
record Work(string Title, int Minutes);` + LIB),
      { ul: [
        "A lambda can be a tool too. A string is sent back as it is; a list or a record goes back as JSON.",
        "The description of `get_details` says where its id comes from. Without that, a model may make an id up."
      ] },
      { h: "A bad request gets an answer, not a crash" },
      run("errors", "four bad requests, and what goes back to the model", C`var options = new ChatOptions { Tools = [AIFunctionFactory.Create(PlanTime, "plan_time", "Plans minutes for one piece of homework.")] };
(string Tool, Dictionary<string, object?> Arguments)[] asked =
[
    ("make_coffee", []),
    ("plan_time", new() { ["id"] = "h1" }),
    ("plan_time", new() { ["id"] = "h1", ["minutes"] = 900 }),
    ("plan_time", new() { ["id"] = "h9", ["minutes"] = 30 }),
    ("plan_time", new() { ["id"] = "h1", ["minutes"] = 30 })
];
foreach (var (tool, arguments) in asked)
    Console.WriteLine(await RunAsync(new FunctionCallContent("call_1", tool, arguments), options));

static async Task<object?> RunAsync(FunctionCallContent call, ChatOptions options)
{
    AIFunction? tool = options.Tools!.OfType<AIFunction>().FirstOrDefault(t => t.Name == call.Name);
    if (tool is null) return $"Error: there is no tool called {call.Name}.";
    try
    {
        return await tool.InvokeAsync(new AIFunctionArguments(call.Arguments));
    }
    catch (ToolException e)
    {
        return $"Error: {e.Message}";
    }
    catch (Exception e) when (e is ArgumentException or System.Text.Json.JsonException)
    {
        return $"Error: the arguments do not fit {call.Name}. Check its parameters.";
    }
}

static string PlanTime(string id, int minutes)
{
    if (id is not ("h1" or "h2")) throw new ToolException($"there is no homework {id}. Use list_homework to find the ids.");
    if (minutes is < 5 or > 180) throw new ToolException($"minutes must be from 5 to 180, not {minutes}.");
    return $"{id} is planned for {minutes} minutes.";
}

class ToolException(string message) : Exception(message);   // its message is written for the model to read` + LIB),
      { ul: [
        "The error is a result like any other. The model reads it, and may ask again with better arguments.",
        "Write errors that say what to do next: the allowed range, the tool that has the ids.",
        "`ToolException` marks the messages you wrote for the model. Another exception may hold a file path or a password, so it gets a plain sentence.",
        "The arguments are JSON that a model wrote. Check them as you would a form (T3.3)."
      ] },
      { h: "A model that never stops asking" },
      run("limit", "five turns, then a way out", C`var options = new ChatOptions { Tools = [AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject.")] };
var client = new ScriptedClient(messages => Reply.Ask("get_homework", ("subject", "art")));

List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What is my art homework?")];
Console.WriteLine(await AskAsync(client, messages, options));
Console.WriteLine($"{client.Calls.Count} calls to the model");
` + ASK + RUNPLAIN + GETHOMEWORK + LIB),
      { ul: [ "Every turn sends the whole conversation again, now longer. Five turns cost much more than five first turns." ] },
      { h: "The library's own loop" },
      run("auto", "the same loop, ready-made: a client round your client", C`var model = new ScriptedClient(Reply.Ask("get_homework", ("subject", "maths")), "Exercise 4B, by Thursday.");
IChatClient client = new FunctionInvokingChatClient(model) { MaximumIterationsPerRequest = 5 };
var options = new ChatOptions { Tools = [AIFunctionFactory.Create(GetHomework, "get_homework", "The homework set for one subject.")] };

ChatResponse response = await client.GetResponseAsync("What is my maths homework?", options);
Console.WriteLine(response.Text);
Console.WriteLine($"{model.Calls.Count} calls to the model");
Console.WriteLine(string.Join(", ", response.Messages.Select(m => m.Role)));
` + GETHOMEWORK + LIB_LOOP),
      { ul: [
        "`FunctionInvokingChatClient` is a wrapper (T3.1) that does all five steps. `response.Messages` holds everything that was added, so `AddMessages` keeps the lot.",
        "**Its limit is 40 turns** unless you set `MaximumIterationsPerRequest`. When it is reached, the model is asked once more with no tools, so that it has to answer.",
        "A method that throws becomes `Error: Function failed.`, and an unknown name an error of its own. Only with `IncludeDetailedErrors = true` does the model see the exception's message, and then it sees **every** exception's.",
        "Four turns in a row with a failed tool, and the real client throws that exception at you."
      ] },
      cs("Microsoft.Extensions.AI 11.1.0: a whole program, run in a scratch project", C`using System.ComponentModel;
using Microsoft.Extensions.AI;

using IChatClient client = new ChatClientBuilder(new OneCallModel())
    .UseFunctionInvocation(configure: loop =>
    {
        loop.MaximumIterationsPerRequest = 5;
        loop.IncludeDetailedErrors = false;
    })
    .Build();

var options = new ChatOptions { Tools = [AIFunctionFactory.Create(GetHomework, "get_homework")] };
ChatResponse response = await client.GetResponseAsync("What is my maths homework?", options);
foreach (ChatMessage message in response.Messages)
    Console.WriteLine($"{message.Role}: {string.Join(", ", message.Contents.Select(c => c.GetType().Name))}");
Console.WriteLine(response.Text);

[Description("The homework set for one subject, and when it is due.")]
static string GetHomework([Description("In lower case, such as maths")] string subject) => $"{subject}: exercise 4B, due on Thursday";

// put a real provider's client here (T3.1); this stand-in asks once, then repeats the result
class OneCallModel : IChatClient
{
    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        var result = messages.SelectMany(m => m.Contents).OfType<FunctionResultContent>().LastOrDefault();
        AIContent content = result is null
            ? new FunctionCallContent("call_1", "get_homework", new Dictionary<string, object?> { ["subject"] = "maths" })
            : new TextContent($"I found this: {result.Result}.");
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, [content])));
    }

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null,
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        foreach (ChatResponseUpdate update in (await GetResponseAsync(messages, options, cancellationToken)).ToChatResponseUpdates())
            yield return update;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "assistant: FunctionCallContent\ntool: FunctionResultContent\nassistant: TextContent\nI found this: maths: exercise 4B, due on Thursday."),
      page("Pitfalls"),
      { h: "The method instead of a tool — CS0428" },
      run("pit-method", "a list of tools holds AITool objects", C`var options = new ChatOptions { Tools = [GetHomework] };
Console.WriteLine(options.Tools.Count);
` + GETHOMEWORK + LIB),
      "`Tools = [AIFunctionFactory.Create(GetHomework, \"get_homework\", \"…\")]`. Give the name yourself: made from a local function, the real library's own choice is something like `_Main_g_GetHomework_0_3`.",
      { h: "An argument is not a string — InvalidCastException" },
      run("pit-cast", "it prints as text, but it is a JsonElement", C`IChatClient client = new ScriptedClient(Reply.Ask("get_homework", ("subject", "maths")));
ChatResponse response = await client.GetResponseAsync("What is my maths homework?");
var call = (FunctionCallContent)response.Messages[0].Contents[0];

string subject = (string)call.Arguments!["subject"]!;
Console.WriteLine(subject);` + LIB),
      "`InvokeAsync` converts each argument to your parameter's type, so let it. To read one yourself: `call.Arguments![\"subject\"]?.ToString()`.",
      { h: "A request with no result — HttpRequestException" },
      run("pit-open", "the request joined the list, its result did not", C`IChatClient client = new ScriptedClient(Reply.Ask("get_homework", ("subject", "maths")), "Exercise 4B.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What is my maths homework?")];
messages.AddMessages(await client.GetResponseAsync(messages));

messages.Add(new ChatMessage(ChatRole.User, "Well?"));
Console.WriteLine(await client.GetResponseAsync(messages));` + LIB),
      "This also happens when a tool throws halfway and the program goes on. Answer every request, even with an error.",
      { h: "An empty result" },
      run("pit-empty", "which of these can a model use?", C`Console.WriteLine($"[{Quiet("art")}]");
Console.WriteLine($"[{Clear("art")}]");

static string Quiet(string subject) => subject == "maths" ? "Exercise 4B" : "";
static string Clear(string subject) => subject == "maths" ? "Exercise 4B" : $"No homework is set for {subject}.";`),
      "An empty text could mean *none* or *it broke*. A model may then fill the gap with something that sounds right. Say what was found, even when it is nothing.",
      page("Choosing"),
      { table: { head: ["The model needs", "Use", "Why"], rows: [
        ["the same short facts every time", "the system message", "no extra turn"],
        ["facts that depend on the question", "a tool that reads", "only what is needed is sent"],
        ["to change something", "a tool that waits for a yes (T3.8)", "it may have misunderstood"],
        ["to give an answer as data", "structured output (T3.3)", "nothing has to run"],
        ["a sum, a date, a sort", "a tool, or plain code after the answer", "code is exact; a model may slip"],
        ["nothing you cannot decide in code", "no model", "an `if` is free and never varies"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** 9.3 delegates; 11.5 async; T3.1 wrappers and roles; T3.2 `FinishReason` and cost; T3.3 JSON that must be checked. PB3.7 has the loop in Python.", "**Next:** T3.8 holds the changing tools for a yes; T3.9 is about what a result may contain; T3.10 makes a search into something a model can use.", "**Your own app:** KurenaiOS's Assistant allows 8 turns for one question, then stops and says so. After 12 tool calls that worked, it tells the model to sum up instead of asking for more." ] },
      page("Good practice"),
      { ul: [ "One job for each tool, with a plain verb in its name: `list_homework`, `get_details`.", "Few parameters. Enums for fixed choices.", "Return only what is needed: three fields, not the whole record.", "Test the loop with scripted replies: a good one, an unknown tool, bad arguments, a model that never stops." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Offer a tool*, *Write the loop* and *Answer every bad request*." ] },
      page("Quick reference"),
      run("qr", "request, result, answer", C`AIFunction clock = AIFunctionFactory.Create(() => "14:05", "get_time", "The time now.");
IChatClient client = new ScriptedClient(Reply.Ask("get_time"), "It is five past two.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What time is it?")];
var options = new ChatOptions { Tools = [clock] };

ChatResponse response = await client.GetResponseAsync(messages, options);
messages.AddMessages(response);
var call = (FunctionCallContent)response.Messages[0].Contents[0];
messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent(call.CallId, await clock.InvokeAsync())]));
Console.WriteLine(await client.GetResponseAsync(messages, options));` + LIB),
      { ul: [ "`AIFunctionFactory.Create(method, name, description)`, offered in `ChatOptions.Tools`.", "A request is a `FunctionCallContent`; its answer is a `FunctionResultContent` with the same `CallId`, in a `ChatRole.Tool` message.", "Answer every request, errors included. Stop after a few turns.", "Ready-made: `FunctionInvokingChatClient`, or `.UseFunctionInvocation()` on a `ChatClientBuilder`." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS0428", "a method where a tool is wanted", "Pitfalls"], ["InvalidCastException", "an argument is a JsonElement", "Pitfalls"], ["HttpRequestException, 400", "a request was left with no result", "Pitfalls"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`var client = new ScriptedClient(Reply.Ask("get_time"), "It is two.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What time is it?")];
while (true)
{
    ChatResponse response = await client.GetResponseAsync(messages);
    messages.AddMessages(response);
    if (response.FinishReason != ChatFinishReason.ToolCalls) break;
    var call = (FunctionCallContent)response.Messages[0].Contents[0];
    messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent(call.CallId, "14:00")]));
}
Console.WriteLine(string.Join(" ", messages.Select(m => m.Role)));
Console.WriteLine(client.Calls.Count);` + LIB, why: "The question, the request, the result and the answer: four messages, from two calls to the model.", concepts: ["ai-tool-loop"] },
        { id: "p2", src: C`AIFunction add = AIFunctionFactory.Create((int a, int b) => a + b, "add", "Adds two whole numbers.");
Console.WriteLine($"{add.Name}: {add.Description}");
Console.WriteLine(await add.InvokeAsync(new AIFunctionArguments { ["b"] = 3, ["a"] = 4 }));` + LIB, why: "Arguments are found by name, so their order does not matter.", concepts: ["ai-tools"] },
        { id: "p3", src: C`var model = new ScriptedClient(Reply.Ask("get_weather"), "I cannot see the weather.");
IChatClient client = new FunctionInvokingChatClient(model);
var options = new ChatOptions { Tools = [AIFunctionFactory.Create(() => "14:05", "get_time", "The time now.")] };

ChatResponse response = await client.GetResponseAsync("Will it rain?", options);
Console.WriteLine(((FunctionResultContent)response.Messages[1].Contents[0]).Result);
Console.WriteLine(response.Text);` + LIB_LOOP, why: "The tool was never offered. The loop tells the model so, and the model answers without it.", concepts: ["ai-tool-errors"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so the result answers the right request.", src: C`IChatClient client = new ScriptedClient(Reply.Ask("get_time"), "It is two.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "What time is it?")];
messages.AddMessages(await client.GetResponseAsync(messages));
var call = (FunctionCallContent)messages[1].Contents[0];
messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent(call.@@, "14:00")]));
Console.WriteLine(await client.GetResponseAsync(messages));` + LIB, out: "It is two.", answer: "CallId", concepts: ["ai-tool-loop"] },
        { id: "f2", q: "Fill the gap so the model is told about the tool.", src: C`var client = new ScriptedClient("Hello.");
AIFunction clock = AIFunctionFactory.Create(() => "14:05", "get_time", "The time now.");
await client.GetResponseAsync("Hi", new ChatOptions { @@ = [clock] });
Console.WriteLine(string.Join(", ", client.Offered[0]));` + LIB, out: "get_time", answer: "Tools", concepts: ["ai-tools"] }
      ],
      bug: [
        { id: "b1", q: "It should print `Maths and history.`", src: C`IChatClient client = new ScriptedClient(Reply.Ask("get", ("n", 1)).And("get", ("n", 2)), "Maths and history.");
AIFunction get = AIFunctionFactory.Create((int n) => n == 1 ? "maths" : "history", "get", "Lesson number n.");
List<ChatMessage> messages = [new ChatMessage(ChatRole.User, "Lessons 1 and 2?")];
messages.AddMessages(await client.GetResponseAsync(messages));

var call = messages[1].Contents.OfType<FunctionCallContent>().First();
messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent(call.CallId, await get.InvokeAsync(new AIFunctionArguments(call.Arguments)))]));
Console.WriteLine(await client.GetResponseAsync(messages));` + LIB, out: "Maths and history.", fixedText: "answers both requests", why: "The model asked twice and got one result. Go through every `FunctionCallContent` and add a result for each.", concepts: ["ai-tool-loop"] },
        { id: "b2", q: "It should print `Error: there is no homework h9.`", src: C`AIFunction get = AIFunctionFactory.Create(Get, "get_homework", "One piece of homework.");
Console.WriteLine(await RunAsync(get, new AIFunctionArguments { ["id"] = "h9" }));

static async Task<object?> RunAsync(AIFunction tool, AIFunctionArguments arguments)
{
    try
    {
        return await tool.InvokeAsync(arguments);
    }
    catch (KeyNotFoundException)
    {
        return null;
    }
}

static string Get(string id) => id == "h1" ? "Exercise 4B" : throw new KeyNotFoundException($"there is no homework {id}.");` + LIB, out: "Error: there is no homework h9.", fixedText: "the model can read what went wrong", why: "The error is swallowed, so the model would get an empty result. Catch it as `e` and return `$\"Error: {e.Message}\"`.", concepts: ["ai-tool-errors"] }
      ]
    },
    flashcards: [
      ["What is a tool, to a model?", "A name, a description and a schema of the parameters. It never sees the code."],
      ["Who runs the method that a model asks for?", "Your program. The model only writes a request."],
      ["What ties a tool's result to the request it answers?", "The CallId: FunctionResultContent carries the same id as the FunctionCallContent."],
      ["When does the calling loop end?", "When an answer holds no requests, or when your limit on turns is reached."],
      ["What should happen when a model asks for a tool with bad arguments?", "It gets an error as the result, saying what is allowed, so that it can try again."],
      ["What happens if a request is left without a result?", "The provider refuses the next call, usually with a 400."],
      ["What does FunctionInvokingChatClient do?", "It wraps another chat client and runs the calling loop for you: 40 turns at most, unless you set MaximumIterationsPerRequest."],
      ["Why not offer every tool you have with each question?", "All of their descriptions are sent and charged each time, and a long list is harder to choose from."]
    ],
    quiz: [
      { q: "`response.Text` is empty and `FinishReason` is `ToolCalls`. What now?", opts: ["run what it asks for and send the results", "ask the same question a second time", "show the user that the model failed", "raise the limit on output tokens"], ans: 0, why: "It has not answered yet. It is waiting for the result of a tool." },
      { q: "A model asks for `delete_everything`, which you never offered. A good loop…", opts: ["looks for a method with that name", "sends back an error as the result", "throws, so that the user can see it", "ignores the request and carries on"], ans: 1, why: "Every request needs a result, and only tools on your own list can run." },
      { q: "A model often calls the wrong one of two tools. What do you change first?", opts: ["the temperature of the model", "the number of turns allowed", "the two descriptions", "the order of the messages"], ans: 2, why: "The name and description are all it has to choose by." },
      { q: "Why is there a limit on the turns of the loop?", opts: ["the library cannot count above it", "a tool may only be run once", "later results are less exact", "a model may never stop asking"], ans: 3, why: "Nothing in the model makes it stop, and every turn sends the whole conversation again." }
    ]
  });

  var OFFER = C`var model = new ScriptedClient(messages => messages[^1].Contents[0] is FunctionResultContent result
    ? $"You have {result.Result} left."
    : Reply.Ask("count_tasks", ("subject", messages[^1].Text.TrimEnd('?').Split(' ')[^1])));
IChatClient client = new FunctionInvokingChatClient(model);   // the library's loop
string[] tasks = ["maths: Exercise 4B", "maths: Exercise 4C", "history: Chapter 2", "physics: Circuits"];
`;
  var NEXTNUMBER = C`var client = new ScriptedClient(messages =>
{
    int[] numbers = [.. messages[^1].Role == ChatRole.User
        ? messages[^1].Text.Split(' ').Select(int.Parse)
        : messages[^1].Contents.OfType<FunctionResultContent>().Select(r => int.Parse($"{r.Result}"))];
    numbers = [.. numbers.Where(n => n != 1)];
    if (numbers.Length == 0) return "Every number has reached 1.";
    Reply reply = Reply.Ask("next_number", ("n", numbers[0]));
    foreach (int n in numbers.Skip(1)) reply = reply.And("next_number", ("n", n));
    return reply;
});
AIFunction next = AIFunctionFactory.Create((int n) => n % 2 == 0 ? n / 2 : 3 * n + 1, "next_number", "Halves an even number; an odd one becomes 3n + 1.");
var options = new ChatOptions { Tools = [next] };
`;
  var BADCALLS = C`using System.Text.Json;

AITool[] tools =
[
    AIFunctionFactory.Create(AddTask, "add_task", "Give subject (text) and minutes (a whole number)."),
    AIFunctionFactory.Create(ReadNote, "read_note", "Give name (text).")
];
string? line;
while ((line = Console.ReadLine()) is not null && line != "")   // add_task subject=maths minutes=30
{
    string[] parts = line.Split(' ');
    var arguments = parts.Skip(1).Select(p => p.Split('=')).ToDictionary(p => p[0],
        p => (object?)(int.TryParse(p[1], out int number) ? JsonSerializer.SerializeToElement(number) : JsonSerializer.SerializeToElement(p[1])));
    Console.WriteLine(await RunAsync(new FunctionCallContent("call_1", parts[0], arguments), tools));
}
`;
  var BADTOOLS = C`
static string AddTask(string subject, int minutes)
{
    if (minutes is < 5 or > 180) throw new ToolException($"minutes must be from 5 to 180, not {minutes}.");
    return $"Added {subject}, {minutes} minutes.";
}

static string ReadNote(string name) => name == "plan" ? "Revise circuits." : throw new IOException($"Could not find /Users/ada/notes/{name}.txt");

class ToolException(string message) : Exception(message);   // its message is written for the model`;

  K.add({ tasks: {
    "T3.7-offer": { lesson: "T3.7", title: "Offer a tool", tier: "warm-up", minutes: 15, concepts: ["ai-tools"],
      statement: ["Each line is a question such as `How much is left in maths?`. The starter's stand-in asks for a tool called `count_tasks` with one argument, `subject`, and puts the result in its answer. The library's loop is there; the tool is not.", "Make the tool from a method that counts the entries of `tasks` for that subject, and offer it with each question. Print each answer, and at the end `N calls to the model` (`model.Calls.Count`)."],
      starter: OFFER + LIB_LOOP,
      examples: [{ stdin: "How much is left in maths?\nAnd in history?", out: "You have 2 left.\nYou have 1 left.\n4 calls to the model" }],
      hidden: [{ stdin: "What about art?", out: "You have 0 left.\n2 calls to the model" }, { stdin: "", out: "0 calls to the model" }],
      rules: [uses(/AIFunctionFactory\.Create/, "Make the tool with AIFunctionFactory.Create."), uses(/Tools\s*=/, "Offer it in ChatOptions.Tools.", "offer")],
      hints: ["int CountTasks(string subject) => tasks.Count(t => t.StartsWith(subject + \":\")); the parameter must be called subject, because the model's argument is.", "var options = new ChatOptions { Tools = [AIFunctionFactory.Create(CountTasks, \"count_tasks\", \"How many tasks are left in one subject.\")] };", "Then the usual while loop: ChatResponse response = await client.GetResponseAsync(line, options);"],
      answer: OFFER + C`
int CountTasks(string subject) => tasks.Count(t => t.StartsWith(subject + ":"));
var options = new ChatOptions { Tools = [AIFunctionFactory.Create(CountTasks, "count_tasks", "How many tasks are left in one subject.")] };

string? line;
while ((line = Console.ReadLine()) is not null && line != "")
    Console.WriteLine(await client.GetResponseAsync(line, options));
Console.WriteLine($"{model.Calls.Count} calls to the model");` + LIB_LOOP },
    "T3.7-loop": { lesson: "T3.7", title: "Write the loop", tier: "core", minutes: 25, concepts: ["ai-tool-loop"], requires: ["ai-tools"],
      statement: ["Each line holds one or more numbers, such as `8 5`. The starter's stand-in asks for `next_number` on each of them, then on each result, until every number has reached 1. It may ask for several at once.", "Write the calling loop yourself, with a new conversation for each line and **at most 6 turns** (calls to the model). Print `LINE: ANSWER (T turns, M messages)`, counting every message in the list at the end. If the sixth answer still asks for something, print `LINE: stopped after 6 turns` and go on to the next line."],
      starter: NEXTNUMBER + LIB,
      examples: [{ stdin: "8\n4 2", out: "8: Every number has reached 1. (4 turns, 8 messages)\n4 2: Every number has reached 1. (3 turns, 6 messages)" }],
      hidden: [{ stdin: "3\n5\n1", out: "3: stopped after 6 turns\n5: Every number has reached 1. (6 turns, 12 messages)\n1: Every number has reached 1. (1 turns, 2 messages)" }, { stdin: "8 5 1", out: "8 5 1: Every number has reached 1. (6 turns, 12 messages)" }],
      rules: [uses(/FunctionResultContent\s*\(/, "Send each result back as a FunctionResultContent."), uses(/ChatRole\.Tool/, "The results go in a message with the role ChatRole.Tool.", "role")],
      hints: ["For each line: List<ChatMessage> messages = [new ChatMessage(ChatRole.User, line)]; and for (int turn = 1; turn <= 6; turn++) { … }", "After each call: messages.AddMessages(response); then the requests are response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>().ToList(). None? Print and break.", "Otherwise build one List<AIContent> with new FunctionResultContent(call.CallId, await next.InvokeAsync(new AIFunctionArguments(call.Arguments))) for each call, and add new ChatMessage(ChatRole.Tool, results). A bool says whether it finished."],
      answer: NEXTNUMBER + C`
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    List<ChatMessage> messages = [new ChatMessage(ChatRole.User, line)];
    string outcome = "stopped after 6 turns";
    for (int turn = 1; turn <= 6; turn++)
    {
        ChatResponse response = await client.GetResponseAsync(messages, options);
        messages.AddMessages(response);
        List<FunctionCallContent> calls = [.. response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>()];
        if (calls.Count == 0)
        {
            outcome = $"{response.Text} ({turn} turns, {messages.Count} messages)";
            break;
        }
        List<AIContent> results = [];
        foreach (FunctionCallContent call in calls)
            results.Add(new FunctionResultContent(call.CallId, await next.InvokeAsync(new AIFunctionArguments(call.Arguments))));
        messages.Add(new ChatMessage(ChatRole.Tool, results));
    }
    Console.WriteLine($"{line}: {outcome}");
}` + LIB },
    "T3.7-errors": { lesson: "T3.7", title: "Answer every bad request", tier: "stretch", minutes: 25, concepts: ["ai-tool-errors"], requires: ["ai-tools"],
      statement: ["Each line is a request from a model: a tool's name and its arguments, such as `add_task subject=maths minutes=30`. The starter turns it into a `FunctionCallContent` and prints what your `RunAsync` gives back. Write `RunAsync(FunctionCallContent call, IEnumerable<AITool> tools)`. It never throws.", { ul: [
        "It worked: the tool's own result.",
        "No such tool: `Error: there is no tool NAME. There are: add_task, read_note.`",
        "The arguments do not fit (`ArgumentException` or `JsonException`): `Error: NAME could not read the arguments. ` and then the tool's description.",
        "A `ToolException`: `Error: ` and its message.",
        "Anything else: `Error: NAME failed.` Its message may hold something private, so it goes nowhere."
      ] }],
      starter: BADCALLS + BADTOOLS + LIB,
      examples: [{ stdin: "add_task subject=maths minutes=30\nadd_task subject=maths minutes=900\nadd_task subject=maths\nplay_music name=rain", out: "Added maths, 30 minutes.\nError: minutes must be from 5 to 180, not 900.\nError: add_task could not read the arguments. Give subject (text) and minutes (a whole number).\nError: there is no tool play_music. There are: add_task, read_note." }],
      hidden: [{ stdin: "read_note name=diary\nread_note name=plan", out: "Error: read_note failed.\nRevise circuits." }, { stdin: "add_task subject=art minutes=ten\nread_note\nadd_task minutes=4 subject=art", out: "Error: add_task could not read the arguments. Give subject (text) and minutes (a whole number).\nError: read_note could not read the arguments. Give name (text).\nError: minutes must be from 5 to 180, not 4." }],
      rules: [uses(/InvokeAsync\s*\(/, "Run the tool with InvokeAsync.")],
      hints: ["AIFunction? tool = tools.OfType<AIFunction>().FirstOrDefault(t => t.Name == call.Name); if it is null, answer with string.Join(\", \", tools.Select(t => t.Name)).", "try { return await tool.InvokeAsync(new AIFunctionArguments(call.Arguments)); } and then three catches, the most exact first.", "catch (ToolException e), then catch (Exception e) when (e is ArgumentException or JsonException), then catch (Exception)."],
      answer: BADCALLS + C`
static async Task<object?> RunAsync(FunctionCallContent call, IEnumerable<AITool> tools)
{
    AIFunction? tool = tools.OfType<AIFunction>().FirstOrDefault(t => t.Name == call.Name);
    if (tool is null) return $"Error: there is no tool {call.Name}. There are: {string.Join(", ", tools.Select(t => t.Name))}.";
    try
    {
        return await tool.InvokeAsync(new AIFunctionArguments(call.Arguments));
    }
    catch (ToolException e)
    {
        return $"Error: {e.Message}";
    }
    catch (Exception e) when (e is ArgumentException or JsonException)
    {
        return $"Error: {call.Name} could not read the arguments. {tool.Description}";
    }
    catch (Exception)
    {
        return $"Error: {call.Name} failed.";
    }
}
` + BADTOOLS + LIB }
  } });

  /* ================================================================
     retrieval cards for T3.7
     ================================================================ */
  K.add({ cards: {
    "t3c-offer": { title: "A method as a tool", lesson: "T3.7", concepts: ["ai-tools"], kind: "write",
      vary: function (r) {
        var t = pick(r, [
          ["double_it", "Doubles a whole number.", "n", "n * 2", function (n) { return n * 2; }],
          ["square", "Squares a whole number.", "side", "side * side", function (n) { return n * n; }],
          ["add_ten", "Adds ten to a whole number.", "start", "start + 10", function (n) { return n + 10; }],
          ["to_minutes", "Turns hours into minutes.", "hours", "hours * 60", function (n) { return n * 60; }]
        ]);
        var top = "var model = new ScriptedClient(messages => messages[^1].Contents[0] is FunctionResultContent result\n    ? $\"It is {result.Result}.\"\n    : Reply.Ask(\"" + t[0] + "\", (\"" + t[2] + "\", int.Parse(messages[^1].Text))));\nIChatClient client = new FunctionInvokingChatClient(model);\n";
        return { prompt: "Each line is a whole number, sent as the question. The stand-in asks for the tool `" + t[0] + "` with the argument `" + t[2] + "`. The tool: " + t[1] + " Make it, offer it, and print each answer.",
          label: "the tool " + t[0], params: [t[0]],
          starter: top + LIB_LOOP,
          cases: [[4, 7], [12], [1, 2, 3]].map(function (ns) { return { stdin: ns.join("\n"), out: ns.map(function (n) { return "It is " + t[4](n) + "."; }).join("\n") }; }),
          rules: [uses(/AIFunctionFactory\.Create/, "Make the tool with AIFunctionFactory.Create.")],
          hint: "AIFunctionFactory.Create((int " + t[2] + ") => …, \"" + t[0] + "\", \"…\"), in ChatOptions.Tools, passed as the second argument.",
          answer: top + "var options = new ChatOptions { Tools = [AIFunctionFactory.Create((int " + t[2] + ") => " + t[3] + ", \"" + t[0] + "\", \"" + t[1] + "\")] };\nstring? line;\nwhile ((line = Console.ReadLine()) is not null && line != \"\")\n    Console.WriteLine(await client.GetResponseAsync(line, options));" + LIB_LOOP };
      } },
    "t3c-loop": { title: "Turns and messages", lesson: "T3.7", concepts: ["ai-tool-loop"], kind: "predict",
      vary: function (r) {
        var n = 1 + r(3), two = r(2) === 1, script = [], i;
        for (i = 0; i < n; i++) script.push("Reply.Ask(\"look_up\", (\"page\", " + (i * 2 + 1) + "))" + (two && i === 0 ? ".And(\"look_up\", (\"page\", 2))" : ""));
        script.push("\"Found it.\"");
        return { prompt: "What does this print?", label: n + (n === 1 ? " turn" : " turns") + " of requests" + (two ? ", two in the first" : ""), params: [],
          src: "int pages = 0;\nAIFunction lookUp = AIFunctionFactory.Create((int page) => { pages++; return $\"page {page}\"; }, \"look_up\", \"Reads one page.\");\nvar client = new ScriptedClient(" + script.join(", ") + ");\nList<ChatMessage> messages = [new ChatMessage(ChatRole.User, \"Where is it?\")];\nwhile (true)\n{\n    ChatResponse response = await client.GetResponseAsync(messages);\n    messages.AddMessages(response);\n    List<FunctionCallContent> calls = [.. response.Messages[0].Contents.OfType<FunctionCallContent>()];\n    if (calls.Count == 0) break;\n    List<AIContent> results = [];\n    foreach (FunctionCallContent call in calls)\n        results.Add(new FunctionResultContent(call.CallId, await lookUp.InvokeAsync(new AIFunctionArguments(call.Arguments))));\n    messages.Add(new ChatMessage(ChatRole.Tool, results));\n}\nConsole.WriteLine($\"{client.Calls.Count} calls, {pages} pages, {messages.Count} messages\");" + LIB,
          hint: "Each turn that asks adds two messages: the request, and one message with all its results. The answer adds one." };
      } },
    "t3c-toolerr": { title: "What goes back to the model?", lesson: "T3.7", concepts: ["ai-tool-errors"], kind: "predict",
      vary: function (r) {
        var ask = [
          "(\"plan\", new() { [\"minutes\"] = " + pick(r, [200, 500, 3]) + " })",
          "(\"plan\", new() { [\"minutes\"] = " + pick(r, [20, 45, 60]) + " })",
          "(\"" + pick(r, ["draw", "sing", "cook"]) + "\", [])",
          "(\"plan\", [])"
        ];
        var i = r(4), a = ask.splice(i, 1)[0], b = ask[r(3)];
        return { prompt: "What does this print?", label: "two requests to one tool list", params: [],
          src: "AIFunction plan = AIFunctionFactory.Create((int minutes) => minutes is < 5 or > 180 ? throw new ToolException(\"5 to 180 minutes only.\") : $\"Planned {minutes}.\", \"plan\", \"Plans some minutes.\");\n(string Name, Dictionary<string, object?> Arguments)[] asked = [" + a + ", " + b + "];\nforeach (var (name, arguments) in asked)\n{\n    try\n    {\n        if (name != plan.Name) throw new ToolException($\"no tool {name}.\");\n        Console.WriteLine(await plan.InvokeAsync(new AIFunctionArguments(arguments)));\n    }\n    catch (ToolException e) { Console.WriteLine($\"Error: {e.Message}\"); }\n    catch (ArgumentException) { Console.WriteLine(\"Error: give minutes.\"); }\n}\n\nclass ToolException(string message) : Exception(message);" + LIB,
          hint: "Is the name on the list? Is the argument there? Does the method accept its value?" };
      } }
  } });

  /* ================================================================
     T3.8 Approval before anything changes
     ================================================================ */
  K.add({ concepts: {
    "ai-approval": { name: "A change waits for a yes", lesson: "T3.8", about: "approval requests, and the answer that lets one call run" },
    "ai-tool-tiers": { name: "Sorting tools by what they can do", lesson: "T3.8", about: "reading, changes that can be undone, changes that cannot" },
    "ai-yes": { name: "What a yes covers", lesson: "T3.8", about: "one call, its exact arguments, the same record, for a short time" }
  } });

  var DELETER = C`
AIFunction Deleter() => AIFunctionFactory.Create(
    (string title) => homework.Remove(title) ? $"Deleted {title}." : $"There is no {title}.",
    "delete_homework", "Deletes one piece of homework, by its exact title.");
`;
  var REQUESTS = C`
static List<ToolApprovalRequestContent> Requests(ChatResponse response) =>
    [.. response.Messages.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>()];
`;

  lesson("T3.8", {
    notes: [
      page("The problem it solves"),
      { ul: [
        "T3.7's loop runs whatever the model asks for. For reading, that is fine: a wrong read costs a moment.",
        "Deleting, sending and buying are different. The model may have misunderstood, picked the wrong record, or obeyed a sentence in a text it read (T3.9).",
        "*Ask before you delete* in the system message is a wish. The model may forget it, and nothing stops it.",
        "So **your code** holds the change back. The model proposes, a person says yes or no, and only a yes runs it."
      ] },
      page("Core idea"),
      run("wait", "the tool is marked, so the loop asks and does not run it", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
AIFunction delete = AIFunctionFactory.Create(
    (string title) => homework.Remove(title) ? $"Deleted {title}." : $"There is no {title}.",
    "delete_homework", "Deletes one piece of homework, by its exact title.");
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(delete)] };

IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("delete_homework", ("title", "Exercise 4B"))));
ChatResponse response = await client.GetResponseAsync("I have done 4B. Remove it.", options);

foreach (ToolApprovalRequestContent request in response.Messages[0].Contents.OfType<ToolApprovalRequestContent>())
{
    var call = (FunctionCallContent)request.ToolCall;
    Console.WriteLine($"Waiting: {call.Name}, title = {call.Arguments?["title"]}");
}
Console.WriteLine($"{homework.Count} still on the list");` + LIB_APPROVE),
      { ul: [
        "**`ApprovalRequiredAIFunction`** wraps a tool and marks it: this one needs a yes.",
        "`FunctionInvokingChatClient` (T3.7) sees the mark. It runs nothing, and hands the request to you as a **`ToolApprovalRequestContent`**, with the call inside it.",
        "The conversation now waits. There is no answer yet, and nothing has been deleted."
      ] },
      run("answer", "the same request, answered yes and then no", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
foreach (bool yes in new[] { false, true })
{
    var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(Deleter())] };
    var model = new ScriptedClient(Reply.Ask("delete_homework", ("title", "Exercise 4B")), yes ? "It is off your list." : "All right, it stays.");
    IChatClient client = new FunctionInvokingChatClient(model);

    List<ChatMessage> history = [new ChatMessage(ChatRole.User, "I have done 4B. Remove it.")];
    ChatResponse response = await client.GetResponseAsync(history, options);
    history.AddMessages(response);

    ToolApprovalRequestContent request = Requests(response)[0];
    history.Add(new ChatMessage(ChatRole.User, [request.CreateResponse(yes, yes ? null : "The user wants to keep it.")]));
    response = await client.GetResponseAsync(history, options);
    history.AddMessages(response);

    var told = (FunctionResultContent)model.Calls[1][^1].Contents[0];
    Console.WriteLine($"{(yes ? "yes" : "no")}: the model was told \"{told.Result}\"");
    Console.WriteLine($"  {response.Text} ({homework.Count} on the list)");
}
` + DELETER + REQUESTS + LIB_APPROVE),
      { ul: [
        "`request.CreateResponse(approved, reason)` makes the answer. It goes into the history in a user message, and you call the client again.",
        "After a yes, the tool runs and the model gets its result. After a no, the model gets `Tool call invocation rejected.` and your reason, so that it can answer sensibly.",
        "Both messages stay in the history: the request, and your answer to it."
      ] },
      page("Rules"),
      { table: { head: ["What the tool does", "Kind", "What happens"], rows: [
        ["reads", "**reading**", "it runs"],
        ["changes something you can put back", "**undoable**", "it asks; or it runs, says so, and offers Undo"],
        ["deletes, sends, buys, changes many things", "**consequential**: it matters, and there is no way back", "it always asks"],
        ["passwords, keys, other people's private data", "", "do not offer it at all"]
      ] } },
      { ul: [
        "Sort by the worst that the tool **could** do, not by what you expect the model to use it for.",
        "One tool, one kind. A `manage_homework` that can both list and delete would have to ask every time.",
        "Every request must be answered before the next question. Otherwise the library throws.",
        "**One marked call holds back its whole turn.** If the model asks for a read and a delete together, both come to you as requests. Say yes to the read yourself."
      ] },
      run("mixed", "a reading request answered by the program, a change by the person", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
AIFunction list = AIFunctionFactory.Create(() => homework, "list_homework", "The titles of all homework.");
HashSet<string> reading = ["list_homework"];
var options = new ChatOptions { Tools = [list, new ApprovalRequiredAIFunction(Deleter())] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(
    Reply.Ask("list_homework").And("delete_homework", ("title", "Read chapter 2")), "Chapter 2 is still there."));

List<ChatMessage> history = [new ChatMessage(ChatRole.User, "What is left? Remove chapter 2.")];
ChatResponse response = await client.GetResponseAsync(history, options);
history.AddMessages(response);

List<AIContent> answers = [];
foreach (ToolApprovalRequestContent request in Requests(response))
{
    var call = (FunctionCallContent)request.ToolCall;
    bool yes = reading.Contains(call.Name) || AskThePerson(call);
    answers.Add(request.CreateResponse(yes));
}
history.Add(new ChatMessage(ChatRole.User, answers));
Console.WriteLine(await client.GetResponseAsync(history, options));

static bool AskThePerson(FunctionCallContent call)
{
    string? typed = Console.ReadLine();
    Console.WriteLine($"Delete \"{call.Arguments?["title"]}\"? {typed}");
    return typed == "yes";
}
` + DELETER + REQUESTS + LIB_APPROVE, "no"),
      { ul: [ "Only an exact `yes` counts. An empty line, a typing mistake or a closed window is a no.", "`reading` is a list of what is **allowed** without asking. A new tool that you forget to sort then asks, which is the safe mistake." ] },
      page("Variations"),
      { h: "A question a person can answer" },
      run("card", "ids are for programs; show the record they stand for", C`Dictionary<string, Homework> homework = new()
{
    ["h1"] = new("Exercise 4B", "Thursday"),
    ["h2"] = new("Essay on the Somme", "Monday")
};
foreach (string id in new[] { "h2", "h7" })
    Console.WriteLine(Question(new FunctionCallContent("call_1", "delete_homework", new Dictionary<string, object?> { ["id"] = id })));

string Question(FunctionCallContent call)
{
    string id = $"{call.Arguments?["id"]}";
    return homework.TryGetValue(id, out Homework? work)
        ? $"Delete \"{work.Title}\", due {work.Due}? This cannot be undone."
        : $"(no question: there is no homework {id})";
}

record Homework(string Title, string Due);` + LIB_APPROVE),
      { ul: [
        "`Delete h2?` gets a yes from anyone. The title is what makes a person stop.",
        "**Your program writes the question**, from the call's arguments and your own data. Never show the model's sentence in its place: it may say one thing and ask for another.",
        "A target that does not exist needs no question. Send the error back (T3.7)."
      ] },
      { h: "A chat with questions in it" },
      run("chat", "one method: ask, answer the requests, go on until there is a text", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(Deleter())] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(
    Reply.Ask("delete_homework", ("title", "Exercise 4B")),
    Reply.Ask("delete_homework", ("title", "Read chapter 2")),
    "I removed chapter 2 and kept exercise 4B."));
List<ChatMessage> history = [];

Console.WriteLine(await AskAsync("Remove what I have done.", call => $"{call.Arguments?["title"]}" == "Read chapter 2"));
Console.WriteLine($"left: {string.Join(", ", homework)}");

async Task<string> AskAsync(string question, Func<FunctionCallContent, bool> decide)
{
    history.Add(new ChatMessage(ChatRole.User, question));
    for (int round = 1; round <= 5; round++)
    {
        ChatResponse response = await client.GetResponseAsync(history, options);
        history.AddMessages(response);
        List<ToolApprovalRequestContent> requests = Requests(response);
        if (requests.Count == 0) return response.Text;
        history.Add(new ChatMessage(ChatRole.User, [.. requests.Select(r => r.CreateResponse(decide((FunctionCallContent)r.ToolCall)))]));
    }
    return "That took too many questions. Please ask for one thing at a time.";
}
` + DELETER + REQUESTS + LIB_APPROVE),
      { ul: [ "`decide` is a delegate (9.3): the app shows a dialog, a test passes a lambda.", "This loop has a limit too. A person who is asked twenty times stops reading and presses yes." ] },
      { h: "Run it, and be able to take it back" },
      run("undo", "a change that can be put back exactly", C`Dictionary<string, string> status = new() { ["Exercise 4B"] = "to do" };
Stack<Undo> undos = [];

AIFunction set = AIFunctionFactory.Create((string title, string to) =>
{
    if (!status.TryGetValue(title, out string? before)) return $"Error: there is no {title}.";
    status[title] = to;
    undos.Push(new Undo($"{title}: {before} -> {to}", () => status[title] = before));
    return $"{title} is now {to}.";
}, "set_status", "Marks homework as to do or done.");

IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("set_status", ("title", "Exercise 4B"), ("to", "done")), "Marked as done."));
Console.WriteLine(await client.GetResponseAsync("I have done 4B.", new ChatOptions { Tools = [set] }));
Console.WriteLine($"[Undo] {undos.Peek().What}");
undos.Pop().Run();
Console.WriteLine(status["Exercise 4B"]);

record Undo(string What, Action Run);` + LIB_LOOP),
      { ul: [ "Asking about every small tick teaches people to press yes. Show what was done, and let one press put it back.", "It must put back **exactly** what was there before. If you cannot promise that, ask first." ] },
      { h: "What a yes covers" },
      run("stale", "the question was about one record, as it was then", C`var asked = new Waiting("h1", new Homework("Exercise 4B", "Thursday"), Minute: 0);

Console.WriteLine(Check(asked, new Homework("Exercise 4B", "Thursday"), minute: 1));
Console.WriteLine(Check(asked, new Homework("Exercise 4B, corrected", "Friday"), minute: 1));
Console.WriteLine(Check(asked, null, minute: 1));
Console.WriteLine(Check(asked, new Homework("Exercise 4B", "Thursday"), minute: 5));

static string Check(Waiting asked, Homework? now, int minute) =>
    minute - asked.Minute > 2 ? "the question is too old: ask again"
    : now != asked.Seen ? "it has changed since: ask again"
    : "run it";

record Homework(string Title, string Due);
record Waiting(string Id, Homework Seen, int Minute);`),
      { ul: [
        "A yes means *this call, with these arguments, on what I was shown*. Keep a copy of the record with the question, and compare just before you run it. Records compare by value (8.7).",
        "Let a question run out. A yes found an hour later is a yes to something else.",
        "The library does none of this. It keeps the call with the request; the rest is yours. In a real app the time comes from a `TimeProvider`, so that a test can set it."
      ] },
      { h: "Nobody is there to ask" },
      run("readonly", "a run on a timer gets the reading tools only", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
AIFunction list = AIFunctionFactory.Create(() => homework.Count, "count_homework", "How much homework is left.");
AITool[] all = [list, new ApprovalRequiredAIFunction(Deleter())];

var model = new ScriptedClient(Reply.Ask("delete_homework", ("title", "Exercise 4B")), "Two are left. I could not remove 4B.");
IChatClient client = new FunctionInvokingChatClient(model);
var options = new ChatOptions { Tools = [.. all.Where(tool => tool is not ApprovalRequiredAIFunction)] };

ChatResponse response = await client.GetResponseAsync("The morning summary, please.", options);
Console.WriteLine(string.Join(", ", model.Offered[0]));
Console.WriteLine(((FunctionResultContent)response.Messages[1].Contents[0]).Result);
Console.WriteLine($"{response.Text} ({homework.Count})");
` + DELETER + LIB_APPROVE),
      { ul: [ "A tool that was not offered cannot run, even when the model asks for it by name." ] },
      { h: "Case study: KurenaiOS's own Assistant" },
      { ul: [
        "It is written in JavaScript, and it sorts its tools in the same three kinds. Each tool names its own.",
        "**Reading** runs at once. An **undoable** change runs at once too, and its card offers Undo where the tool can give one. A **consequential** one always asks: deleting, spending gold, adding many games at once, editing a topic's notes.",
        "In its settings you can make any tool ask, or switch it off. You cannot make a consequential one run without asking; the setting is refused."
      ] },
      run("kurenai", "its rule for each tool, in C#", C`(string Tool, Tier Tier, string? Setting)[] tools =
[
    ("todo_list", Tier.Read, null),
    ("todo_add_task", Tier.Reversible, null),
    ("todo_add_task", Tier.Reversible, "ask"),
    ("todo_delete_task", Tier.Consequential, null),
    ("todo_delete_task", Tier.Consequential, "auto"),
    ("todo_delete_task", Tier.Consequential, "never")
];
foreach (var (tool, tier, setting) in tools)
    Console.WriteLine($"{tool,-17} {tier,-14} {setting ?? "-",-6} {Mode(tier, setting)}");

static string Mode(Tier tier, string? setting) =>
    setting == "never" ? "never"
    : tier == Tier.Consequential || setting == "ask" ? "ask"
    : "auto";

enum Tier { Read, Reversible, Consequential }`),
      { ul: [
        "The arguments are checked **before** the question. A call that does not fit goes back to the model as an error, and you are not asked.",
        "The question holds the call as it was made, and a yes runs that call, not a new one. It runs out after 2 minutes. It is cancelled if you go to another screen, or if a newer question takes its place. For a Collection entry, a shop item or a topic it also looks again, and cancels if that has changed or gone.",
        "A no is told to the model: *the user declined, do not retry*.",
        "A message that you set to be sent on a timer is offered reading tools only, and any other call is refused.",
        "The app shows a change from the tool's own result, never from the model's word that it did it."
      ] },
      { h: "The real library" },
      cs("Microsoft.Extensions.AI 11.1.0: the question is saved, and answered in a later run", C`using System.Text.Json;
using Microsoft.Extensions.AI;

List<string> homework = ["Exercise 4B", "Read chapter 2"];
AIFunction delete = AIFunctionFactory.Create(
    (string title) => homework.Remove(title) ? $"Deleted {title}." : $"There is no {title}.",
    "delete_homework", "Deletes one piece of homework.");
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(delete)] };

// today: ask, and keep the conversation in a file
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "I have done exercise 4B. Remove it.")];
history.AddMessages(await NewClient().GetResponseAsync(history, options));
await File.WriteAllTextAsync("waiting.json", JsonSerializer.Serialize(history, AIJsonUtilities.DefaultOptions));

// later: read it back, and answer
List<ChatMessage> read = JsonSerializer.Deserialize<List<ChatMessage>>(await File.ReadAllTextAsync("waiting.json"), AIJsonUtilities.DefaultOptions)!;
ToolApprovalRequestContent request = read[^1].Contents.OfType<ToolApprovalRequestContent>().Single();
var call = (FunctionCallContent)request.ToolCall;
Console.WriteLine($"Still waiting: {call.Name}, title = {call.Arguments?["title"]}. {homework.Count} on the list.");

read.Add(new ChatMessage(ChatRole.User, [request.CreateResponse(approved: true)]));
Console.WriteLine(await NewClient().GetResponseAsync(read, options));
Console.WriteLine($"{homework.Count} on the list.");

static IChatClient NewClient() => new ChatClientBuilder(new DeleteModel()).UseFunctionInvocation().Build();

// a stand-in: it asks for one deletion, and then repeats the result
class DeleteModel : IChatClient
{
    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        var result = messages.SelectMany(m => m.Contents).OfType<FunctionResultContent>().LastOrDefault();
        AIContent content = result is null
            ? new FunctionCallContent("call_1", "delete_homework", new Dictionary<string, object?> { ["title"] = "Exercise 4B" })
            : new TextContent($"The tool said: {result.Result}");
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, [content])));
    }

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null,
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        foreach (ChatResponseUpdate update in (await GetResponseAsync(messages, options, cancellationToken)).ToChatResponseUpdates())
            yield return update;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;
    public void Dispose() { }
}`),
      txt("what it printed", "Still waiting: delete_homework, title = Exercise 4B. 2 on the list.\nThe tool said: Deleted Exercise 4B.\n1 on the list."),
      { ul: [
        "The request lives in the messages, so a saved conversation keeps it. Save with `AIJsonUtilities.DefaultOptions`, which knows every kind of content.",
        "In 11.1.0 a request also has `RequiresConfirmation`, false for the reading calls of a mixed turn. It is marked experimental: using it is error `MEAI001` until you switch that off."
      ] },
      page("Pitfalls"),
      { h: "The name is on the call inside — CS1061" },
      run("pit-toolcall", "ToolCall is a ToolCallContent, which has only an id", C`var request = new ToolApprovalRequestContent("ask_1", new FunctionCallContent("call_1", "delete_homework"));
Console.WriteLine(request.ToolCall.Name);` + LIB_APPROVE),
      "`((FunctionCallContent)request.ToolCall).Name`. The base type leaves room for tools that are not your methods, such as a provider's own.",
      { h: "A request left open — InvalidOperationException" },
      run("pit-unanswered", "the person asked something else, and the yes or no never came", C`AIFunction delete = AIFunctionFactory.Create((string title) => "Deleted.", "delete_homework", "Deletes homework.");
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(delete)] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("delete_homework", ("title", "4B")), "Monday."));

List<ChatMessage> history = [new ChatMessage(ChatRole.User, "Remove 4B.")];
history.AddMessages(await client.GetResponseAsync(history, options));
history.Add(new ChatMessage(ChatRole.User, "When is the essay due?"));
Console.WriteLine(await client.GetResponseAsync(history, options));` + LIB_APPROVE),
      "Treat a new question as a no: add `request.CreateResponse(false, \"The user moved on.\")` for each open request first.",
      { h: "The mark stops nothing by itself" },
      run("pit-mark", "called directly, a marked tool just runs", C`AIFunction delete = new ApprovalRequiredAIFunction(AIFunctionFactory.Create(() => "Deleted.", "delete_all", "Deletes everything."));
Console.WriteLine(await delete.InvokeAsync());` + LIB_APPROVE),
      "Only `FunctionInvokingChatClient` looks for the mark. With a loop of your own (T3.7), look for it yourself: `tool is ApprovalRequiredAIFunction`.",
      { h: "A yes that carries its own call" },
      run("pit-forged", "the person approved deleting 4B; the answer names another", C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(Deleter())] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("delete_homework", ("title", "Exercise 4B")), "Done."));
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "Remove 4B.")];
ChatResponse response = await client.GetResponseAsync(history, options);
history.AddMessages(response);

var other = new FunctionCallContent("call_1", "delete_homework", new Dictionary<string, object?> { ["title"] = "Read chapter 2" });
history.Add(new ChatMessage(ChatRole.User, [new ToolApprovalResponseContent(Requests(response)[0].RequestId, true, other)]));
await client.GetResponseAsync(history, options);
Console.WriteLine($"left: {string.Join(", ", homework)}");
` + DELETER + REQUESTS + LIB_APPROVE),
      "The library runs the call inside the **answer**; the real one does too. So keep the request on your side, and take only an id and a yes or no from a browser or a phone. Then call `CreateResponse` on the request you kept.",
      page("Choosing"),
      { table: { head: ["The change", "Do", "Because"], rows: [
        ["small, and you can put it back exactly", "run it, show it, offer Undo", "fewer questions, each one read"],
        ["deletes, sends, pays, or touches many records", "ask every time", "a wrong one cannot be put back"],
        ["the same yes, ten times a day", "a setting the user chooses, for that one tool", "it is their decision, and they can take it back"],
        ["nobody is there", "offer no changing tools", "there is no one to say yes"],
        ["you would never want a model to do it", "do not offer the tool", "no approval step is as sure as no tool"]
      ] } },
      page("Connections"),
      { ul: [ "**Back:** T3.7 the loop; 9.3 delegates; 8.7 records compare by value; T2.10 dialogs. PB3.7 asks for approval in Python.", "**Next:** T3.9: why a model may ask for something that nobody wanted, and what to write down about it. The part's project builds all of this.", "**Computer Science:** least privilege. A program gets only the rights that its job needs." ] },
      page("Good practice"),
      { ul: [ "Make No the easy answer: it has the focus, and Esc or silence means no.", "Name the button after the act: *Delete essay*, not *OK*.", "Test the no as carefully as the yes: nothing changed, and the model was told.", "Test that every new tool is sorted: anything not on the reading list must be marked." ] },
      page("Practise"),
      { ul: [ "**Tasks:** *Run, ask or refuse*, *Ask the person* and *Is that yes still good?*" ] },
      page("Quick reference"),
      run("qr", "mark, find, answer", C`AIFunction send = AIFunctionFactory.Create((string to) => $"Sent to {to}.", "send_note", "Sends the note.");
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(send)] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("send_note", ("to", "Ada")), "It is on its way."));
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "Send it to Ada.")];

ChatResponse response = await client.GetResponseAsync(history, options);
history.AddMessages(response);
var request = (ToolApprovalRequestContent)response.Messages[0].Contents[0];
history.Add(new ChatMessage(ChatRole.User, [request.CreateResponse(true)]));
Console.WriteLine(await client.GetResponseAsync(history, options));` + LIB_APPROVE),
      { ul: [ "`new ApprovalRequiredAIFunction(tool)` marks a tool.", "`ToolApprovalRequestContent` asks: `RequestId`, `ToolCall`. `CreateResponse(approved, reason)` answers, in a user message.", "Answer every request before the next question.", "The question is your program's, made from the arguments and your own data." ] },
      { table: { head: ["Error", "Means", "Page"], rows: [["CS1061 on `ToolCall.Name`", "cast it to FunctionCallContent", "Pitfalls"], ["InvalidOperationException", "a request has no answer", "Pitfalls"], ["MEAI001", "an experimental member of the real library", "Variations"]] } }
    ],
    practice: {
      predict: [
        { id: "p1", src: C`int runs = 0;
AIFunction pay = AIFunctionFactory.Create((int pounds) => { runs++; return "Paid."; }, "pay", "Pays an amount.");
var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(pay)] };
var model = new ScriptedClient(Reply.Ask("pay", ("pounds", 5)), "Paid.");
IChatClient client = new FunctionInvokingChatClient(model);

ChatResponse response = await client.GetResponseAsync("Pay for lunch.", options);
Console.WriteLine($"{runs} runs, {model.Calls.Count} call, text \"{response.Text}\"");` + LIB_APPROVE, why: "The tool is marked. The loop stops with a request, before running it and before asking the model again.", concepts: ["ai-approval"] },
        { id: "p2", src: C`foreach (string tool in new[] { "read_diary", "delete_diary", "print_diary" })
    Console.WriteLine($"{tool}: {(tool.StartsWith("read_") ? "run" : "ask")}");`, why: "Only what is known to read runs by itself. A tool nobody thought about asks.", concepts: ["ai-tool-tiers"] },
        { id: "p3", src: C`var shown = new Homework("Exercise 4B", 40);
var same = new Homework("Exercise 4B", 40);
var edited = shown with { Minutes = 90 };
Console.WriteLine($"{shown == same} {shown == edited}");

record Homework(string Title, int Minutes);`, why: "Records are equal when every value is, so a copy shows whether anything has changed since the question.", concepts: ["ai-yes"] }
      ],
      fill: [
        { id: "f1", q: "Fill the gap so that the tool waits for a yes.", src: C`AIFunction clear = AIFunctionFactory.Create(() => "Cleared.", "clear_list", "Empties the list.");
var options = new ChatOptions { Tools = [new @@(clear)] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("clear_list")));
ChatResponse response = await client.GetResponseAsync("Start again.", options);
Console.WriteLine(response.Messages[0].Contents[0].GetType().Name);` + LIB_APPROVE, out: "ToolApprovalRequestContent", answer: "ApprovalRequiredAIFunction", concepts: ["ai-approval"] },
        { id: "f2", q: "Fill the gap so that the yes is only good for the record as it was shown.", src: C`var shown = new Homework("Essay", "Monday");
var now = new Homework("Essay", "Friday");
Console.WriteLine(now @@ shown ? "run it" : "ask again");

record Homework(string Title, string Due);`, out: "ask again", answer: "==", concepts: ["ai-yes"] }
      ],
      bug: [
        { id: "b1", q: "The person says no. It should print `2 left`.", src: C`List<string> homework = ["Exercise 4B", "Read chapter 2"];
AIFunction delete = AIFunctionFactory.Create((string title) => { homework.Remove(title); return "Deleted."; }, "delete_homework", "Deletes homework.");
var options = new ChatOptions { Tools = [delete] };
IChatClient client = new FunctionInvokingChatClient(new ScriptedClient(Reply.Ask("delete_homework", ("title", "Exercise 4B")), "All right."));
List<ChatMessage> history = [new ChatMessage(ChatRole.User, "Remove 4B.")];

ChatResponse response = await client.GetResponseAsync(history, options);
history.AddMessages(response);
var requests = response.Messages.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>().ToList();
if (requests.Count > 0)
{
    history.Add(new ChatMessage(ChatRole.User, [.. requests.Select(r => r.CreateResponse(false))]));
    await client.GetResponseAsync(history, options);
}
Console.WriteLine($"{homework.Count} left");` + LIB_APPROVE, out: "2 left", fixedText: "asks before it deletes", why: "The tool is not marked, so it ran at once and there was nothing to say no to. Offer `new ApprovalRequiredAIFunction(delete)`.", concepts: ["ai-approval"] },
        { id: "b2", q: "It should print `run ask ask`: a tool nobody sorted must ask.", src: C`HashSet<string> changing = ["delete_homework"];
string[] tools = ["list_homework", "delete_homework", "email_homework"];
Console.WriteLine(string.Join(" ", tools.Select(tool => changing.Contains(tool) ? "ask" : "run")));`, out: "run ask ask", fixedText: "lists what is safe instead", why: "A list of dangerous tools misses the new one. Keep a list of the reading ones, `[\"list_homework\"]`, and ask for all the rest.", concepts: ["ai-tool-tiers"] }
      ]
    },
    flashcards: [
      ["What does ApprovalRequiredAIFunction do?", "It marks a tool. The library's loop then hands you a request instead of running it. Called directly, the tool still runs."],
      ["How do you answer a ToolApprovalRequestContent?", "Add a user message holding request.CreateResponse(approved, reason), and call the client again."],
      ["What does the model get after a no?", "A result saying that the call was rejected, with your reason."],
      ["The model asks for a read and a delete in one turn. What comes back?", "Both, as approval requests. Say yes to the read in code and ask the person about the delete."],
      ["Who writes the question that the person sees?", "Your program, from the call's arguments and your own data. Never the model."],
      ["What does a yes cover?", "One call with its exact arguments, on the record as it was shown, for a short time."],
      ["Which change may run without asking?", "One that you can put back exactly, when you show it and offer Undo."],
      ["Why list the tools that may run, and not those that must ask?", "A new tool that nobody sorted then asks. The other way round, it would run."]
    ],
    quiz: [
      { q: "The system message says *always ask before deleting*. Is that enough?", opts: ["yes, models follow the system message", "no, nothing in the code would stop a deletion", "yes, if it is written twice", "no, it has to be in the user message"], ans: 1, why: "A prompt is a request to the model. Only your code can hold a tool back." },
      { q: "A dialog says `Delete h2?` What is wrong with it?", opts: ["it should have been asked by the model", "it needs a third button", "h2 may not be a string", "nobody can tell what they are agreeing to"], ans: 3, why: "Show the title and what will happen, looked up from the id." },
      { q: "The user edits the essay while the question *Delete the essay?* is open, then presses yes.", opts: ["ask again, about the new one", "delete it: a yes is a yes", "delete it and keep the edit", "let the model decide"], ans: 0, why: "The yes was about what they were shown." },
      { q: "A web page sends back a whole `ToolApprovalResponseContent` as JSON. Why is that unsafe?", opts: ["JSON cannot hold a yes or a no", "it is slower than sending a form", "someone could change the call in it", "the library refuses such answers"], ans: 2, why: "Take only the id and the yes or no, and build the answer from the request you kept." }
    ]
  });

  var SORTS = C`string? line;
while ((line = Console.ReadLine()) is not null && line != "")   // delete_homework consequential default
{
    string[] parts = line.Split(' ');
    Console.WriteLine($"{parts[0]}: {Decide(parts[1], parts[2])}");
}
`;
  var PERSON = C`List<string> homework = ["Exercise 4B", "Read chapter 2", "Essay on the Somme"];
AIFunction count = AIFunctionFactory.Create(() => homework.Count, "count_homework", "How much homework is on the list.");
AIFunction delete = AIFunctionFactory.Create((string title) => homework.Remove(title) ? $"Deleted {title}." : $"There is no {title}.", "delete_homework", "Deletes one piece of homework.");

// asks for the count and for one deletion a title, then repeats what it was told
var model = new ScriptedClient(messages =>
{
    if (messages[^1].Role == ChatRole.Tool)
        return "I was told: " + string.Join(" ", messages.SelectMany(m => m.Contents).OfType<FunctionResultContent>().Select(r => r.Result));
    Reply reply = Reply.Ask("count_homework");
    foreach (string title in messages[^1].Text.Split(", ")) reply = reply.And("delete_homework", ("title", title));
    return reply;
});
string question = Console.ReadLine() ?? "";   // the titles to delete, then one line for each answer
`;
  var DESK = C`var homework = new Dictionary<string, Homework>
{
    ["h1"] = new("Exercise 4B", "Thursday"),
    ["h2"] = new("Essay", "Monday")
};
`;

  K.add({ tasks: {
    "T3.8-sort": { lesson: "T3.8", title: "Run, ask or refuse", tier: "warm-up", minutes: 12, concepts: ["ai-tool-tiers"],
      statement: ["Each line holds a tool's name, its kind and the user's setting for it: `add_homework undoable ask`. Write `Decide(string kind, string setting)`, which gives `run`, `ask` or `refuse`.", { ul: [
        "The setting `never` refuses any tool.",
        "`reading` and `undoable` tools run, unless the setting is `ask`.",
        "A `consequential` tool asks, even when the setting is `always`.",
        "A kind you do not know asks, whatever `always` says."
      ] }],
      starter: SORTS,
      examples: [{ stdin: "list_homework reading default\nadd_homework undoable ask\ndelete_homework consequential default\ndelete_homework consequential never", out: "list_homework: run\nadd_homework: ask\ndelete_homework: ask\ndelete_homework: refuse" }],
      hidden: [{ stdin: "delete_homework consequential always\nadd_homework undoable always\nsend_email unknown always\nsend_email unknown never\nlist_homework reading ask", out: "delete_homework: ask\nadd_homework: run\nsend_email: ask\nsend_email: refuse\nlist_homework: ask" }],
      rules: [noUse(/"(list|add|delete)_homework"/, "Decide by the kind and the setting, not by the tool's name.")],
      hints: ["Check never first: it wins over everything.", "Then say what may run: kind is \"reading\" or \"undoable\", and setting is not \"ask\".", "Everything that is left asks. An unknown kind falls there by itself."],
      answer: SORTS + C`
static string Decide(string kind, string setting) =>
    setting == "never" ? "refuse"
    : kind is "reading" or "undoable" && setting != "ask" ? "run"
    : "ask";` },
    "T3.8-ask": { lesson: "T3.8", title: "Ask the person", tier: "core", minutes: 25, concepts: ["ai-approval"], requires: ["ai-tools"],
      statement: ["The first line names homework to delete, with commas between. The starter's stand-in asks for `count_homework` and for one `delete_homework` a title, all in one turn. The lines after it are the person's answers, in order.", "Offer both tools so that deleting waits for a yes. Then answer every request:", { ul: [
        "`count_homework`: yes, without asking.",
        "A title that is not on the list: no, with the reason `There is no TITLE.` Ask the person nothing.",
        "Otherwise read a line and print `Delete \"TITLE\"? LINE`. Only `yes` is a yes. A no has the reason `The user said no.`"
      ] }, "Print the model's answer, and then `left: ` with the titles that remain."],
      starter: PERSON + LIB_APPROVE,
      examples: [{ stdin: "Exercise 4B, Read chapter 2\nyes\nno", out: "Delete \"Exercise 4B\"? yes\nDelete \"Read chapter 2\"? no\nI was told: Tool call invocation rejected. The user said no. 3 Deleted Exercise 4B.\nleft: Read chapter 2, Essay on the Somme" }],
      hidden: [{ stdin: "Poster, Essay on the Somme\nyes", out: "Delete \"Essay on the Somme\"? yes\nI was told: Tool call invocation rejected. There is no Poster. 3 Deleted Essay on the Somme.\nleft: Exercise 4B, Read chapter 2" }, { stdin: "Exercise 4B\nYES please", out: "Delete \"Exercise 4B\"? YES please\nI was told: Tool call invocation rejected. The user said no. 3\nleft: Exercise 4B, Read chapter 2, Essay on the Somme" }],
      rules: [uses(/ApprovalRequiredAIFunction/, "Mark the deleting tool with ApprovalRequiredAIFunction."), uses(/CreateResponse/, "Answer each request with CreateResponse.", "answers")],
      hints: ["var options = new ChatOptions { Tools = [count, new ApprovalRequiredAIFunction(delete)] }; IChatClient client = new FunctionInvokingChatClient(model); and a history that starts with the question.", "After the first call and AddMessages, go through response.Messages.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>(). The call is (FunctionCallContent)request.ToolCall and its title is $\"{call.Arguments?[\"title\"]}\".", "Collect the answers in one List<AIContent>, add new ChatMessage(ChatRole.User, answers) to the history, and call the client once more."],
      answer: PERSON + C`
var options = new ChatOptions { Tools = [count, new ApprovalRequiredAIFunction(delete)] };
IChatClient client = new FunctionInvokingChatClient(model);
List<ChatMessage> history = [new ChatMessage(ChatRole.User, question)];
ChatResponse response = await client.GetResponseAsync(history, options);
history.AddMessages(response);

List<AIContent> answers = [];
foreach (ToolApprovalRequestContent request in response.Messages.SelectMany(m => m.Contents).OfType<ToolApprovalRequestContent>())
    answers.Add(Answer(request));
history.Add(new ChatMessage(ChatRole.User, answers));
Console.WriteLine(await client.GetResponseAsync(history, options));
Console.WriteLine($"left: {string.Join(", ", homework)}");

ToolApprovalResponseContent Answer(ToolApprovalRequestContent request)
{
    var call = (FunctionCallContent)request.ToolCall;
    if (call.Name == "count_homework") return request.CreateResponse(true);
    string title = $"{call.Arguments?["title"]}";
    if (!homework.Contains(title)) return request.CreateResponse(false, $"There is no {title}.");
    string? typed = Console.ReadLine();
    Console.WriteLine($"Delete \"{title}\"? {typed}");
    return typed == "yes" ? request.CreateResponse(true) : request.CreateResponse(false, "The user said no.");
}` + LIB_APPROVE },
    "T3.8-yes": { lesson: "T3.8", title: "Is that yes still good?", tier: "stretch", minutes: 25, concepts: ["ai-yes"],
      statement: ["Keep one waiting question about a deletion, and decide what a yes is worth. Read commands:", { ul: [
        "`ask ID` prints `Delete \"TITLE\", due DAY?` and waits for an answer. It takes the place of an older question. An unknown id prints `There is no ID.` and changes nothing.",
        "`edit ID DAY` changes when it is due, and prints nothing. `wait N` lets N minutes pass, and prints nothing.",
        "`no` prints `Kept.`",
        "`yes` prints `Too old. Ask again.` when more than 2 minutes have passed since the question; else `It has changed. Ask again.` when the homework is not as it was shown; else it deletes it and prints `Deleted TITLE.`"
      ] }, "After any `yes` or `no` the question is gone. With none waiting, both print `Nothing is waiting.`"],
      starter: DESK + C`
record Homework(string Title, string Due);`,
      examples: [{ stdin: "ask h2\nyes\nask h1\nedit h1 Friday\nyes\nask h1\nwait 3\nyes", out: "Delete \"Essay\", due Monday?\nDeleted Essay.\nDelete \"Exercise 4B\", due Thursday?\nIt has changed. Ask again.\nDelete \"Exercise 4B\", due Friday?\nToo old. Ask again." }],
      hidden: [{ stdin: "yes\nask h1\nask h2\nask h9\nyes\nyes\nask h1\nno\nask h2", out: "Nothing is waiting.\nDelete \"Exercise 4B\", due Thursday?\nDelete \"Essay\", due Monday?\nThere is no h9.\nDeleted Essay.\nNothing is waiting.\nDelete \"Exercise 4B\", due Thursday?\nKept.\nThere is no h2." }, { stdin: "ask h1\nwait 2\nedit h1 Friday\nedit h1 Thursday\nyes\nwait 5\nask h2\nwait 1\nwait 2\nedit h2 Sunday\nyes\nno", out: "Delete \"Exercise 4B\", due Thursday?\nDeleted Exercise 4B.\nDelete \"Essay\", due Monday?\nToo old. Ask again.\nNothing is waiting." }],
      rules: [],
      hints: ["int minute = 0; and Waiting? waiting = null; with record Waiting(string Id, Homework Seen, int Minute);", "ask: waiting = new Waiting(id, homework[id], minute). edit: homework[id] = homework[id] with { Due = day };", "yes: take a copy and set waiting = null first. Then check the age, then homework.GetValueOrDefault(asked.Id) != asked.Seen, then remove."],
      answer: DESK + C`
int minute = 0;
Waiting? waiting = null;
string? line;
while ((line = Console.ReadLine()) is not null && line != "")
{
    string[] parts = line.Split(' ');
    switch (parts[0])
    {
        case "ask" when homework.TryGetValue(parts[1], out Homework? work):
            waiting = new Waiting(parts[1], work, minute);
            Console.WriteLine($"Delete \"{work.Title}\", due {work.Due}?");
            break;
        case "ask":
            Console.WriteLine($"There is no {parts[1]}.");
            break;
        case "edit":
            homework[parts[1]] = homework[parts[1]] with { Due = parts[2] };
            break;
        case "wait":
            minute += int.Parse(parts[1]);
            break;
        default:
            Console.WriteLine(Answer(parts[0] == "yes"));
            break;
    }
}

string Answer(bool yes)
{
    if (waiting is not { } asked) return "Nothing is waiting.";
    waiting = null;
    if (!yes) return "Kept.";
    if (minute - asked.Minute > 2) return "Too old. Ask again.";
    if (homework.GetValueOrDefault(asked.Id) != asked.Seen) return "It has changed. Ask again.";
    homework.Remove(asked.Id);
    return $"Deleted {asked.Seen.Title}.";
}

record Homework(string Title, string Due);
record Waiting(string Id, Homework Seen, int Minute);` }
  } });

  /* ================================================================
     retrieval cards for T3.8
     ================================================================ */
  K.add({ cards: {
    "t3c-approve": { title: "Mark it and answer it", lesson: "T3.8", concepts: ["ai-approval"], kind: "write",
      vary: function (r) {
        var t = pick(r, [["send_note", "to", "Sent to ", "Send to "], ["buy_item", "item", "Bought ", "Buy "], ["delete_page", "title", "Deleted ", "Delete "], ["book_room", "room", "Booked ", "Book "]]);
        var top = "AIFunction act = AIFunctionFactory.Create((string " + t[1] + ") => $\"" + t[2] + "{" + t[1] + "}.\", \"" + t[0] + "\", \"" + t[3] + "something.\");\nstring name = Console.ReadLine() ?? \"\", typed = Console.ReadLine() ?? \"\";   // what to act on, then yes or no\nvar model = new ScriptedClient(messages => messages[^1].Contents[0] is FunctionResultContent result ? $\"{result.Result}\" : Reply.Ask(\"" + t[0] + "\", (\"" + t[1] + "\", name)));\n";
        var names = ["Ada", "Room 5", "Tea", "Page 9"], a = pick(r, names), b = pick(r, names);
        return { prompt: "Offer `act` so that it waits for a yes, and ask the model anything. It makes one request. Print `" + t[3] + "NAME?` from the call's argument `" + t[1] + "`, answer it with the typed `yes` (anything else is a no), and print the model's answer.",
          label: "the tool " + t[0], params: [t[0]],
          starter: top + LIB_APPROVE,
          cases: [{ stdin: a + "\nyes", out: t[3] + a + "?\n" + t[2] + a + "." }, { stdin: b + "\nno", out: t[3] + b + "?\nTool call invocation rejected." }, { stdin: b + "\n", out: t[3] + b + "?\nTool call invocation rejected." }],
          rules: [uses(/ApprovalRequiredAIFunction/, "Mark the tool with ApprovalRequiredAIFunction."), uses(/CreateResponse/, "Answer with CreateResponse.", "answers")],
          hint: "new ApprovalRequiredAIFunction(act), a FunctionInvokingChatClient, then CreateResponse(typed == \"yes\") in a user message on the same history.",
          answer: top + "var options = new ChatOptions { Tools = [new ApprovalRequiredAIFunction(act)] };\nIChatClient client = new FunctionInvokingChatClient(model);\nList<ChatMessage> history = [new ChatMessage(ChatRole.User, \"Please do it.\")];\nhistory.AddMessages(await client.GetResponseAsync(history, options));\n\nvar request = (ToolApprovalRequestContent)history[^1].Contents[0];\nvar call = (FunctionCallContent)request.ToolCall;\nConsole.WriteLine($\"" + t[3] + "{call.Arguments?[\"" + t[1] + "\"]}?\");\nhistory.Add(new ChatMessage(ChatRole.User, [request.CreateResponse(typed == \"yes\")]));\nConsole.WriteLine(await client.GetResponseAsync(history, options));" + LIB_APPROVE };
      } },
    "t3c-tiers": { title: "Run, ask or never?", lesson: "T3.8", concepts: ["ai-tool-tiers"], kind: "predict",
      vary: function (r) {
        var rows = [], kinds = ["Read", "Undoable", "Consequential"], sets = ["null", "\"ask\"", "\"never\"", "\"auto\""], i;
        for (i = 0; i < 3; i++) rows.push("(Tier." + (i === 0 ? "Consequential" : pick(r, kinds)) + ", " + pick(r, sets) + ")");
        if (r(2)) rows.reverse();
        return { prompt: "What does this print?", label: "three tools and a user's settings", params: [],
          src: "(Tier Tier, string? Setting)[] tools = [" + rows.join(", ") + "];\nConsole.WriteLine(string.Join(\" \", tools.Select(t => Mode(t.Tier, t.Setting))));\n\nstatic string Mode(Tier tier, string? setting) =>\n    setting == \"never\" ? \"never\"\n    : tier == Tier.Consequential || setting == \"ask\" ? \"ask\"\n    : \"auto\";\n\nenum Tier { Read, Undoable, Consequential }",
          hint: "Never wins. After that, a consequential tool always asks, whatever the setting." };
      } },
    "t3c-yes": { title: "Does this yes still count?", lesson: "T3.8", concepts: ["ai-yes"], kind: "predict",
      vary: function (r) {
        var days = ["Monday", "Friday"], seen = pick(r, days), limit = 2 + r(3), rows = [], i;
        for (i = 0; i < 3; i++) rows.push("(new Homework(\"Essay\", \"" + pick(r, days) + "\"), " + (1 + r(6)) + ")");
        if (r(2)) rows[r(3)] = "(null, 1)";
        return { prompt: "What does this print?", label: "three answers to one question", params: [],
          src: "var seen = new Homework(\"Essay\", \"" + seen + "\");\n(Homework? Now, int Minutes)[] answers = [" + rows.join(", ") + "];\nforeach (var (now, minutes) in answers)\n    Console.WriteLine(minutes > " + limit + " ? \"too old\" : now != seen ? \"changed\" : \"run\");\n\nrecord Homework(string Title, string Due);",
          hint: "First the age, then the record as it is now against the record as it was shown." };
      } }
  } });
})();
