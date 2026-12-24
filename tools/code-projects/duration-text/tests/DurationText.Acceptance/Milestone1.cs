namespace DurationText.Acceptance;

/// <summary>The library does what BRIEF.md says.</summary>
public class Milestone1
{
    [Theory]
    [InlineData(0, 0, 0, "0s")]
    [InlineData(0, 0, 45, "45s")]
    [InlineData(0, 10, 0, "10m")]
    [InlineData(0, 85, 0, "1h 25m")]
    [InlineData(1, 0, 5, "1h 5s")]
    [InlineData(2, 3, 4, "2h 3m 4s")]
    [InlineData(26, 0, 0, "26h")]
    [InlineData(123, 0, 0, "123h")]
    public void Format_writes_the_parts_that_are_not_zero(int hours, int minutes, int seconds, string expected) =>
        Assert.Equal(expected, Duration.Format(new TimeSpan(hours, minutes, seconds)));

    [Theory]
    [InlineData(999, "0s")]
    [InlineData(1999, "1s")]
    [InlineData(60_001, "1m")]
    public void Format_cuts_off_part_of_a_second(int milliseconds, string expected) =>
        Assert.Equal(expected, Duration.Format(TimeSpan.FromMilliseconds(milliseconds)));

    [Theory]
    [InlineData(-300_000)]
    [InlineData(-1)]            // less than a second below, and still below
    public void Format_refuses_a_time_below_zero(int milliseconds) =>
        Assert.Throws<ArgumentOutOfRangeException>(() => Duration.Format(TimeSpan.FromMilliseconds(milliseconds)));

    [Theory]
    [InlineData("1h 25m", 5100)]
    [InlineData("1h25m", 5100)]
    [InlineData("90m", 5400)]
    [InlineData("1H 5S", 3605)]
    [InlineData("  2h   3m 4s ", 7384)]
    [InlineData("0s", 0)]
    [InlineData("007m", 420)]
    [InlineData("999999h", 3599996400)]
    public void TryParse_reads_a_duration(string text, long seconds)
    {
        Assert.True(Duration.TryParse(text, out TimeSpan time), $"\"{text}\" is a duration");
        Assert.Equal(new TimeSpan(seconds * TimeSpan.TicksPerSecond), time);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("soon")]
    [InlineData("25")]          // of what?
    [InlineData("h")]
    [InlineData("1h 25")]
    [InlineData("25m 1h")]      // the wrong order
    [InlineData("1h 2h")]       // twice
    [InlineData("1 h")]         // a space before the letter
    [InlineData("1h\t25m")]     // a tab is not a space
    [InlineData("1d")]
    [InlineData("-5m")]
    [InlineData("1.5h")]
    [InlineData("1h, 5m")]
    [InlineData("1000000s")]    // seven digits
    [InlineData("99999999999999999999h")]
    [InlineData("\u0665m")]     // a five, but not one of 0 to 9
    public void TryParse_says_no_and_does_not_throw(string? text)
    {
        Assert.False(Duration.TryParse(text, out TimeSpan time), $"\"{text}\" is not a duration");
        Assert.Equal(TimeSpan.Zero, time);
    }

    [Fact]
    public void Parse_gives_the_time() =>
        Assert.Equal(new TimeSpan(1, 25, 0), Duration.Parse("1h 25m"));

    [Fact]
    public void Parse_names_the_text_that_it_cannot_read()
    {
        FormatException e = Assert.Throws<FormatException>(() => Duration.Parse("soon"));
        Assert.Contains("soon", e.Message, StringComparison.Ordinal);
    }

    [Fact]
    public void What_Format_writes_Parse_reads()
    {
        for (int seconds = 0; seconds < 200_000; seconds += 37)
        {
            TimeSpan time = TimeSpan.FromSeconds(seconds);
            Assert.Equal(time, Duration.Parse(Duration.Format(time)));
        }
    }
}
