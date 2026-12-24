namespace Library;

/// <summary>A title and how many times it was lent.</summary>
public record PopularTitle(string Title, int Times);

public static class Popular
{
    /// <summary>The titles lent most often, the most popular first; equal ones in the order of their characters.</summary>
    public static List<PopularTitle> Top(IReadOnlyList<string> titles, int count)
    {
        var different = new List<string>();
        foreach (string title in titles)
            if (!different.Contains(title)) different.Add(title);

        return different
            .Select(title => new PopularTitle(title, titles.Count(t => t == title)))
            .OrderByDescending(p => p.Times)
            .ThenBy(p => p.Title, StringComparer.Ordinal)
            .Take(count)
            .ToList();
    }
}
