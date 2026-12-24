namespace Library;

public static class LateFees
{
    /// <summary>A book: two days' grace, then 25p a day. A DVD: £1 a day. At most £10; damage adds £5 to a late fee.</summary>
    public static decimal For(string kind, DateOnly due, DateOnly today, bool damaged = false)
    {
        int days = today.DayNumber - due.DayNumber;
        decimal fee = kind == "dvd" ? days * 1.00m : (days - 2) * 0.25m;
        if (fee <= 0) return 0;
        return Math.Min(fee, 10m) + (damaged ? 5m : 0m);
    }
}
