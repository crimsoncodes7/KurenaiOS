namespace Indexer.Tests;

/// <summary>An example to start from: your own tests go in this project.</summary>
public class ExampleTests
{
    [Fact]
    public void A_text_is_split_into_words() =>
        Assert.Equal(["tea", "at", "4"], WordIndex.Split("Tea at 4, TEA at 4!"));
}
