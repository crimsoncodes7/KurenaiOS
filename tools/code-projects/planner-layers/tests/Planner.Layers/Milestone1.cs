using System.Reflection;

namespace Planner.Layers;

/// <summary>Milestone 1 · Three projects, and every reference points inwards.</summary>
public class Milestone1
{
    [Fact]
    public void The_core_references_no_other_project() => Assert.Empty(Solution.References("Planner.Core"));

    [Fact]
    public void Storage_references_the_core_and_nothing_else() => Assert.Equal(["Planner.Core"], Solution.References("Planner.Storage"));

    [Fact]
    public void The_program_references_both() => Assert.Equal(["Planner.Core", "Planner.Storage"], Solution.References("Planner.Cli"));

    [Fact]
    public void The_core_needs_no_package_but_the_two_with_interfaces_in()
    {
        Solution.PublicType("Planner.Core", "StudyPlanner");
        string[] allowed = ["Microsoft.Extensions.Logging.Abstractions", "Microsoft.Extensions.Options"];
        Assert.Empty(Solution.Packages("Planner.Core").Except(allowed));
    }

    [Fact]
    public void The_core_holds_the_topic_the_planner_and_the_repository_interface()
    {
        Solution.PublicType("Planner.Core", "Topic");
        Solution.PublicType("Planner.Core", "StudyPlanner");
        Assert.True(Solution.PublicType("Planner.Core", "ITopicRepository").IsInterface, "ITopicRepository is an interface");
    }

    [Fact]
    public void Storage_holds_a_class_that_keeps_the_topics()
    {
        Type repository = Solution.PublicType("Planner.Core", "ITopicRepository");
        Assert.True(Assembly.Load("Planner.Storage").GetExportedTypes().Any(t => t is { IsClass: true, IsAbstract: false } && t.IsAssignableTo(repository)),
            "Planner.Storage has no public class that implements ITopicRepository.");
    }

    [Fact]
    public void The_core_does_not_know_the_console_the_disk_JSON_or_todays_date()
    {
        Solution.PublicType("Planner.Core", "StudyPlanner");
        string[] outside = Solution.Uses("Planner.Core").Where(u =>
            u.StartsWith("System.Console") || u.StartsWith("System.IO.File") || u.StartsWith("System.IO.Directory") || u.StartsWith("System.Text.Json")
            || u is "System.DateTime.get_Now" or "System.DateTime.get_Today" or "System.DateTime.get_UtcNow"
                or "System.DateTimeOffset.get_Now" or "System.DateTimeOffset.get_UtcNow" or "System.TimeProvider.get_System").Order().ToArray();
        Assert.True(outside.Length == 0, "Planner.Core uses " + string.Join(", ", outside));
    }

    [Fact]
    public void The_program_only_talks_it_declares_none_of_these_and_reads_no_JSON()
    {
        Assert.Empty(Solution.Declares("Planner.Cli").Intersect(["Topic", "StudyPlanner", "ITopicRepository"]));
        Assert.DoesNotContain(Solution.Uses("Planner.Cli"), u => u.StartsWith("System.Text.Json"));
    }
}
