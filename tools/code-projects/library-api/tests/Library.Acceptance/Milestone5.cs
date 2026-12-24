using System.Collections;

namespace Library.Acceptance;

/// <summary>Milestone 5: Popular.Top answers as the README says, and no longer walks through the list once for every title.</summary>
public class Milestone5
{
    /// <summary>A list that counts how many of its items were looked at.</summary>
    private sealed class Counted(string[] items) : IReadOnlyList<string>
    {
        public int Looks { get; private set; }
        public int Count => items.Length;
        public string this[int index] { get { Looks++; return items[index]; } }
        public IEnumerator<string> GetEnumerator() { foreach (string item in items) { Looks++; yield return item; } }
        IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
    }

    [Fact]
    public void The_most_popular_come_first_and_equal_ones_in_the_order_of_their_characters() =>
        Assert.Equal(
            [new PopularTitle("Emma", 3), new PopularTitle("Dune", 2), new PopularTitle("emma", 2)],
            Popular.Top(["emma", "Emma", "Dune", "Alien", "Emma", "Dune", "emma", "Emma"], 3));

    [Fact]
    public void No_loans_no_titles_and_never_more_than_asked_for()
    {
        Assert.Empty(Popular.Top([], 10));
        Assert.Empty(Popular.Top(["Dune"], 0));
        Assert.Equal([new PopularTitle("Dune", 1)], Popular.Top(["Dune"], 10));
    }

    [Fact]
    public void Two_thousand_loans_are_not_looked_at_more_than_five_times_each()
    {
        var titles = new Counted([.. Enumerable.Range(0, 2000).Select(n => $"title {n % 500}")]);
        List<PopularTitle> top = Popular.Top(titles, 2);
        Assert.Equal([new PopularTitle("title 0", 4), new PopularTitle("title 1", 4)], top);
        Assert.True(titles.Looks <= 5 * titles.Count, $"{titles.Looks:N0} looks at a list of {titles.Count:N0}: it is walked through again and again.");
    }

    /// <summary>A copy of the list cannot count its looks. But walking 200,000 different titles once for each takes more than a minute, and once in all well under a second.</summary>
    [Fact]
    public async Task A_copy_of_the_list_is_not_walked_through_again_and_again_either()
    {
        string[] titles = [.. Enumerable.Range(0, 200_000).Select(n => $"title {n}")];
        Task<List<PopularTitle>> top = Task.Run(() => Popular.Top(titles, 1));
        Assert.True(await Task.WhenAny(top, Task.Delay(TimeSpan.FromSeconds(10))) == top, "Still busy with 200,000 titles after ten seconds: something is walked through once for every title.");
        Assert.Equal([new PopularTitle("title 0", 1)], await top);
    }
}
