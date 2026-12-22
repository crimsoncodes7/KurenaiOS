namespace Notes.Tests;

public class ExampleTests
{
    [Fact]
    public async Task The_generator_in_the_box_always_gives_the_same_vector()
    {
        IEmbeddingGenerator<string, Embedding<float>> generator = new LocalEmbeddings();
        var first = await generator.GenerateVectorAsync("Bread");
        var second = await generator.GenerateVectorAsync("bread!");
        Assert.Equal(first.ToArray(), second.ToArray());
    }
}
