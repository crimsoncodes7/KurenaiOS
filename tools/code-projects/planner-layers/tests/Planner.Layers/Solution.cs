using System.Reflection;
using System.Reflection.Metadata;
using System.Reflection.PortableExecutable;
using System.Xml.Linq;

namespace Planner.Layers;

/// <summary>Reads the solution itself: which project references which, and
/// what is inside each built assembly.</summary>
static class Solution
{
    static string Root { get; } = FindRoot();

    static string FindRoot()
    {
        for (var d = new DirectoryInfo(AppContext.BaseDirectory); d is not null; d = d.Parent)
            if (File.Exists(Path.Combine(d.FullName, "PlannerLayers.sln"))) return d.FullName;
        throw new DirectoryNotFoundException("PlannerLayers.sln is not above " + AppContext.BaseDirectory);
    }

    static IEnumerable<string> Items(string project, string kind) =>
        XDocument.Load(Path.Combine(Root, "src", project, project + ".csproj")).Descendants()
            .Where(x => x.Name.LocalName == kind).Select(x => (string?)x.Attribute("Include") ?? "");

    /// <summary>The projects this one references, by name, in order.</summary>
    public static string[] References(string project) =>
        Items(project, "ProjectReference").Select(p => Path.GetFileNameWithoutExtension(p.Replace('\\', '/'))).Order(StringComparer.Ordinal).ToArray();

    /// <summary>The NuGet packages this project references.</summary>
    public static string[] Packages(string project) => Items(project, "PackageReference").Order(StringComparer.Ordinal).ToArray();

    /// <summary>A public type, by its simple name; the test fails when there is none.
    /// A Result&lt;T&gt; may have a plain Result beside it: the generic one is meant.</summary>
    public static Type PublicType(string project, string name) =>
        Assembly.Load(project).GetExportedTypes().Where(t => t.Name.Split('`')[0] == name).OrderByDescending(t => t.IsGenericType).FirstOrDefault()
        ?? throw new Xunit.Sdk.XunitException($"{project} has no public type called {name}.");

    /// <summary>The names of the types this project declares.</summary>
    public static string[] Declares(string project) => Assembly.Load(project).GetTypes().Select(t => t.Name.Split('`')[0]).ToArray();

    /// <summary>What the project's own code uses from elsewhere: "System.Console",
    /// "System.DateTime.get_Today" and so on, read from the built assembly.</summary>
    public static HashSet<string> Uses(string project)
    {
        using var file = File.OpenRead(Path.Combine(AppContext.BaseDirectory, project + ".dll"));
        using var assembly = new PEReader(file);
        MetadataReader reader = assembly.GetMetadataReader();
        var names = new HashSet<string>();
        foreach (TypeReferenceHandle h in reader.TypeReferences) names.Add(Name(h));
        foreach (MemberReferenceHandle h in reader.MemberReferences)
        {
            MemberReference member = reader.GetMemberReference(h);
            if (member.Parent.Kind == HandleKind.TypeReference) names.Add(Name((TypeReferenceHandle)member.Parent) + "." + reader.GetString(member.Name));
        }
        return names;

        string Name(TypeReferenceHandle h)
        {
            TypeReference type = reader.GetTypeReference(h);
            return reader.GetString(type.Namespace) + "." + reader.GetString(type.Name);
        }
    }
}
