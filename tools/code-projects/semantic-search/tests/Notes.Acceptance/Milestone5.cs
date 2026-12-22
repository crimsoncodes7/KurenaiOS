namespace Notes.Acceptance;

/// <summary>Milestone 5 · words, and joining two rankings.</summary>
public class Milestone5
{
    static readonly Note[] Notes =
    [
        new("bread.md", "Bread", "Leave the dough for an hour. Bread, bread, bread."),
        new("error.md", "CS1503", "An argument has the wrong type."),
        new("room.md", "Room 12", "Mrs Okafor has the past papers. An hour each."),
        new("type.md", "Type design", "Letters, and an argument about them.")
    ];

    [Fact]
    public void A_shared_word_is_found_in_the_title_or_the_text()
    {
        Assert.Equal(["error.md"], Ranking.ByWords(Notes, "CS1503"));
        Assert.Equal(["room.md"], Ranking.ByWords(Notes, "Okafor"));
    }

    [Fact]
    public void Case_and_punctuation_do_not_matter()
        => Assert.Equal(["error.md"], Ranking.ByWords(Notes, "what is \"cs1503\"?"));

    [Fact]
    public void Only_whole_words_count()
        => Assert.Empty(Ranking.ByWords(Notes, "dou CS15 okaf"));

    [Fact]
    public void Words_of_one_or_two_letters_are_ignored()
        => Assert.Empty(Ranking.ByWords(Notes, "an 12"));

    [Fact]
    public void More_different_words_rank_higher_and_equals_keep_the_notes_order()
    {
        Assert.Equal(["error.md", "type.md"], Ranking.ByWords(Notes, "wrong type argument"));
        Assert.Equal(["bread.md", "room.md"], Ranking.ByWords(Notes, "bread papers"));
        // "bread" is in its note five times, and is still one word; the room has two
        Assert.Equal(["room.md", "bread.md"], Ranking.ByWords(Notes, "bread bread bread past papers"));
    }

    [Fact]
    public void Nothing_shared_is_an_empty_ranking()
        => Assert.Empty(Ranking.ByWords(Notes, "zebra"));

    [Fact]
    public void A_note_in_both_rankings_beats_one_that_is_first_in_one()
        => Assert.Equal(["soup", "bread", "error", "match"], Ranking.Join(["bread", "soup", "match"], ["error", "soup"]));

    [Fact]
    public void Joining_uses_1_over_60_plus_the_place()
    {
        // c: 1/64 + 1/64 = 0.03125 beats a: 1/61 = 0.01639; with 1/place, a would win
        Assert.Equal("c", Ranking.Join(["a", "x", "y", "c"], ["b", "z", "w", "c"])[0]);
    }

    [Fact]
    public void The_first_place_is_1_and_not_0()
    {
        // y: 1/66 + 1/69 is just over x: 1/62 + 1/74; counting places from 0, x would win
        string[] one = ["a1", "x", "a3", "a4", "a5", "y"];
        string[] two = ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "y", "b10", "b11", "b12", "b13", "x"];
        Assert.Equal(["y", "x"], Ranking.Join(one, two).Take(2));
    }

    [Fact]
    public void Equal_points_keep_the_order_they_were_met_in()
        => Assert.Equal(["a", "b", "c", "d"], Ranking.Join(["a", "c"], ["b", "d"]));

    [Fact]
    public void Joining_takes_any_number_of_rankings()
    {
        Assert.Empty(Ranking.Join([], []));
        Assert.Equal(["b", "a", "c"], Ranking.Join(["a", "b"], ["c", "b"], ["b", "a"]));
    }
}
