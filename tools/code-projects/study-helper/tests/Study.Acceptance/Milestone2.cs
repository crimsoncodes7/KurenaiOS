using static Study.Acceptance.School;

namespace Study.Acceptance;

/// <summary>Milestone 2 · index the chunks once, and find the few that matter.</summary>
public class Milestone2
{
    private static string[] Ids(IEnumerable<Found> found) => [.. found.Select(f => f.Chunk.Id)];

    [Fact]
    public async Task The_chunks_are_embedded_in_one_call_with_their_headings()
    {
        var generator = Generator();
        ChunkIndex index = await IndexAsync(generator);
        Assert.Equal(3, index.Count);
        Assert.Equal([Hours.Content, Canteen.Content, Coach.Content], Assert.Single(generator.Calls));
    }

    [Fact]
    public async Task No_chunks_are_no_call_and_a_later_call_adds_more()
    {
        var generator = Generator();
        var index = new ChunkIndex(generator);
        await index.AddAsync([]);
        Assert.Empty(generator.Calls);
        await index.AddAsync([Hours]);
        await index.AddAsync([Coach]);
        Assert.Equal(2, index.Count);
    }

    [Fact]
    public async Task When_the_generator_fails_the_index_is_as_it_was()
    {
        var generator = Generator();
        ChunkIndex index = await IndexAsync(generator, Hours);
        generator.Fails = true;
        await Assert.ThrowsAsync<HttpRequestException>(() => index.AddAsync([Coach]));
        Assert.Equal(1, index.Count);
    }

    [Fact]
    public async Task The_nearest_comes_first_with_its_score()
    {
        ChunkIndex index = await IndexAsync(Generator());
        var found = await index.SearchAsync("closing time?");
        Assert.Equal(["library.md#1", "canteen.md#1"], Ids(found));
        Assert.Equal(1f, found[0].Score, 0.0001f);
        Assert.Equal(0.6f, found[1].Score, 0.0001f);
    }

    [Fact]
    public async Task A_search_embeds_the_question_alone()
    {
        var generator = Generator();
        ChunkIndex index = await IndexAsync(generator);
        await index.SearchAsync("soup?");
        Assert.Equal(2, generator.Calls.Count);
        Assert.Equal("soup?", Assert.Single(generator.Calls[1]));
    }

    [Fact]
    public async Task A_floor_and_a_top_hold_the_number_down()
    {
        ChunkIndex index = await IndexAsync(Generator());
        Assert.Equal(["library.md#1"], Ids(await index.SearchAsync("closing time?", floor: 0.7f)));
        Assert.Equal(["library.md#1"], Ids(await index.SearchAsync("closing time?", top: 1)));
        Assert.Empty(await index.SearchAsync("the pool?"));
        Assert.Empty(await index.SearchAsync("???"));
    }

    [Fact]
    public async Task Equal_scores_keep_the_order_they_were_added_in()
    {
        Chunk b = new("b.md#1", "B", "x"), a = new("a.md#1", "A", "x"), c = new("c.md#1", "C", "x");
        ChunkIndex index = await IndexAsync(Generator().Knows(b, 1, 0, 0).Knows(a, 2, 0, 0).Knows(c, 4, 0, 0), b, a, c);
        Assert.Equal(["b.md#1", "a.md#1", "c.md#1"], Ids(await index.SearchAsync("closing time?")));
    }

    [Fact]
    public async Task What_does_not_fit_in_the_words_is_passed_over()
    {
        Chunk first = new("a.md#1", "A", "one two three four"), large = new("a.md#2", "A", "one two three\nfour five six seven"), small = new("a.md#3", "A", "one two");
        ChunkIndex index = await IndexAsync(Generator().Knows(first, 1, 0, 0).Knows(large, 4, 3, 0).Knows(small, 3, 4, 0), first, large, small);
        Assert.Equal(["a.md#1", "a.md#3"], Ids(await index.SearchAsync("closing time?", maxWords: 6)));
        Assert.Equal(["a.md#1", "a.md#2"], Ids(await index.SearchAsync("closing time?", maxWords: 11)));
        Assert.Equal(["a.md#1", "a.md#3"], Ids(await index.SearchAsync("closing time?", top: 2, maxWords: 6)));
    }

    [Theory]
    [InlineData("")]
    [InlineData("  \n")]
    public async Task A_blank_question_finds_nothing_and_asks_nobody(string question)
    {
        var generator = Generator();
        ChunkIndex index = await IndexAsync(generator);
        Assert.Empty(await index.SearchAsync(question));
        Assert.Single(generator.Calls);
    }

    [Fact]
    public async Task The_callers_token_reaches_the_generator()
    {
        ChunkIndex index = await IndexAsync(Generator());
        var stopped = new CancellationToken(canceled: true);
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => index.SearchAsync("soup?", token: stopped));
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => new ChunkIndex(Generator()).AddAsync([Hours], stopped));
    }
}
