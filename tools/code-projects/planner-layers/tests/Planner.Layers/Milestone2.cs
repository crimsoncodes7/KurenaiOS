using Microsoft.Extensions.DependencyInjection;

namespace Planner.Layers;

/// <summary>Milestone 2 · AddPlanner registers everything, and the container agrees.</summary>
public class Milestone2
{
    [Fact]
    public void The_container_builds_with_both_checks_on()
    {
        using ServiceProvider provider = Wiring.Services().Checked();
        using IServiceScope scope = provider.CreateScope();
        foreach (string name in new[] { "ITopicRepository", "StudyPlanner" })
            Assert.NotNull(scope.ServiceProvider.GetRequiredService(Solution.PublicType("Planner.Core", name)));
    }

    [Fact]
    public void The_clock_is_a_service_so_that_a_test_can_replace_it() =>
        Assert.Contains(Wiring.Services(), d => d.ServiceType == typeof(TimeProvider));

    [Fact]
    public void Only_the_program_knows_the_container()
    {
        Solution.PublicType("Planner.Core", "StudyPlanner");
        foreach (string project in new[] { "Planner.Core", "Planner.Storage" })
            Assert.DoesNotContain(Solution.Uses(project), u => u.StartsWith("System.IServiceProvider") || u.StartsWith("Microsoft.Extensions.DependencyInjection"));
    }
}
