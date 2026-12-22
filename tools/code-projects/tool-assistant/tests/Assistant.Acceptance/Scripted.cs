using Microsoft.Extensions.AI;

namespace Assistant.Acceptance;

/// <summary>
/// A stand-in that gives the answers it was given, in order, and keeps what it was sent. Like a provider, it
/// refuses a conversation in which a tool request has no result right after it.
/// </summary>
internal sealed class ScriptedModel(params Func<IReadOnlyList<ChatMessage>, AIContent[]>[] turns) : IChatClient
{
    public List<IReadOnlyList<ChatMessage>> Calls { get; } = [];
    public List<string[]> Offered { get; } = [];

    /// <summary>A model that says one thing.</summary>
    public static Func<IReadOnlyList<ChatMessage>, AIContent[]> Say(string text) => _ => [new TextContent(text)];

    /// <summary>A model that asks for one tool or for several.</summary>
    public static Func<IReadOnlyList<ChatMessage>, AIContent[]> Ask(params FunctionCallContent[] calls) => _ => calls;

    public static FunctionCallContent Call(string id, string tool, params (string Name, object? Value)[] arguments)
        => new(id, tool, arguments.ToDictionary(a => a.Name, a => a.Value));

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        // answered approvals stay in the history, and a provider never sees them
        List<ChatMessage> sent = [.. messages
            .Select(m => new ChatMessage(m.Role, [.. m.Contents.Where(c => c is not (ToolApprovalRequestContent or ToolApprovalResponseContent))]))
            .Where(m => m.Contents.Count > 0)];
        CheckLikeAProvider(sent);
        Calls.Add(sent);
        Offered.Add([.. (options?.Tools ?? []).Select(t => t.Name)]);
        if (Calls.Count > turns.Length) throw new InvalidOperationException($"The model was called {Calls.Count} times, and the test expected {turns.Length} at most.");
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, turns[Calls.Count - 1](sent))));
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        => throw new NotSupportedException("These tests do not stream.");

    public object? GetService(Type serviceType, object? serviceKey = null) => null;

    public void Dispose() { }

    /// <summary>The one result that the last call was sent for a request, by the request's id.</summary>
    public string Result(string callId) => Calls[^1].SelectMany(m => m.Contents).OfType<FunctionResultContent>().Single(r => r.CallId == callId).Result?.ToString() ?? "";

    private static void CheckLikeAProvider(List<ChatMessage> messages)
    {
        for (int i = 0; i < messages.Count; i++)
        {
            HashSet<string> open = [.. messages[i].Contents.OfType<FunctionCallContent>().Select(c => c.CallId)];
            for (int next = i + 1; next < messages.Count && messages[next].Role == ChatRole.Tool; next++)
                open.ExceptWith(messages[next].Contents.OfType<FunctionResultContent>().Select(r => r.CallId));
            if (open.Count > 0) throw new InvalidOperationException($"400: {open.First()} has no result right after it.");
        }
    }
}

/// <summary>Two tools that count how often they ran: one reads, and one changes and waits for a yes.</summary>
internal sealed class Desk
{
    public List<string> Reads { get; } = [];
    public List<string> Changes { get; } = [];
    public List<ToolLogEntry> Log { get; } = [];
    public Dictionary<string, string> Rooms { get; } = new() { ["r1"] = "the library", ["r2"] = "the hall" };

    public IReadOnlyList<AITool> Tools =>
    [
        AIFunctionFactory.Create((string day) => { Reads.Add(day); return $"free on {day}"; }, "read_diary", "What is on. Give day (text)."),
        new ApprovalRequiredAIFunction(AIFunctionFactory.Create(
            (string room) => { Changes.Add(room); return $"Booked {room}."; }, "book_room", "Books a room. Give room (its id)."))
    ];

    public string Question(FunctionCallContent call)
    {
        string id = $"{call.Arguments?["room"]}";
        return Rooms.TryGetValue(id, out string? name) ? $"Book {name}?" : throw new ToolException($"There is no room {id}.");
    }

    public AssistantChat Chat(IChatClient model, int maxTurns = 8) => new(model, Tools, Question, maxTurns, Log.Add);
}
