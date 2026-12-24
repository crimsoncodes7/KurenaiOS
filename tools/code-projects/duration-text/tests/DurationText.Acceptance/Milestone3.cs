using System.Text.RegularExpressions;
using System.Xml.Linq;

namespace DurationText.Acceptance;

/// <summary>Packs the library, opens the package and reads what it says about itself.</summary>
public class Milestone3
{
    [Fact]
    public void The_id_is_your_name_and_DurationText() =>
        Assert.True(Regex.IsMatch(Package.Fresh["id"], @"^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.DurationText$"),
            $"PackageId is \"{Package.Fresh["id"]}\"; it should be like AyaSato.DurationText");

    [Fact]
    public void It_says_who_and_what()
    {
        string authors = Package.Fresh["authors"], description = Package.Fresh["description"];
        Assert.True(authors is not ("" or "DurationText") && authors != Package.Fresh["id"], $"Authors is \"{authors}\": that is what the SDK fills in");
        Assert.True(description != "Package Description" && description.Length >= 20, $"Description is \"{description}\": say what it does, in 20 characters or more");
    }

    [Fact]
    public void It_has_a_licence_by_its_short_name()
    {
        XElement? licence = Package.Fresh.Element("license");
        Assert.True(licence?.Attribute("type")?.Value == "expression" && licence.Value != "", "PackageLicenseExpression is missing");
    }

    [Fact]
    public void Its_readme_is_inside_and_shows_code()
    {
        string name = Package.Fresh["readme"].Replace('\\', '/');
        Assert.True(name != "", "PackageReadmeFile is missing");
        Assert.True(Package.Fresh.Files.ContainsKey(name), name + " is named, but it is not in the package");
        Assert.True(Package.Fresh.Files[name].Contains("```", StringComparison.Ordinal), name + " has no example between ``` lines");
    }

    [Fact]
    public void The_text_for_the_editor_is_inside()
    {
        string xml = Package.Fresh.Files.SingleOrDefault(f => f.Key.EndsWith("/DurationText.xml", StringComparison.Ordinal)).Value ?? "";
        Assert.True(xml != "", "GenerateDocumentationFile is missing");
        foreach (string member in new[] { "Format", "TryParse", "Parse" })
            Assert.True(xml.Contains($"M:DurationText.Duration.{member}(", StringComparison.Ordinal), member + " has no /// text");
    }

    [Fact]
    public void Symbols_come_with_it() =>
        Assert.True(Package.Fresh.Symbols.Any(f => f.EndsWith("/DurationText.pdb", StringComparison.Ordinal)),
            "no .snupkg with DurationText.pdb in it was made beside the package");
}
