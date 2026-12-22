namespace Notes.Acceptance;

/// <summary>Milestone 3 · embed only what changed.</summary>
public class Milestone3
{
    static readonly Note LongerBread = Samples.Bread with { Text = "Leave the dough for two hours." };

    [Fact]
    public async Task The_first_update_adds_everything()
    {
        var index = new NoteIndex(Samples.Generator(), "hand-1");
        Assert.Equal(new IndexChanges(3, 0, 0, 0), await index.UpdateAsync([Samples.Bread, Samples.Match, Samples.Coach]));
    }

    [Fact]
    public async Task When_nothing_changed_nobody_is_asked()
    {
        var generator = Samples.Generator();
        var index = await Samples.IndexAsync(generator);
        Assert.Equal(new IndexChanges(0, 0, 0, 3), await index.UpdateAsync([Samples.Coach, Samples.Bread, Samples.Match]));
        Assert.Single(generator.Calls);
    }

    [Fact]
    public async Task Only_new_and_changed_notes_are_embedded_in_one_call()
    {
        Note soup = new("soup.md", "Soup", "Two leeks.");
        var generator = Samples.Generator().Knows(LongerBread, 1, 1, 0).Knows(soup, 1, 0, 0);
        var index = await Samples.IndexAsync(generator);
        Assert.Equal(new IndexChanges(1, 1, 1, 1), await index.UpdateAsync([LongerBread, Samples.Match, soup]));
        Assert.Equal(2, generator.Calls.Count);
        Assert.Equal(new[] { LongerBread.Content, soup.Content }.Order(), generator.Calls[1].Order());
        Assert.Equal(3, index.Count);
    }

    [Fact]
    public async Task A_changed_title_is_a_change()
    {
        Note renamed = Samples.Bread with { Title = "White bread" };
        var index = await Samples.IndexAsync(Samples.Generator().Knows(renamed, 1, 0, 0), Samples.Bread);
        Assert.Equal(new IndexChanges(0, 1, 0, 0), await index.UpdateAsync([renamed]));
    }

    [Fact]
    public async Task A_search_uses_the_new_vector()
    {
        var index = await Samples.IndexAsync(Samples.Generator().Knows(LongerBread, 0, 1, 0), Samples.Bread);
        await index.UpdateAsync([LongerBread]);
        Assert.Empty(await index.SearchAsync("loaf"));
        Assert.Equal("bread.md", Assert.Single(await index.SearchAsync("training")).Id);
    }

    [Fact]
    public async Task A_note_that_is_gone_is_not_found()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        Assert.Equal(new IndexChanges(0, 0, 2, 1), await index.UpdateAsync([Samples.Match]));
        Assert.Empty(await index.SearchAsync("loaf"));
        Assert.Equal(1, index.Count);
    }

    [Fact]
    public async Task When_the_generator_fails_the_old_index_still_works()
    {
        var generator = Samples.Generator().Knows(LongerBread, 1, 1, 0);
        var index = await Samples.IndexAsync(generator);
        generator.Fails = true;
        await Assert.ThrowsAsync<HttpRequestException>(() => index.UpdateAsync([LongerBread]));
        generator.Fails = false;
        Assert.Equal(3, index.Count);
        Assert.Equal(1f, Assert.Single(await index.SearchAsync("loaf")).Score, 0.0001f);
        Assert.Equal(new IndexChanges(0, 1, 2, 0), await index.UpdateAsync([LongerBread]));
    }
}
