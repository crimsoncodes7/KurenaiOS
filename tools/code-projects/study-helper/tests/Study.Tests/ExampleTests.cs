namespace Study.Tests;

public class ExampleTests
{
    [Fact]
    public void A_chunk_knows_its_note()
    {
        var chunk = new Chunk("cs/sorting.md#2", "Sorting > Merge sort", "It needs extra memory.");
        Assert.Equal("cs/sorting.md", chunk.Note);
    }
}
