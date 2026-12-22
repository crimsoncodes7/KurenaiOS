using System.Runtime.CompilerServices;
using System.Text.Json;
using Microsoft.Extensions.AI;

namespace Study.Core;

/// <summary>
/// A stand-in for a model, so that the project runs with no network and no key. Given.
/// It is a handful of rules, not a model. It finds the sentence that shares most words with the question,
/// says it again and quotes it. It has two faults on purpose: it answers a question that the sentence does
/// not answer, when enough words are the same; and when it is asked why, it makes up a reason as well.
/// It reads the JSON that BRIEF.md describes, and it replies in the JSON of <see cref="Grounded"/>.
/// </summary>
public class DemoModel : IChatClient
{
    private static readonly HashSet<string> Small =
        ["the", "and", "for", "you", "are", "was", "with", "that", "this", "when", "what", "where", "why", "who", "how", "does", "from", "its", "has", "have"];

    public Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, Reply([.. messages]))));
    }

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        foreach (ChatResponseUpdate update in (await GetResponseAsync(messages, options, cancellationToken)).ToChatResponseUpdates())
            yield return update;
    }

    public object? GetService(Type serviceType, object? serviceKey = null) => null;

    public void Dispose() => GC.SuppressFinalize(this);

    private static string Reply(List<ChatMessage> messages)
    {
        if (messages.Select(m => Read(m.Text)).LastOrDefault(p => p is not null) is not { } prompt)
            return "I can only read a question and its sources as JSON.";

        HashSet<string> asked = Words(prompt.Question);
        Statement? best = null;
        int most = 1;
        foreach (PromptSource source in prompt.Sources)
            foreach (string sentence in source.Text.ReplaceLineEndings(" ").Split(". ").Select(s => s.Trim().TrimEnd('.')))
            {
                int here = Words(sentence).Intersect(asked).Count(), all = Words($"{source.Note} {sentence}").Intersect(asked).Count();
                if (here == 0 || all <= most) continue;
                most = all;
                best = new Statement(sentence, source.Source, sentence);
            }

        List<Statement> statements = best is null ? [] : [best];
        if (best is not null && prompt.Question.StartsWith("Why", StringComparison.OrdinalIgnoreCase))
            statements.Add(new Statement("It has always been done like that", best.Source, "it has always been done like that"));
        return JsonSerializer.Serialize(new Grounded(statements), JsonSerializerOptions.Web);
    }

    private static Prompt? Read(string text)
    {
        try { return JsonSerializer.Deserialize<Prompt>(text, JsonSerializerOptions.Web) is { Question: not null, Sources: not null } prompt ? prompt : null; }
        catch (JsonException) { return null; }
    }

    private static HashSet<string> Words(string text)
        => [.. new string([.. text.ToLowerInvariant().Select(c => char.IsLetterOrDigit(c) ? c : ' ')])
            .Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length > 2 && !Small.Contains(w)).Select(w => w.TrimEnd('s'))];

    private sealed record Prompt(string Question, List<PromptSource> Sources);

    private sealed record PromptSource(int Source, string Note, string Text);
}
