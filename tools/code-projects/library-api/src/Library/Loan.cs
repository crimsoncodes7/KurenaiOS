namespace Library;

/// <summary>One book or DVD, lent to one member.</summary>
public class Loan
{
    public int Id { get; set; }
    public required string Member { get; set; }
    public required string Title { get; set; }
    public required string Kind { get; set; }
    public DateOnly Due { get; set; }
    public int Renewals { get; set; }
    public DateOnly? Returned { get; set; }

    /// <summary>A new loan: three weeks for a book, one for a DVD.</summary>
    public static Loan Lend(string member, string title, string kind, DateOnly today) =>
        new() { Member = member, Title = title, Kind = kind, Due = today.AddDays(kind == "dvd" ? 7 : 21) };

    /// <summary>Fourteen more days: at most twice, and never once overdue or given back.</summary>
    public void Renew(DateOnly today)
    {
        if (Returned is not null) throw new InvalidOperationException("This loan has been given back.");
        if (Due < today) throw new InvalidOperationException("An overdue loan cannot be renewed.");
        if (Renewals >= 2) throw new InvalidOperationException("Two renewals is the limit.");
        Due = Due.AddDays(14);
        Renewals++;
    }

    /// <summary>Takes the item back and says what there is to pay.</summary>
    public decimal GiveBack(DateOnly today, bool damaged)
    {
        if (Returned is not null) throw new InvalidOperationException("This loan has been given back.");
        Returned = today;
        return LateFees.For(Kind, Due, today, damaged);
    }
}
