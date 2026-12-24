using Microsoft.Extensions.Time.Testing;

namespace Planner.Tests;

public class ExampleTests
{
    [Fact]
    public void A_fake_clock_says_what_you_told_it()
    {
        // the planner takes a TimeProvider; a test hands it this one
        var clock = new FakeTimeProvider(new DateTimeOffset(2026, 5, 1, 9, 0, 0, TimeSpan.Zero));
        clock.Advance(TimeSpan.FromDays(3));
        Assert.Equal(new DateOnly(2026, 5, 4), DateOnly.FromDateTime(clock.GetLocalNow().DateTime));
    }
}
