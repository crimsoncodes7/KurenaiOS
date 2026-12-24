using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;

namespace Planner.Layers;

/// <summary>Milestone 4 · An ordinary no is a Result; a broken file is still an exception.
/// The planner is called through dynamic, so that this file builds before it exists.</summary>
public class Milestone4 : IDisposable
{
    readonly string _folder = Path.Combine(Path.GetTempPath(), "kurenai-results-" + Guid.NewGuid().ToString("N"));
    readonly ServiceProvider _provider;
    readonly IServiceScope _scope;
    readonly dynamic _planner;

    string DataFile => Path.Combine(_folder, "topics.json");

    public Milestone4()
    {
        // eight in the evening in Greenwich, already the next morning here
        var clock = new FakeTimeProvider(new DateTimeOffset(2026, 5, 1, 20, 0, 0, TimeSpan.Zero));
        clock.SetLocalTimeZone(TimeZoneInfo.CreateCustomTimeZone("here", TimeSpan.FromHours(9), "here", "here"));
        _provider = Wiring.Services(("Planner:DataFile", DataFile)).With(clock).Checked();
        _scope = _provider.CreateScope();
        _planner = _scope.ServiceProvider.GetRequiredService(Solution.PublicType("Planner.Core", "StudyPlanner"));
    }

    public void Dispose()
    {
        _scope.Dispose();
        _provider.Dispose();
        if (Directory.Exists(_folder)) Directory.Delete(_folder, recursive: true);
    }

    [Fact]
    public void Each_method_promises_a_Result()
    {
        Type result = Solution.PublicType("Planner.Core", "Result"), planner = Solution.PublicType("Planner.Core", "StudyPlanner");
        foreach (string name in new[] { "AddAsync", "RateAsync", "NextAsync" })
        {
            Type returned = planner.GetMethod(name)?.ReturnType ?? throw new Xunit.Sdk.XunitException("StudyPlanner has no single public method " + name + ".");
            Assert.True(returned.IsGenericType && returned.GetGenericTypeDefinition() == typeof(Task<>)
                && returned.GetGenericArguments()[0] is { IsGenericType: true } inside && inside.GetGenericTypeDefinition() == result, name + " returns a Task<Result<…>>");
        }
    }

    [Fact]
    public async Task A_yes_carries_the_topic()
    {
        dynamic added = await _planner.AddAsync("CS", " Big O ", CancellationToken.None);
        Assert.True((bool)added.IsOk);
        Assert.Equal("1 cs Big O 1", $"{added.Value.Id} {added.Value.Subject} {added.Value.Name} {added.Value.Confidence}");
        dynamic next = await _planner.NextAsync(5, CancellationToken.None);
        Assert.Single((System.Collections.IEnumerable)next.Value);      // any kind of list will do
    }

    [Fact]
    public async Task A_no_carries_the_reason_and_saves_nothing()
    {
        await _planner.AddAsync("cs", "Big O", CancellationToken.None);
        string before = File.ReadAllText(DataFile);
        No(await _planner.AddAsync("cs", "   ", CancellationToken.None), "Give the topic a name.");
        No(await _planner.AddAsync("CS", "BIG O", CancellationToken.None), "cs already has BIG O.");
        No(await _planner.RateAsync(1, 6, CancellationToken.None), "Confidence is 1 to 5.");
        No(await _planner.RateAsync(9, 3, CancellationToken.None), "There is no topic 9.");
        No(await _planner.NextAsync(0, CancellationToken.None), "Ask for at least one topic.");
        Assert.Equal(before, File.ReadAllText(DataFile));

        static void No(dynamic result, string reason)
        {
            Assert.False((bool)result.IsOk);
            Assert.Equal(reason, (string)result.Error);
        }
    }

    [Fact]
    public async Task Today_comes_from_the_clock_in_the_container()
    {
        await _planner.AddAsync("cs", "Big O", CancellationToken.None);
        dynamic rated = await _planner.RateAsync(1, 4, CancellationToken.None);
        Assert.Equal(new DateOnly(2026, 5, 2), (DateOnly)rated.Value.LastStudied);
    }

    [Fact]
    public async Task A_broken_file_is_not_an_ordinary_no()
    {
        Directory.CreateDirectory(_folder);
        await File.WriteAllTextAsync(DataFile, "{ this is not json");
        await Assert.ThrowsAsync<InvalidDataException>(async () => await _planner.AddAsync("cs", "Big O", CancellationToken.None));
    }
}
