using static Study.Acceptance.School;

namespace Study.Acceptance;

/// <summary>Milestone 5 · the evaluation of the fixed set. (The command line is checked by running it.)</summary>
public class Milestone5
{
    private static readonly string AtThree = Scripted.Says(("It closes at Three.", 1, "On Fridays it closes at three"));

    private static async Task<Report> RunAsync(Scripted model, params TestQuestion[] questions)
        => await Evaluation.RunAsync(await HelperAsync(model), questions);

    [Fact]
    public async Task Everything_right_is_counted_as_right()
    {
        Report report = await RunAsync(new Scripted(AtThree), new TestQuestion("closing time?", "library.md", "three"), new TestQuestion("the pool?"));
        Assert.Equal((1, 1, 1, 1, 1), (report.InNotes, report.Found, report.Right, report.NotInNotes, report.Refused));
        Assert.Equal((1, 1), (report.Statements, report.Faithful));
        Assert.Empty(report.Misses);
    }

    [Fact]
    public async Task Each_miss_says_where_it_went_wrong()
    {
        var model = new Scripted(
            Scripted.Says(("At nine.", 1, "The coach to Leeds leaves at nine")),
            Scripted.Says(),
            Scripted.Says(("It closes at five.", 1, "The library closes at five")),
            Scripted.Says(("There is soup.", 1, "The canteen sells soup")));
        Report report = await RunAsync(model,
            new TestQuestion("the coach?", "library.md", "three"),                 // the library was not sent
            new TestQuestion("closing time?", "library.md", "three"),
            new TestQuestion("closing time?", "library.md", "half past three"),      // it was, without the words
            new TestQuestion("soup?"));
        Assert.Equal([new Miss("the coach?", "search"), new Miss("closing time?", "refused"), new Miss("closing time?", "search"), new Miss("soup?", "invented")], report.Misses);
        Assert.Equal((3, 1, 0, 1, 0), (report.InNotes, report.Found, report.Right, report.NotInNotes, report.Refused));
    }

    [Fact]
    public async Task A_wrong_answer_from_the_right_source_is_wrong()
    {
        Report report = await RunAsync(new Scripted(Scripted.Says(("It closes at five.", 1, "The library closes at five"))), new TestQuestion("closing time?", "library.md", "three"));
        Assert.Equal([new Miss("closing time?", "wrong")], report.Misses);
        Assert.Equal((1, 0), (report.Found, report.Right));
    }

    [Fact]
    public async Task The_right_words_from_another_note_are_not_a_hit()
    {
        Report report = await RunAsync(new Scripted(Scripted.Says(("On Fridays.", 1, "The canteen sells soup on Fridays"))), new TestQuestion("soup?", "trip.md", "Fridays"));
        Assert.Equal([new Miss("soup?", "search")], report.Misses);
        Assert.Equal((0, 0), (report.Found, report.Right));
    }

    [Fact]
    public async Task Faithfulness_counts_what_was_taken_out_too()
    {
        var model = new Scripted(
            Scripted.Says(("It closes at three.", 1, "On Fridays it closes at three"), ("It has a pool.", 1, "a large heated pool")),
            Scripted.Says(("It has a pool.", 1, "a large heated pool")));
        Report report = await RunAsync(model, new TestQuestion("closing time?", "library.md", "three"), new TestQuestion("the coach?"));
        Assert.Equal((3, 1), (report.Statements, report.Faithful));
        Assert.Equal((1, 1), (report.Right, report.Refused));
    }

    [Fact]
    public async Task What_the_model_says_and_the_check_takes_out_does_not_make_an_answer_right()
    {
        var model = new Scripted(Scripted.Says(("It closes at three.", 1, "it closes at three every day"), ("It closes at five.", 1, "The library closes at five")));
        Report report = await RunAsync(model, new TestQuestion("closing time?", "library.md", "three"));
        Assert.Equal([new Miss("closing time?", "wrong")], report.Misses);
    }

    [Fact]
    public void The_measures_stand_apart_each_with_its_count()
    {
        var report = new Report(8, 7, 6, 3, 2, 10, 9, [new Miss("When is lunch?", "search"), new Miss("Who sings?", "invented")]);
        Assert.Equal(["hit rate: 7 of 8", "right answers: 6 of 8", "right refusals: 2 of 3", "citation faithfulness: 9 of 10", "search: When is lunch?", "invented: Who sings?"], Evaluation.Lines(report));
    }

    [Fact]
    public async Task Nothing_to_count_is_said_and_not_given_a_number()
    {
        Report report = await RunAsync(new Scripted());
        Assert.Equal(["hit rate: nothing to count", "right answers: nothing to count", "right refusals: nothing to count", "citation faithfulness: nothing to count"], Evaluation.Lines(report));
    }

    [Fact]
    public async Task A_lost_connection_is_not_counted_as_a_wrong_answer()
        => await Assert.ThrowsAsync<HttpRequestException>(() => RunAsync(new Scripted { Fails = new HttpRequestException("The connection was lost.") }, new TestQuestion("closing time?", "library.md", "three")));
}
