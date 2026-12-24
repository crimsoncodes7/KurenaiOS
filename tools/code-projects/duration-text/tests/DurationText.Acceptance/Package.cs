using System.Diagnostics;
using System.IO.Compression;
using System.Xml.Linq;

namespace DurationText.Acceptance;

/// <summary>A .nupkg, opened: it is a zip file with a name plate, the .nuspec.</summary>
public sealed class Package
{
    /// <summary>The solution's folder.</summary>
    public static string Root { get; } = FindRoot();

    /// <summary>The library's package, packed once for these tests into a folder that is thrown away.</summary>
    public static Package Fresh => s_fresh.Value;

    static readonly Lazy<Package> s_fresh = new(Pack);

    readonly XElement _metadata;

    Package(string file)
    {
        using ZipArchive zip = ZipFile.OpenRead(file);
        Files = zip.Entries.ToDictionary(e => e.FullName, e =>
        {
            using var reader = new StreamReader(e.Open());
            return reader.ReadToEnd();
        });
        string nuspec = Files.Single(f => f.Key.EndsWith(".nuspec", StringComparison.Ordinal) && !f.Key.Contains('/')).Value;
        _metadata = XDocument.Parse(nuspec).Root!.Elements().Single(e => e.Name.LocalName == "metadata");
    }

    /// <summary>Every file in it: the path, and the content as text.</summary>
    public Dictionary<string, string> Files { get; }

    /// <summary>The paths in the package of symbols that was made with it. Empty if there is none.</summary>
    public List<string> Symbols { get; private set; } = [];

    /// <summary>One line of the name plate, or an empty text.</summary>
    public string this[string name] => Element(name)?.Value ?? "";

    /// <summary>One element of the name plate.</summary>
    public XElement? Element(string name) => _metadata.Elements().SingleOrDefault(e => e.Name.LocalName == name);

    /// <summary>Opens a package from a folder.</summary>
    public static Package Open(string file) => new(file);

    static Package Pack()
    {
        string folder = Path.Combine(Path.GetTempPath(), "kurenai-pack-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(folder);
        try
        {
#if DEBUG
            string configuration = "Debug";
#else
            string configuration = "Release";
#endif
            // --no-build: the library was built with these tests, so the package holds what they tested
            var start = new ProcessStartInfo("dotnet") { WorkingDirectory = Root, RedirectStandardOutput = true, RedirectStandardError = true };
            foreach (string a in new[] { "pack", "src/DurationText/DurationText.csproj", "--no-build", "-c", configuration, "-o", folder })
                start.ArgumentList.Add(a);
            foreach (string name in start.Environment.Keys.Where(k => k.StartsWith("MSBuild", StringComparison.OrdinalIgnoreCase)).ToList())
                start.Environment.Remove(name);     // left by the dotnet test that runs us
            using Process pack = Process.Start(start)!;
            Task<string> output = pack.StandardOutput.ReadToEndAsync(), error = pack.StandardError.ReadToEndAsync();
            if (!pack.WaitForExit(120_000)) { pack.Kill(entireProcessTree: true); Assert.Fail("dotnet pack did not end within two minutes"); }
            Assert.True(pack.ExitCode == 0, "dotnet pack failed:\n" + output.Result + error.Result);

            string[] made = Directory.GetFiles(folder, "*.nupkg");
            Assert.True(made.Length == 1, "dotnet pack made " + made.Length + " packages, not one:\n" + output.Result);
            var package = new Package(made[0]);
            string symbols = Path.ChangeExtension(made[0], ".snupkg");
            if (File.Exists(symbols))
            {
                using ZipArchive zip = ZipFile.OpenRead(symbols);
                package.Symbols = [.. zip.Entries.Select(e => e.FullName)];
            }
            return package;
        }
        finally { Directory.Delete(folder, recursive: true); }
    }

    static string FindRoot()
    {
        for (var d = new DirectoryInfo(AppContext.BaseDirectory); d != null; d = d.Parent)
            if (File.Exists(Path.Combine(d.FullName, "DurationText.sln"))) return d.FullName;
        throw new InvalidOperationException("DurationText.sln is in no folder above the tests.");
    }
}
