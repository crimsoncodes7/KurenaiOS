namespace Study.Acceptance;

/// <summary>Milestone 1 · cut the notes into chunks.</summary>
public class Milestone1
{
    private static string[] Show(IEnumerable<Chunk> chunks) => [.. chunks.Select(c => $"{c.Id} | {c.Heading} | {c.Text}")];

    [Fact]
    public void Each_heading_has_its_own_chunk_with_the_headings_above_it()
    {
        var note = new Note("cs/sorting.md", "# Sorting\nPut things in order.\n\n## Bubble sort\nSwap neighbours.\n\n## Merge sort\nSplit, then merge.\n");
        Assert.Equal(
            ["cs/sorting.md#1 | Sorting | Put things in order.", "cs/sorting.md#2 | Sorting > Bubble sort | Swap neighbours.", "cs/sorting.md#3 | Sorting > Merge sort | Split, then merge."],
            Show(Chunker.Cut(note)));
    }

    [Fact]
    public void A_heading_with_no_text_makes_no_chunk_and_uses_no_number()
    {
        var note = new Note("a.md", "# A\n\n## Empty\n\n   \n## Full\nText.\n## Last");
        Assert.Equal(["a.md#1 | A > Full | Text."], Show(Chunker.Cut(note)));
        Assert.Empty(Chunker.Cut(new Note("b.md", " \n\n")));
    }

    [Fact]
    public void Without_a_title_the_files_name_is_used()
    {
        Assert.Equal(["school/trip.md#1 | trip | Bring lunch.", "school/trip.md#2 | trip > Coach | At nine."],
            Show(Chunker.Cut(new Note("school/trip.md", "Bring lunch.\n## Coach\nAt nine."))));
    }

    [Fact]
    public void Lines_that_end_as_on_Windows_are_read_too()
    {
        Assert.Equal(["a.md#1 | A > B | One.\nTwo."], Show(Chunker.Cut(new Note("a.md", "# A\r\n## B\r\nOne.\r\nTwo.\r\n"))));
    }

    [Fact]
    public void A_comment_inside_a_code_fence_is_not_a_heading()
    {
        Chunk chunk = Assert.Single(Chunker.Cut(new Note("py.md", "# Python\nAdd up:\n```python\n# the total\n## so far\nx = 1\n```\nDone.")));
        Assert.Equal("Python", chunk.Heading);
        Assert.Contains("# the total\n## so far", chunk.Text);
    }

    [Fact]
    public void After_a_code_fence_headings_count_again()
    {
        var note = new Note("py.md", "# Python\n```\n# a comment\n```\n## Loops\nAgain and again.");
        Assert.Equal(["py.md#1 | Python | ```\n# a comment\n```", "py.md#2 | Python > Loops | Again and again."], Show(Chunker.Cut(note)));
    }

    [Fact]
    public void A_deeper_heading_stays_in_the_text()
    {
        Chunk chunk = Assert.Single(Chunker.Cut(new Note("a.md", "# A\n### Small\nText.")));
        Assert.Equal("### Small\nText.", chunk.Text);
    }

    [Fact]
    public void A_long_text_is_cut_between_sentences()
    {
        var note = new Note("a.md", "# A\n## B\nOne two three. Four five! Six seven? Eight nine ten eleven.");
        Assert.Equal(
            ["a.md#1 | A > B | One two three. Four five!", "a.md#2 | A > B | Six seven?", "a.md#3 | A > B | Eight nine ten eleven."],
            Show(Chunker.Cut(note, maxWords: 5)));
        Assert.Single(Chunker.Cut(note, maxWords: 11));
    }

    [Fact]
    public void A_sentence_may_end_at_a_line_end_and_the_text_stays_as_it_was()
    {
        var note = new Note("a.md", "One two.\nThree four.\n\nFive  six. Seven.");
        Assert.Equal(["One two.\nThree four.", "Five  six. Seven."], Chunker.Cut(note, maxWords: 4).Select(c => c.Text));
    }

    [Fact]
    public void A_full_stop_inside_a_number_is_not_the_end_of_a_sentence()
    {
        var note = new Note("a.md", "# A\nThe 8.12 train is quickest. It takes an hour.");
        Assert.Equal(["The 8.12 train is quickest.", "It takes an hour."], Chunker.Cut(note, maxWords: 5).Select(c => c.Text));
    }

    [Fact]
    public void A_sentence_over_the_limit_stays_whole_and_nothing_is_lost()
    {
        const string text = "Short one. This sentence has far more words than the limit allows. The end.";
        var chunks = Chunker.Cut(new Note("a.md", text), maxWords: 4);
        Assert.Equal(["Short one.", "This sentence has far more words than the limit allows.", "The end."], chunks.Select(c => c.Text));
    }

    [Fact]
    public void A_limit_under_one_is_refused()
        => Assert.Throws<ArgumentOutOfRangeException>(() => Chunker.Cut(new Note("a.md", "Text."), 0));
}
