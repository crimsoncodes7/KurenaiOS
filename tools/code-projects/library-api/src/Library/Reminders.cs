namespace Library;

/// <summary>Anything that can send a message to a member.</summary>
public interface INotifier
{
    /// <exception cref="IOException">The message could not be sent.</exception>
    void Send(string member, string text);
}

public class Reminders(INotifier notifier)
{
    /// <summary>One message to every member with something overdue. Says how many were sent.</summary>
    public int SendOverdue(IEnumerable<Loan> loans, DateOnly today)
    {
        int sent = 0;
        foreach (var late in loans.Where(l => l.Returned is null && l.Due < today).GroupBy(l => l.Member))
        {
            string titles = string.Join(", ", late.OrderBy(l => l.Due).Select(l => l.Title));
            try
            {
                notifier.Send(late.Key, $"Overdue: {titles}");
                sent++;
            }
            catch (IOException)
            {
                // one address that fails must not stop the others
            }
        }
        return sent;
    }
}
