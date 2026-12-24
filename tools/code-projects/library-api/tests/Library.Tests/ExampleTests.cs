namespace Library.Tests;

public class ExampleTests
{
    [Fact]
    public void A_book_five_days_late_costs_75p() =>
        Assert.Equal(0.75m, LateFees.For("book", due: new DateOnly(2026, 3, 5), today: new DateOnly(2026, 3, 10)));
}
