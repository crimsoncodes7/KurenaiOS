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
})();
