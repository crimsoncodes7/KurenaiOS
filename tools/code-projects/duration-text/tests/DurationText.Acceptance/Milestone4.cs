using System.Xml.Linq;

namespace DurationText.Acceptance;

/// <summary>Kitchen takes the package from the folder feed.</summary>
public class Milestone4
{
    [Fact]
    public void Nuget_config_names_the_folder_feed()
    {
        string file = Path.Combine(Package.Root, "nuget.config");
        Assert.True(File.Exists(file), "there is no nuget.config beside the solution");
        List<string> sources = [.. XDocument.Load(file).Descendants("packageSources").Elements("add").Select(e => e.Attribute("value")?.Value ?? "")];
        Assert.True(sources.Any(s => s.TrimEnd('/') is "feed" or "./feed"),
            "no source has the value ./feed (from here, with a /, so that it works on every machine). It has: " + string.Join(", ", sources));
    }

    [Fact]
    public void Kitchen_uses_the_package_and_not_the_project()
    {
        XDocument project = XDocument.Load(Path.Combine(Package.Root, "src", "Kitchen", "Kitchen.csproj"));
        Assert.Empty(project.Descendants("ProjectReference"));

        string? id = project.Descendants("PackageReference").Select(e => e.Attribute("Include")?.Value)
            .SingleOrDefault(i => i?.EndsWith(".DurationText", StringComparison.OrdinalIgnoreCase) == true);
        Assert.True(id != null, "Kitchen.csproj has no PackageReference to your package");

        List<string> inFeed = [.. Directory.GetFiles(Path.Combine(Package.Root, "feed"), "*.nupkg").Select(f => Package.Open(f)["id"])];
        Assert.True(inFeed.Contains(id, StringComparer.OrdinalIgnoreCase), $"the folder feed has no package {id}. It has: " + string.Join(", ", inFeed));
    }
}
