using System.Reflection;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Planner.Layers;

/// <summary>Your registrations, as the program makes them, with the few things
/// a host would add.</summary>
static class Wiring
{
    /// <summary>Calls AddPlanner(IServiceCollection), wherever it is in Planner.Cli.</summary>
    public static ServiceCollection Services(params (string Key, string Value)[] settings)
    {
        MethodInfo add = Assembly.Load("Planner.Cli").GetTypes()
            .SelectMany(t => t.GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic))
            .SingleOrDefault(m => m.Name == "AddPlanner" && m.GetParameters() is [{ } only] && only.ParameterType == typeof(IServiceCollection))
            ?? throw new Xunit.Sdk.XunitException("Planner.Cli has no static method AddPlanner(IServiceCollection).");

        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(new ConfigurationBuilder()
            .AddInMemoryCollection(settings.Select(s => KeyValuePair.Create(s.Key, (string?)s.Value))).Build());
        services.AddLogging();
        add.Invoke(null, [services]);
        return services;
    }

    /// <summary>The same with another clock.</summary>
    public static ServiceCollection With(this ServiceCollection services, TimeProvider clock)
    {
        services.Replace(ServiceDescriptor.Singleton(clock));
        return services;
    }

    /// <summary>Builds the container with both checks on.</summary>
    public static ServiceProvider Checked(this ServiceCollection services) =>
        services.BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });
}
