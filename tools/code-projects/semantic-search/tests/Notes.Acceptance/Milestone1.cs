namespace Notes.Acceptance;

/// <summary>Milestone 1 · cosine similarity.</summary>
public class Milestone1
{
    [Theory]
    [InlineData(new float[] { 3, 4 }, new float[] { 4, 3 }, 0.96f)]
    [InlineData(new float[] { 1, 0 }, new float[] { 0, 5 }, 0f)]
    [InlineData(new float[] { 1, 2, 2 }, new float[] { -1, -2, -2 }, -1f)]
    [InlineData(new float[] { 5, 0 }, new float[] { 3, 4 }, 0.6f)]
    public void It_is_the_dot_product_over_both_lengths(float[] a, float[] b, float expected)
        => Assert.Equal(expected, Similarity.Cosine(a, b), 0.0001f);

    [Fact]
    public void A_longer_vector_the_same_way_scores_the_same()
    {
        float[] query = [2, 1, 0], note = [1, 1, 1], longNote = [10, 10, 10];
        Assert.Equal(Similarity.Cosine(query, note), Similarity.Cosine(query, longNote), 0.0001f);
    }

    [Fact]
    public void A_vector_of_zeros_scores_0_and_not_NaN()
    {
        Assert.Equal(0f, Similarity.Cosine([0, 0], [1, 2]));
        Assert.Equal(0f, Similarity.Cosine([1, 2], [0, 0]));
    }

    [Fact]
    public void Two_lengths_are_refused_whichever_is_longer()
    {
        Assert.Throws<ArgumentException>(() => Similarity.Cosine([1, 2, 3], [1, 2]));
        Assert.Throws<ArgumentException>(() => Similarity.Cosine([1, 2], [1, 2, 3]));
    }
}
