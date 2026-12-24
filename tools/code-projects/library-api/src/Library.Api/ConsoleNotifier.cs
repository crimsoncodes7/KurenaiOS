namespace Library.Api;

/// <summary>Prints the message. A real one would send an email.</summary>
public class ConsoleNotifier : INotifier
{
    public void Send(string member, string text) => Console.WriteLine($"[to {member}] {text}");
}
