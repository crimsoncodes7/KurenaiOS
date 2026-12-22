namespace Notes.Acceptance;

/// <summary>Milestone 4 · the index in a file.</summary>
public sealed class Milestone4 : IDisposable
{
    readonly string folder = Directory.CreateTempSubdirectory("kos-notes-").FullName;
    string File_ => Path.Combine(folder, "index.json");
    public void Dispose() => Directory.Delete(folder, recursive: true);

    [Fact]
    public async Task A_loaded_index_finds_the_same_without_embedding_a_note()
    {
        await (await Samples.IndexAsync(Samples.Generator())).SaveAsync(File_);
        var generator = Samples.Generator();
        var index = await NoteIndex.LoadAsync(File_, generator, "hand-1");
        Assert.Equal(3, index.Count);
        Assert.Equal(new IndexChanges(0, 0, 0, 3), await index.UpdateAsync([Samples.Bread, Samples.Match, Samples.Coach]));
        Assert.Empty(generator.Calls);
        var hits = await index.SearchAsync("training");
        Assert.Equal(["match.md", "coach.md"], hits.Select(h => h.Id));
        Assert.Equal(0.6f, hits[1].Score, 0.0001f);
    }

    [Fact]
    public async Task A_loaded_index_still_sees_a_change()
    {
        Note changed = Samples.Match with { Text = "It starts at four." };
        await (await Samples.IndexAsync(Samples.Generator())).SaveAsync(File_);
        var generator = Samples.Generator().Knows(changed, 0, 1, 0);
        var index = await NoteIndex.LoadAsync(File_, generator, "hand-1");
        Assert.Equal(new IndexChanges(0, 1, 0, 2), await index.UpdateAsync([Samples.Bread, changed, Samples.Coach]));
        Assert.Equal(changed.Content, Assert.Single(Assert.Single(generator.Calls)));
    }

    [Fact]
    public async Task Saving_replaces_the_file_and_leaves_no_other()
    {
        var index = await Samples.IndexAsync(Samples.Generator());
        await index.SaveAsync(File_);
        await index.UpdateAsync([Samples.Bread]);
        await index.SaveAsync(File_);
        Assert.Equal([File_], Directory.GetFiles(folder));
        Assert.Equal(1, (await NoteIndex.LoadAsync(File_, Samples.Generator(), "hand-1")).Count);
    }

    [Fact]
    public async Task The_file_is_JSON_with_the_models_name_and_without_the_notes_text()
    {
        await (await Samples.IndexAsync(Samples.Generator())).SaveAsync(File_);
        string saved = await File.ReadAllTextAsync(File_);
        using var json = System.Text.Json.JsonDocument.Parse(saved);
        Assert.Contains("hand-1", saved);
        Assert.DoesNotContain(Samples.Bread.Text, saved);
    }

    [Fact]
    public async Task A_missing_file_is_an_empty_index()
        => Assert.Equal(0, (await NoteIndex.LoadAsync(File_, Samples.Generator(), "hand-1")).Count);

    [Theory]
    [InlineData("")]
    [InlineData("null")]
    [InlineData("{}")]
    [InlineData("{\"Model\":\"hand-1\",\"Entries\":[{\"Id\":\"bread.md\",\"Ha")]
    [InlineData("not an index")]
    public async Task A_damaged_file_is_an_empty_index_that_can_be_filled(string text)
    {
        await File.WriteAllTextAsync(File_, text);
        var index = await NoteIndex.LoadAsync(File_, Samples.Generator(), "hand-1");
        Assert.Equal(0, index.Count);
        Assert.Equal(new IndexChanges(1, 0, 0, 0), await index.UpdateAsync([Samples.Bread]));
    }

    [Fact]
    public async Task Another_model_means_starting_again()
    {
        await (await Samples.IndexAsync(Samples.Generator())).SaveAsync(File_);
        var generator = Samples.Generator();
        var index = await NoteIndex.LoadAsync(File_, generator, "hand-2");
        Assert.Equal(0, index.Count);
        await index.UpdateAsync([Samples.Bread, Samples.Match, Samples.Coach]);
        Assert.Equal(3, Assert.Single(generator.Calls).Count);
        await index.SaveAsync(File_);
        Assert.Equal(3, (await NoteIndex.LoadAsync(File_, Samples.Generator(), "hand-2")).Count);
    }
}
