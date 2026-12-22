namespace Notes.Acceptance;

/// <summary>Milestone 2 · index the notes once, and search them.</summary>
public class Milestone2
{
    [Fact]
    public async Task The_notes_are_embedded_in_one_call()
    {
        var generator = Samples.Generator();
        var index = await Samples.IndexAsync(generator);
        Assert.Equal(3, index.Count);
        Assert.Equal(3, Assert.Single(generator.Calls).Count);
    }

    [Fact]
    public async Task A_search_embeds_the_query_and_nothing_else()
    {
        var generator = Samples.Generator();
        var index = await Samples.IndexAsync(generator);
        await index.SearchAsync("loaf");
        await index.SearchAsync("training");
        Assert.Equal(3, generator.Calls.Count);
        Assert.Equal("loaf", Assert.Single(generator.Calls[1]));
        Assert.Equal("training", Assert.Single(generator.Calls[2]));
    }

    [Fact]
    public async Task The_nearest_comes_first_with_its_score()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        var hits = await index.SearchAsync("training");
        Assert.Equal(["match.md", "coach.md"], hits.Select(h => h.Id));
        Assert.Equal(1f, hits[0].Score, 0.0001f);
        Assert.Equal(0.6f, hits[1].Score, 0.0001f);
    }

    [Fact]
    public async Task Notes_under_the_floor_are_left_out()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        Assert.Equal(["match.md"], (await index.SearchAsync("training", floor: 0.7f)).Select(h => h.Id));
        Assert.Empty(await index.SearchAsync("opposite"));
        Assert.Empty(await index.SearchAsync("???"));
    }

    [Fact]
    public async Task At_most_top_notes_are_given()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        Assert.Equal("match.md", Assert.Single(await index.SearchAsync("training", top: 1)).Id);
    }

    [Fact]
    public async Task Equal_scores_come_in_the_order_of_their_ids()
    {
        Note a = new("a.md", "A", "x"), b = new("b.md", "B", "x"), c = new("c.md", "C", "x");
        var generator = Samples.Generator().Knows(a, 1, 0, 0).Knows(b, 2, 0, 0).Knows(c, 4, 0, 0);
        var index = await Samples.IndexAsync(generator, c, a, b);
        Assert.Equal(["a.md", "b.md", "c.md"], (await index.SearchAsync("loaf")).Select(h => h.Id));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task An_empty_query_finds_nothing_and_asks_nobody(string query)
    {
        var generator = Samples.Generator();
        var index = await Samples.IndexAsync(generator);
        Assert.Empty(await index.SearchAsync(query));
        Assert.Single(generator.Calls);
    }

    [Fact]
    public async Task The_callers_token_reaches_the_generator()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        var stopped = new CancellationToken(canceled: true);
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => index.SearchAsync("loaf", token: stopped));
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => new NoteIndex(Samples.Generator(), "hand-1").UpdateAsync([Samples.Bread], stopped));
    }
}
