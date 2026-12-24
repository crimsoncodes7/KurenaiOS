namespace DurationText.Tests;

/// <summary>Two examples to start from: your own tests go in this project.</summary>
public class ExampleTests
{
    // [Fact]: one test, run once
    [Fact]
    public void Two_times_are_added_up()
    {
        List<TimeSpan> times = [TimeSpan.FromMinutes(50), TimeSpan.FromMinutes(20)];
        Assert.Equal(TimeSpan.FromMinutes(70), Durations.Total(times));     // expected first, then what you got
    }

    // [Theory]: one test, run once for each row; every row counts as a test
    [Theory]
    [InlineData(60, "1 min")]
    [InlineData(119, "1 min")]
    public void Part_of_a_minute_is_cut_off(int seconds, string expected)
    {
        Assert.Equal(expected, Durations.InMinutes(TimeSpan.FromSeconds(seconds)));
    }
}
